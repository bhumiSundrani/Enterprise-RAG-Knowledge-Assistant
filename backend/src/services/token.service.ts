import jwt from "jsonwebtoken";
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
  const decoded = jwt.verify(
    token,
    env.JWT_ACCESS_SECRET
  );

  if (typeof decoded === "string") {
    throw new ApiError(401, "Invalid access token");
  }

  if (
    typeof decoded.userId !== "string" ||
    typeof decoded.tokenVersion !== "number"
  ) {
    throw new ApiError(401, "Invalid access token payload");
  }

  return decoded as AccessTokenPayload;
}