import { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/ApiError";

export function requireRole(requiredRole: "ADMIN" | "USER") {
  return function (req: Request, res: Response, next: NextFunction) {
    const userRole = req.user?.role;
    if (userRole !== requiredRole) {
      throw new ApiError(403, "Forbidden: Insufficient role");
    }
    next();
  };
}