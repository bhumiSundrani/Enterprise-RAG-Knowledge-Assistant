import Invitation, { IInvitation } from "../schemas/invitation.schema";
import UserModel from "../schemas/user.schema";
import { ApiError } from "../utils/ApiError";
import {
  generateRandomToken,
  hashToken,
} from "../utils/token";

export async function createInvitation(
  companyId: string,
  invitedBy: string,
  email: string,
  role: "ADMIN" | "USER"
): Promise<{ invitation: IInvitation; rawToken: string }> {
  const existingUser = await UserModel.findOne({
    companyId,
    email,
  });

  if (existingUser) {
    throw new ApiError(
      409,
      "User already belongs to this company"
    );
  }

  const existingInvitation = await Invitation.findOne({
    companyId,
    email,
    acceptedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (existingInvitation) {
    throw new ApiError(
      409,
      "An active invitation already exists for this user"
    );
  }

  const rawToken = generateRandomToken();

  const tokenHash = hashToken(rawToken);

  const invitation = await Invitation.create({
    companyId,
    email,
    role,
    tokenHash,
    expiresAt: new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ),
    invitedBy,
  });

  return {
    invitation,
    rawToken,
  };
}