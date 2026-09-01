import Session from "../schemas/session.schema";
import { ApiError } from "../utils/ApiError";
import { generateFamilyId, generateRandomToken, hashToken } from "../utils/token";

const REFRESH_TOKEN_LIFETIME = 30 * 24 * 60 * 60 * 1000;

export async function createSession(
    userId: string,
    deviceInfo?: string
){
    const refreshToken = generateRandomToken();
    const tokenHash = hashToken(refreshToken);
    const familyId = generateFamilyId();

    await Session.create({
        userId,
        token: tokenHash,
        familyId,

        expiresAt: new Date(
        Date.now() + REFRESH_TOKEN_LIFETIME
        ),

        revoked: false,
        usedAt: null,
        ...(deviceInfo !== undefined && { deviceInfo }),
    });

    return refreshToken;
}

export async function revokeFamily(familyId: string) {
    await Session.updateMany({
        familyId,
        revoked: false
    }, {
       $set: {
        revoked: true
       }
    })
}

export async function rotateRefreshToken(rawToken: string, deviceInfo?: string) {
    const tokenHash = hashToken(rawToken);

    const session = await Session.findOne({
        token: tokenHash,
    }).select("+token");

    if (!session) {
    throw new ApiError(
      401,
      "Invalid refresh token"
    );
  }

  const expired = session.expiresAt.getTime() <= Date.now();

  if(session.revoked || session.usedAt || expired){
    await revokeFamily(session.familyId);

     throw new ApiError(
      401,
      "Session is no longer valid"
    );
  }

  session.usedAt = new Date();
  await session.save();

  const newRefreshToken = generateRandomToken()
  await Session.create({
    userId: session.userId,
    token: hashToken(newRefreshToken),
    familyId: session.familyId,
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_LIFETIME),
    revoked: false,
    usedAt: null,
    ...(deviceInfo !== undefined && { deviceInfo })
    })
    return {
        userId: session.userId,
        refreshToken: newRefreshToken
    }
}