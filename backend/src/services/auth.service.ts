import { config } from "../config/app.config";
import { HTTPStatus } from "../config/http.config";
import { sendEmail } from "../email/sendMail";
import {
  passwordResetTemplate,
  verifyEmailTemplate,
} from "../email/templates/template";
import { ErrorCode } from "../lib/enums/error-code.enum";
import { VerificationEnum } from "../lib/enums/verification-code.enum";
import prisma from "../lib/prisma";
import { compareValue, hashValue } from "../lib/utils/bcrypt";
import { appAssert } from "../lib/utils/catch-errors";
import {
  fiveMinutesAgo,
  fortyFiveMinutesFromNow,
  oneDayFromNow,
  oneWeekFromNow,
} from "../lib/utils/date-time";
import { signToken, verifyToken } from "../lib/utils/jwt";
import { logger } from "../lib/utils/logger";
import { generateUniqueCode } from "../lib/utils/uuid";
import {
  createWalletForUser,
  getUserByEmail,
  publicUserSelect,
} from "./user.service";

export type CreateAccountParams = {
  name: string;
  email: string;
  password: string;
};

export const createAccount = async (data: CreateAccountParams) => {
  const { name, email, password } = data;
  // assert that the user doesn't already exists
  const existingUser = await getUserByEmail(email);
  appAssert(
    !existingUser,
    HTTPStatus.CONFLICT,
    "Email already in use",
    ErrorCode.AUTH_EMAIL_ALREADY_EXISTS
  );

  // create new user
  const newUser = await prisma.user.create({
    data: { name, email, password },
    select: publicUserSelect,
  });
  logger.info(`Account created with user ID: ${newUser.id}`);

  // create verification code
  const verification = await prisma.verificationCode.create({
    data: {
      userId: newUser.id,
      type: VerificationEnum.EMAIL_VERIFICATION,
      code: generateUniqueCode(),
      expiresAt: oneDayFromNow(),
    },
  });

  // send verification email
  const verificationUrl = `${config.APP_ORIGIN}/confirm-account?code=${verification.code}`;

  await sendEmail({
    to: newUser.email,
    ...verifyEmailTemplate(verificationUrl),
  });
  logger.info(`Verification email sent to: ${newUser.email}`);

  // create wallet
  await createWalletForUser(newUser.id);
  // return new user
  return {
    user: newUser,
  };
};

export type LoginParams = {
  email: string;
  password: string;
  userAgent?: string;
};

export const loginUser = async (data: LoginParams) => {
  const { email, password, userAgent } = data;
  // log the login attempt
  logger.info(`Login attempt for email: ${email}`);

  // assert that the user exists
  const user = await getUserByEmail(email, /* withPassword */ true);

  appAssert(
    user && user?.password,
    HTTPStatus.UNAUTHORIZED,
    "Invalid email or password",
    ErrorCode.AUTH_USER_NOT_FOUND
  );

  // Assert that the password is correct
  const isPasswordCorrect = await compareValue(password, user.password);
  appAssert(
    isPasswordCorrect,
    HTTPStatus.UNAUTHORIZED,
    "Invalid email or password",
    ErrorCode.AUTH_USER_NOT_FOUND
  );

  logger.info(`Creating session for user ID: ${user.id}`);
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      userAgent,
      expiresAt: oneWeekFromNow(),
    },
  });

  logger.info(`Signing tokens for user ID: ${user.id}`);
  const accessToken = signToken("access", {
    userId: user.id,
    sessionId: session.id,
  });

  const refreshToken = signToken("refresh", {
    sessionId: session.id,
  });

  logger.info(`Login successful for user ID: ${user.id}`);
  // Remove password before returning
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken,
  };
};

export const refreshUserAccessToken = async (refreshToken: string) => {
  const { payload } = verifyToken("refresh", refreshToken);
  appAssert(
    payload,
    HTTPStatus.UNAUTHORIZED,
    "Invalid refresh token",
    ErrorCode.AUTH_INVALID_REFRESH_TOKEN
  );

  const now = Date.now();
  const session = await prisma.session.findUnique({
    where: { id: payload.sessionId },
  });
  // assert that the session exists and is not expired
  appAssert(
    session && session.expiresAt.getTime() > now,
    HTTPStatus.UNAUTHORIZED,
    "Session expired",
    ErrorCode.AUTH_INVALID_SESSION
  );

  const accessToken = signToken("access", {
    userId: session.userId,
    sessionId: session.id,
  });

  return { accessToken };
};

