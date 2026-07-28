import { Router } from "express";

import chatRoutes from "./chat.route";
import uploadRoutes from "./upload.route";
const router = Router();
router.use("/chat", chatRoutes);
router.use("/upload", uploadRoutes);
export default router;