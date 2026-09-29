import jwt, { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

interface AccessTokenPayload {
  sub: string;
  tokenVersion: number;
}

export function generateAccessToken({
  sub,
  tokenVersion,
}: AccessTokenPayload): string {
  return jwt.sign(
    {
      tokenVersion,
    },
    env.JWT_ACCESS_SECRET,
    {
      subject: sub,
      jwtid: crypto.randomUUID(),
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
      expiresIn: "15m",
    }
  );
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  let decoded: jwt.JwtPayload | string;
  try {
    decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch (err) {
    if (err instanceof TokenExpiredError) {
      throw new ApiError(401, "Access token expired");
    }
    throw new ApiError(401, "Invalid access token");
  }

  if (typeof decoded === "string") {
    throw new ApiError(401, "Invalid access token");
  }

  if (
    typeof decoded.sub !== "string" ||
    typeof decoded.tokenVersion !== "number"
  ) {
    throw new ApiError(401, "Invalid access token payload");
  }

  return decoded as AccessTokenPayload;
}