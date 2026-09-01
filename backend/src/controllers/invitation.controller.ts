import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { createInvitationSchema } from "../validators/invitation.schema";
import { createInvitation } from "../services/invitation.service";
import { ApiError } from "../utils/ApiError";

export const inviteUser = asyncHandler(
  async (req: Request, res: Response) => {
    const parsedBody =
      await createInvitationSchema.parseAsync(req.body);

    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const { email, role } = parsedBody;

    const result = await createInvitation(
      req.user.companyId,
      req.user.id,
      email,
      role
    );

    return res.status(201).json({
      success: true,
      message: "Invitation created successfully",
      invitationToken: result.rawToken, // development only
    });
  }
);