import { config } from "../config/app.config";
import { HTTPStatus } from "../config/http.config";
import SessionModel, { SessionDocument } from "../db/models/session.model";
import UserModel from "../db/models/user.model";
import VerificationCodeModel from "../db/models/verification.model";
import { sendEmail } from "../email/sendMail";
import {
  passwordResetTemplate,
  verifyEmailTemplate,
} from "../email/templates/template";
import { ErrorCode } from "../lib/enums/error-code.enum";
import { VerificationEnum } from "../lib/enums/verification-code.enum";
import { hashValue } from "../lib/utils/bcrypt";
import { appAssert } from "../lib/utils/catch-errors";
import {
  fiveMinutesAgo,
  fortyFiveMinutesFromNow,
  oneDayFromNow,
} from "../lib/utils/date-time";
import { signToken, verifyToken } from "../lib/utils/jwt";
import { logger } from "../lib/utils/logger";

export type CreateAccountParams = {
  name: string;
  email: string;
  password: string;
};

export const createAccount = async (data: CreateAccountParams) => {
  const { name, email, password } = data;
  // assert that the user doesn't already exists
  const existingUser = await UserModel.exists({ email });
  appAssert(
    !existingUser,
    HTTPStatus.CONFLICT,
    "Email already in use",
    ErrorCode.AUTH_EMAIL_ALREADY_EXISTS
  );

  // create new user
  const newUser = await UserModel.create({ name, email, password });
  const userId = newUser._id;
  logger.info(`Account created with user ID: ${newUser._id}`);

  // create verification code
  const verification = await VerificationCodeModel.create({
    userId,
    type: VerificationEnum.EMAIL_VERIFICATION,
    expiresAt: oneDayFromNow(),
  });

  // send verification email
  const verificationUrl = `${config.APP_ORIGIN}/confirm-account?code=${verification.code}`;

  await sendEmail({
    to: newUser.email,
    ...verifyEmailTemplate(verificationUrl),
  });
  logger.info(`Verification email sent to: ${newUser.email}`);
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
  const user = await UserModel.findOne({ email });
  if (!user) {
    logger.warn(`Login failed: User with email ${email} not found`);
  }
  appAssert(
    user,
    HTTPStatus.UNAUTHORIZED,
    "Invalid email or password",
    ErrorCode.AUTH_USER_NOT_FOUND
  );

  // Assert that the password is correct
  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    logger.warn(`Login failed: Invalid password for email: ${email}`);
  }
  appAssert(
    isPasswordCorrect,
    HTTPStatus.UNAUTHORIZED,
    "Invalid email or password",
    ErrorCode.AUTH_USER_NOT_FOUND
  );

  logger.info(`Creating session for user ID: ${user._id}`);
  const session = await SessionModel.create({
    userId: user._id,
    userAgent,
  });

  logger.info(`Signing tokens for user ID: ${user._id}`);
  const accessToken = signToken("access", {
    userId: user._id,
    sessionId: session._id,
  });

  const refreshToken = signToken("refresh", {
    sessionId: session._id,
  });

  logger.info(`Login successful for user ID: ${user._id}`);
  return {
    user,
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
  const session = await SessionModel.findById(payload.sessionId);
  // assert that the session exists and is not expired
  appAssert(
    session && session.expiresAt.getTime() > now,
    HTTPStatus.UNAUTHORIZED,
    "Session expired",
    ErrorCode.AUTH_INVALID_SESSION
  );

  const accessToken = signToken("access", {
    userId: session.userId,
    sessionId: session._id,
  });

  return {
    accessToken,
  };
};

export const verifyEmail = async (code: string) => {
  // get the verification code
  const validCode = await VerificationCodeModel.findOne({
    code,
    type: VerificationEnum.EMAIL_VERIFICATION,
    expiresAt: { $gt: Date.now() },
  });
  appAssert(
    validCode,
    HTTPStatus.NOT_FOUND,
    "Invalid or expired verification code"
  );

  // update the user's isVerified field
  const updatedUser = await UserModel.findByIdAndUpdate(
    validCode.userId,
    {
      isEmailVerified: true,
    },
    { new: true }
  );
  appAssert(
    updatedUser,
    HTTPStatus.INTERNAL_SERVER_ERROR,
    "Failed to verify email",
    ErrorCode.VERIFICATION_ERROR
  );
  logger.info(`Email verified for user ID: ${updatedUser._id}`);

  // delete the verification code
  await validCode.deleteOne();

  // return the user
  return {
    user: updatedUser,
  };
};

export const forgotPassword = async (email: string) => {
  // get the user
  const user = await UserModel.findOne({ email });
  appAssert(user, HTTPStatus.NOT_FOUND, "User not found");

  // check email rate limit (2 requests per 5 minutes)
  const fiveMinAgo = fiveMinutesAgo();
  const maxAttempts = 2;
  const count = await VerificationCodeModel.countDocuments({
    userId: user._id,
    type: VerificationEnum.PASSWORD_RESET,
    expiresAt: { $gt: fiveMinAgo },
  });
  appAssert(
    count < maxAttempts,
    HTTPStatus.TOO_MANY_REQUESTS,
    "Too many requests please try again later",
    ErrorCode.AUTH_TOO_MANY_ATTEMPTS
  );

  // create a new verification code
  const expiresAt = fortyFiveMinutesFromNow();
  const verificationCode = await VerificationCodeModel.create({
    userId: user._id,
    type: VerificationEnum.PASSWORD_RESET,
    expiresAt,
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
  const validCode = await VerificationCodeModel.findOne({
    code,
    type: VerificationEnum.PASSWORD_RESET,
    expiresAt: { $gt: Date.now() },
  });
  appAssert(
    validCode,
    HTTPStatus.NOT_FOUND,
    "Invalid or expired verification code"
  );

  // hash the password
  const hashedPassword = await hashValue(password);
  // update the user's password
  const updatedUser = await UserModel.findByIdAndUpdate(validCode.userId, {
    password: hashedPassword,
  });
  appAssert(
    updatedUser,
    HTTPStatus.INTERNAL_SERVER_ERROR,
    "Failed to reset password"
  );
  logger.info(
    `Password reset for user ID: ${updatedUser._id}, deleting sessions`
  );

  // delete the verification code
  await validCode.deleteOne();

  // delete all sessions for the user
  await SessionModel.deleteMany({ userId: updatedUser._id });

  // return the user
  return {
    user: updatedUser,
  };
};

export const logout = async (sessionId: SessionDocument["_id"]) => {
  logger.info(`Logging out session ID: ${sessionId}`);
  return await SessionModel.findByIdAndDelete(sessionId);
};
