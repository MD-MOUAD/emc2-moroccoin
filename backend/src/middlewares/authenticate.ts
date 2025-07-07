import { appAssert } from "../lib/utils/catch-errors";
import { HTTPStatus } from "../config/http.config";
import { ErrorCode } from "../lib/enums/error-code.enum";
import { verifyToken } from "../lib/utils/jwt";
import { Types } from "mongoose";
import SessionModel from "../db/models/session.model";
import catchErrors from "./ catchErrors";
import { clearAuthCookies } from "../lib/utils/cookies";

export const authenticate = catchErrors(async (req, res, next) => {
  const accessToken = req.cookies.accessToken as string | undefined;
  appAssert(
    accessToken,
    HTTPStatus.UNAUTHORIZED,
    "Not authorized",
    ErrorCode.AUTH_INVALID_ACCESS_TOKEN
  );

  const { payload, error } = verifyToken("access", accessToken);
  appAssert(
    payload,
    HTTPStatus.UNAUTHORIZED,
    error === "jwt expired"
      ? "Access token expired"
      : error || "Invalid access token",
    ErrorCode.AUTH_INVALID_ACCESS_TOKEN
  );

  // Validate session
  const session = await SessionModel.findById(payload.sessionId);
  const validSession = session && session.expiresAt > new Date();
  if (!validSession) clearAuthCookies(res);
  appAssert(
    validSession,
    HTTPStatus.UNAUTHORIZED,
    "Session is invalid or expired",
    ErrorCode.AUTH_INVALID_SESSION
  );

  req.userId = payload.userId as Types.ObjectId;
  req.sessionId = payload.sessionId as Types.ObjectId;
  next();
});

export default authenticate;
