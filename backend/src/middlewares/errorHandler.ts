import { ErrorRequestHandler, Response } from "express";
import { HTTPStatus } from "../config/http.config";
import { AppError } from "../lib/utils/catch-errors";
import { ZodError } from "zod";
import { clearAuthCookies, REFRESH_PATH } from "../lib/utils/cookies";
import { ErrorCode } from "../lib/enums/error-code.enum";
import { Prisma } from "@prisma/client";

const formatZodError = (res: Response, error: ZodError) => {
  const errors = error?.issues?.map((err) => ({
    field: err.path.join("."),
    message: err.message,
  }));
  console.error(errors);
  return res.status(HTTPStatus.BAD_REQUEST).json({
    message: "Validation failed",
    errorCode: ErrorCode.VALIDATION_ERROR,
    errors: errors,
  });
};

export const errorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  next
): any => {
  console.error(`METHOD:${req.method}, PATH: ${req.path}`);
  console.error(`Error message: ${error.message}`);
  console.error("-------------------------");

  if (req.path === REFRESH_PATH) {
    clearAuthCookies(res);
  }

  if (error instanceof SyntaxError) {
    return res.status(HTTPStatus.BAD_REQUEST).json({
      message: "Invalid JSON format, please check your request body",
      errorCode: ErrorCode.INVALID_JSON,
    });
  }

  if (error instanceof ZodError) {
    return formatZodError(res, error);
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      message: error.message,
      errorCode: error.errorCode,
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return res.status(HTTPStatus.NOT_FOUND).json({
      message: "Record not found",
      errorCode: ErrorCode.RESOURCE_NOT_FOUND,
    });
  }

  return res.status(HTTPStatus.INTERNAL_SERVER_ERROR).json({
    message: "Internal Server Error",
    errorCode: ErrorCode.INTERNAL_SERVER_ERROR,
    error: error?.message || "Unknown error occurred",
  });
};
