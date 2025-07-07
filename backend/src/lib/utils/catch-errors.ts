import assert from "node:assert";
import { HTTPStatusTypes } from "../../config/http.config";
import { ErrorCode } from "../enums/error-code.enum";

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: HTTPStatusTypes,
    public errorCode?: ErrorCode
  ) {
    super(message);
  }
}

type AppAssert = (
  condition: any,
  httpStatusCode: HTTPStatusTypes,
  message: string,
  appErrorCode?: ErrorCode
) => asserts condition;

export const appAssert: AppAssert = (
  /**
   * Custom assertion function that throws an `AppError` if the condition fails.
   *
   * @param condition - Value to check. If falsy, throws `AppError`.
   * @param httpStatusCode - HTTP status code (e.g., 404).
   * @param message - Human-readable error message.
   * @param appErrorCode - (Optional) Application-specific error code.
   *
   * @throws {AppError} With `message`, `statusCode`, and `errorCode`.
   *
   * @example
   * // Throws if `user` is falsy:
   * appAssert(user, 404, "User not found", ErrorCode.USER_NOT_FOUND);
   *
   */
  condition,
  httpStatusCode,
  message,
  appErrorCode
) => {
  assert(condition, new AppError(message, httpStatusCode, appErrorCode));
};
