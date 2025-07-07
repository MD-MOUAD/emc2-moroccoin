import { HTTPStatus } from "../config/http.config";
import {
  clearAuthCookies,
  getAccessTokenCookieOptions,
  setAuthCookies,
} from "../lib/utils/cookies";
import {
  emailSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verificationEmailSchema,
} from "../lib/validation/auth.schema";
import catchErrors from "../middlewares/ catchErrors";
import {
  createAccount,
  forgotPassword,
  loginUser,
  logout,
  refreshUserAccessToken,
  resetPassword,
  verifyEmail,
} from "../services/auth.service";

import { appAssert } from "../lib/utils/catch-errors";
import { ErrorCode } from "../lib/enums/error-code.enum";

export const registerController = catchErrors(async (req, res) => {
  // validate req body
  const parsedValues = registerSchema.parse({
    ...req.body,
  });

  // call service to register user
  const { user } = await createAccount(parsedValues);

  // send response
  return res.status(HTTPStatus.CREATED).json({
    message: "User registered successfully",
    user,
  });
});

export const loginController = catchErrors(async (req, res) => {
  const parsedValues = loginSchema.parse({
    ...req.body,
    userAgent: req.headers["user-agent"],
  });

  const { user, accessToken, refreshToken } = await loginUser(parsedValues);

  // send response
  return setAuthCookies({ res, accessToken, refreshToken })
    .status(HTTPStatus.OK)
    .json({
      message: "User login successfully",
      user,
    });
});

export const refreshTokenController = catchErrors(async (req, res) => {
  const refreshToken = req.cookies.refreshToken as string | undefined;
  appAssert(
    refreshToken,
    HTTPStatus.UNAUTHORIZED,
    "Missing refresh token",
    ErrorCode.AUTH_INVALID_REFRESH_TOKEN
  );

  const { accessToken } = await refreshUserAccessToken(refreshToken);

  return res
    .cookie("accessToken", accessToken, getAccessTokenCookieOptions())
    .status(HTTPStatus.OK)
    .json({ message: "Access token refreshed" });
});

export const verifyEmailController = catchErrors(async (req, res) => {
  const { code } = verificationEmailSchema.parse(req.body);
  // call service to verify email
  await verifyEmail(code);
  return res
    .status(HTTPStatus.OK)
    .json({ message: "Email verified successfully" });
});

export const sendPasswordResetEmail = catchErrors(async (req, res) => {
  const email = emailSchema.parse(req.body.email);
  // call service to send reset password email
  const { url, emailId } = await forgotPassword(email);
  return res
    .status(HTTPStatus.OK)
    .json({ message: "Password reset email sent", url, emailId });
});

export const resetPasswordController = catchErrors(async (req, res) => {
  const parsedValues = resetPasswordSchema.parse(req.body);
  // call service to reset password
  await resetPassword(parsedValues);

  return clearAuthCookies(res).status(HTTPStatus.OK).json({
    message: "Password reset successfully",
  });
});

// Must be authenticated
export const logoutController = catchErrors(async (req, res) => {
  // set by authentication middleware
  const sessionId = req.sessionId;
  appAssert(sessionId, HTTPStatus.NOT_FOUND, "Session is invalid.");
  await logout(sessionId);
  return clearAuthCookies(res).status(HTTPStatus.OK).json({
    message: "Logout successful",
  });
});
