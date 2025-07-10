import { appAssert } from "../lib/utils/catch-errors";
import { HTTPStatus } from "../config/http.config";
import { ErrorCode } from "../lib/enums/error-code.enum";
import { verifyToken } from "../lib/utils/jwt";
import catchErrors from "./ catchErrors";
import { clearAuthCookies } from "../lib/utils/cookies";
import prisma from "../lib/prisma";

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
  const session = await prisma.session.findUnique({
    where: { id: payload.sessionId },
    include: { user: true },
  });
  const validSession = session && session.expiresAt > new Date();
  if (!validSession) clearAuthCookies(res);
  appAssert(
    validSession,
    HTTPStatus.UNAUTHORIZED,
    "Session is invalid or expired",
    ErrorCode.AUTH_INVALID_SESSION
  );

  req.userId = payload.userId;
  req.sessionId = payload.sessionId;
  req.role = session.user.role;
  next();
});

export default authenticate;
