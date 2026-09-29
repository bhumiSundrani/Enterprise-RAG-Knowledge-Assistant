import { invitationQueue } from "../queues/invitation.queue";
import CompanyModel from "../schemas/company.schema";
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
): Promise<{invitation: IInvitation}> {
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

  const company = await CompanyModel.findById(companyId);

  if(!company){
    throw new ApiError(404, "Company not found");
  }

   const job = await invitationQueue.add("send-invitation-email", {
    email: email,
    token: rawToken,
    companyName: company.name,
    role: role,
  }, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  })

  console.log("🚀 INVITATION JOB ADDED", {
  jobId: job.id,
  email,
});

  return { invitation };
}