import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import InvitationModel from "../schemas/invitation.schema";

export const getMembers = asyncHandler(async(req: Request, res: Response)=>{
    if (!req.user) {
        throw new ApiError(401, "Unauthorized");
    }
    
    const members = await InvitationModel.find({
        companyId: req.user.companyId
    })
    
    return res.status(200).json({
        success: true,
        message: "Members fetched successfully",
        members
    })
})