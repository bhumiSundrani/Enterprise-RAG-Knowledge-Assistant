import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { verifyAccessToken } from "../services/token.service";
import UserModel from "../schemas/user.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const authenticate = asyncHandler(async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
    const authHeader = req.headers.authorization

    if(!authHeader || !authHeader.startsWith("Bearer ")){
        throw new ApiError(401, "Unauthorized")
    }

    const accessToken = authHeader.split(" ")[1];
    if(!accessToken){
        throw new ApiError(401, "Unauthorized")
    }
    const payload = verifyAccessToken(accessToken);
    const userId = payload.sub
    const user = await UserModel.findById(userId);
    if(!user){
        throw new ApiError(401, "Unauthorized")
    }
    if (payload.tokenVersion !== user.tokenVersion) {
        throw new ApiError(401, "Unauthorized");
    }
    req.user = {
        companyId: user.companyId.toString(),
        id: user._id.toString(),
        role: user.role
    }
    next()
});