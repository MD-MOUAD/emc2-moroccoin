import { Request, Response, NextFunction } from "express";
import { appAssert } from "../lib/utils/catch-errors";
import { HTTPStatus } from "../config/http.config";
import { ErrorCode } from "../lib/enums/error-code.enum";

export const authorize =
  (...allowedRoles: string[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    const role = req.role;
    appAssert(
      role,
      HTTPStatus.UNAUTHORIZED,
      "Unauthorized",
      ErrorCode.ACCESS_UNAUTHORIZED
    );

    const isAllowed = allowedRoles.includes(role);
    appAssert(
      isAllowed,
      HTTPStatus.FORBIDDEN,
      "Access denied",
      ErrorCode.ACCESS_FORBIDDEN
    );

    next();
  };
