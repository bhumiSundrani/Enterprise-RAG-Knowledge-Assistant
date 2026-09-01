import { Router } from "express";

import chatRoutes from "./chat.route";
import uploadRoutes from "./upload.route";
import authRoutes from "./auth.route";
const router = Router();
router.use("/chat", chatRoutes);
router.use("/upload", uploadRoutes);
router.use("/auth", authRoutes);
export default router;