export const verifyEmail = async (code: string) => {
  // get the verification code
  const validCode = await prisma.verificationCode.findFirst({
    where: {
      code,
      type: VerificationEnum.EMAIL_VERIFICATION,
      expiresAt: { gt: new Date() },
    },
  });
  appAssert(
    validCode,
    HTTPStatus.NOT_FOUND,
    "Invalid or expired verification code"
  );

  // update the user's isVerified field
  const updatedUser = await prisma.user.update({
    where: { id: validCode.userId },
    data: { isEmailVerified: true },
    select: publicUserSelect,
  });

  appAssert(
    updatedUser,
    HTTPStatus.INTERNAL_SERVER_ERROR,
    "Failed to verify email",
    ErrorCode.VERIFICATION_ERROR
  );
  logger.info(`Email verified for user ID: ${updatedUser.id}`);

  // delete the verification code
  await prisma.verificationCode.delete({ where: { id: validCode.id } });

  // return the user
  return { user: updatedUser };
};

export const forgotPassword = async (email: string) => {
  // get the user
  const user = await getUserByEmail(email);
  appAssert(user, HTTPStatus.NOT_FOUND, "User not found");

  // check email rate limit (2 requests per 5 minutes)
  const fiveMinAgo = fiveMinutesAgo();
  const maxAttempts = 2;
  const count = await prisma.verificationCode.count({
    where: {
      userId: user.id,
      type: VerificationEnum.PASSWORD_RESET,
      expiresAt: { gt: fiveMinAgo },
    },
  });
  appAssert(
    count < maxAttempts,
    HTTPStatus.TOO_MANY_REQUESTS,
    "Too many requests please try again later",
    ErrorCode.AUTH_TOO_MANY_ATTEMPTS
  );

  // create a new verification code
  const expiresAt = fortyFiveMinutesFromNow();
  const verificationCode = await prisma.verificationCode.create({
    data: {
      userId: user.id,
      code: generateUniqueCode(),
      type: VerificationEnum.PASSWORD_RESET,
      expiresAt,
    },
  });

  const resetPasswordUrl = `${config.APP_ORIGIN}/reset-password?code=${
    verificationCode.code
  }&exp=${expiresAt.getTime()}`;

  // send the email
  const data = await sendEmail({
    to: user.email,
    ...passwordResetTemplate(resetPasswordUrl),
  });
  logger.info(`Password reset email sent to: ${user.email}`);

  // return success
  return {
    url: resetPasswordUrl,
    emailId: data?.id,
  };
};
type ResetPasswordParams = {
  code: string;
  password: string;
};
export const resetPassword = async ({
  code,
  password,
}: ResetPasswordParams) => {
  // get the verification code
  const validCode = await prisma.verificationCode.findFirst({
    where: {
      code,
      type: VerificationEnum.PASSWORD_RESET,
      expiresAt: { gt: new Date() },
    },
  });
  appAssert(
    validCode,
    HTTPStatus.NOT_FOUND,
    "Invalid or expired verification code"
  );

  // Password hashing happens in prisma middleware
  const updatedUser = await prisma.user.update({
    where: { id: validCode.userId },
    data: { password },
    select: publicUserSelect,
  });

  appAssert(
    updatedUser,
    HTTPStatus.INTERNAL_SERVER_ERROR,
    "Failed to reset password"
  );
  logger.info(
    `Password reset for user ID: ${updatedUser.id}, deleting sessions`
  );

  // delete the verification code
  await prisma.verificationCode.delete({ where: { id: validCode.id } });

  // delete all sessions for the user
  const { count: deletedCount } = await prisma.session.deleteMany({
    where: { userId: updatedUser.id },
  });

  logger.info(
    `Password reset for user ID: ${updatedUser.id}, ${deletedCount} session(s) deleted`
  );
  // return the user
  return { user: updatedUser };
};

export const logout = async (sessionId: string) => {
  logger.info(`Logging out session ID: ${sessionId}`);
  await prisma.session.delete({ where: { id: sessionId } });
};
