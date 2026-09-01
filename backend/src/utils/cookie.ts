import {Response} from "express";
import { env } from "../config/env";

const REFRESH_COOKIE_NAME = "refreshToken";

export function setRefreshCookie(res: Response, refreshToken: string){
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: "strict",
        path: "/api/auth/refresh",
        maxAge: 30 * 24 * 60 * 60 * 1000,
    })
}

export function clearRefreshCookie(res: Response){
    res.clearCookie(REFRESH_COOKIE_NAME, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: "strict",
        path: "/api/auth/refresh",
    })
}