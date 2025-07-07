import jwt from "jsonwebtoken";

import { config } from "../../config/app.config";
import { SessionDocument } from "../../db/models/session.model";
import { UserDocument } from "../../db/models/user.model";

// Token payload types
export type RefreshTokenPayload = {
  sessionId: SessionDocument["_id"];
};

export type AccessTokenPayload = {
  userId: UserDocument["_id"];
  sessionId: SessionDocument["_id"];
};

// Token type
type TokenType = "access" | "refresh";

// Signing options
const defaultSignOptions: jwt.SignOptions = {
  audience: ["user"],
  algorithm: "HS256",
};

type TokenConfig = {
  secret: string;
  signOptions: jwt.SignOptions;
};

const tokenConfigs: Record<TokenType, TokenConfig> = {
  access: {
    secret: config.JWT.SECRET,
    signOptions: {
      ...defaultSignOptions,
      expiresIn: "15m",
    },
  },
  refresh: {
    secret: config.JWT.REFRESH_SECRET,
    signOptions: {
      ...defaultSignOptions,
      expiresIn: "7d",
    },
  },
} as const;

// === SIGN TOKEN ===
export const signToken = (
  type: TokenType,
  payload: AccessTokenPayload | RefreshTokenPayload
) => {
  const { secret, signOptions } = tokenConfigs[type];

  if (!secret || (config.NODE_ENV === "production" && secret.length < 32)) {
    throw new Error("Invalid secret: Secret must be at least 32 characters");
  }

  return jwt.sign(payload, secret, signOptions);
};

// === VERIFY TOKEN ===
type TokenPayloadMap = {
  access: AccessTokenPayload;
  refresh: RefreshTokenPayload;
};

export const verifyToken = <T extends TokenType>(type: T, token: string) => {
  const { secret } = tokenConfigs[type];

  try {
    if (!token) throw new Error("No token provided");
    if (!secret || (config.NODE_ENV === "production" && secret.length < 32)) {
      throw new Error("Invalid secret: Secret must be at least 32 characters");
    }

    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      audience: "user",
    }) as TokenPayloadMap[T];

    return { payload, error: null };
  } catch (err: any) {
    return {
      payload: null,
      error: err instanceof Error ? err.message : "JWT verification failed",
    };
  }
};
