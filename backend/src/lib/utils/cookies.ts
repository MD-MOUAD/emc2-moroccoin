import { CookieOptions, Response } from "express";
import { config } from "../../config/app.config";
import { fifteenMinutesFromNow, oneWeekFromNow } from "./date-time";

export const REFRESH_PATH = `${config.BASE_PATH}/auth/refresh`;
const isProduction = config.NODE_ENV === "production";

const defaults: CookieOptions = {
  sameSite: isProduction ? "strict" : "lax",
  httpOnly: true,
  secure: isProduction,
};

export const getAccessTokenCookieOptions = (): CookieOptions => ({
  ...defaults,
  expires: fifteenMinutesFromNow(),
  path: "/",
});

export const getRefreshTokenCookieOptions = (): CookieOptions => ({
  ...defaults,
  expires: oneWeekFromNow(),
  path: REFRESH_PATH,
});

type Params = {
  res: Response;
  accessToken: string;
  refreshToken: string;
};
export const setAuthCookies = ({ res, accessToken, refreshToken }: Params) =>
  res
    .cookie("accessToken", accessToken, getAccessTokenCookieOptions())
    .cookie("refreshToken", refreshToken, getRefreshTokenCookieOptions());

export const clearAuthCookies = (res: Response) =>
  res
    .clearCookie("accessToken")
    .clearCookie("refreshToken", { path: REFRESH_PATH });
