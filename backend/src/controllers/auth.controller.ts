import { asyncHandler } from "../utils/asyncHandler";
import { Request, Response } from "express";
import { registerSchema } from "../validators/register.schema";
import { registerUser, loginUser } from "../services/auth.service";
import { loginSchema } from "../validators/login.schema";
import { createSession, revokeFamily, rotateRefreshToken } from "../services/session.service";
import { generateAccessToken } from "../services/token.service";
import { clearRefreshCookie, setRefreshCookie } from "../utils/cookie";
import { ApiError } from "../utils/ApiError";
import UserModel from "../schemas/user.schema";
import { hashToken } from "../utils/token";
import Session from "../schemas/session.schema"
import Company from "../schemas/company.schema";

export const register = asyncHandler(async (req: Request, res: Response) => {
    const parsedBody = await registerSchema.parseAsync(req.body);
    const user = await registerUser(parsedBody);
    const refreshToken = await createSession(user.id.toString());
    const accessToken = generateAccessToken({sub: user.id.toString(), tokenVersion: user.tokenVersion})
    setRefreshCookie(res, refreshToken)
    return res.status(201).json({ success: true, message: "User registered successfully", accessToken, user });
})

export const login = asyncHandler(async (req: Request, res: Response) => {
    const parsedBody = await loginSchema.parseAsync(req.body);
    const user = await loginUser(parsedBody);
    const refreshToken = await createSession(user.id.toString());
    const accessToken = generateAccessToken({sub: user.id.toString(), tokenVersion: user.tokenVersion});
    setRefreshCookie(res, refreshToken);
    return res.status(200).json({ success: true, message: "User logged in successfully", accessToken, user });
})

export const refresh = asyncHandler(async (req: Request, res: Response) => {
    const oldRefreshToken = req.cookies.refreshToken;

    if(!oldRefreshToken){
        throw new ApiError(401, "Authentication Required")
    }

    const {
        userId,
        refreshToken
    } = await rotateRefreshToken(oldRefreshToken, req.get("user-agent"));

    const user = await UserModel.findById(userId);

    if(!user){
        throw new ApiError(401, "User no longer exists")
    }

    const accessToken = generateAccessToken({
        sub: user._id.toString(),
        tokenVersion: user.tokenVersion
    })

    setRefreshCookie(res, refreshToken);

    const company = await Company.findById(user.companyId);
    return res.status(200).json({
        success: true,
        accessToken,
        user: {
            id: user._id.toString(),
            companyId: user.companyId.toString(),
            companyName: company?.name!,
            name: user.name,
            role: user.role,
            tokenVersion: user.tokenVersion,
            email: user.email
        }
    })
})

export const logout = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken;

     if (refreshToken) {
      const tokenHash = hashToken(refreshToken);

      const session = await Session
        .findOne({ token: tokenHash })
        .select("+token");

      if (session) {
        await revokeFamily(session.familyId);
      }
    }

    clearRefreshCookie(res);
    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    })
})