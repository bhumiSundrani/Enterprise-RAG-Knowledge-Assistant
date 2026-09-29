import { Router } from "express";

import chatRoutes from "./chat.route";
import uploadRoutes from "./upload.route";
import authRoutes from "./auth.route";
import documentRoutes from "./document.route";
import invitationRoutes from "./invitation.route";
import memberRoutes from "./members.route"
const router = Router();
router.use("/chat", chatRoutes);
router.use("/upload", uploadRoutes);
router.use("/auth", authRoutes);
router.use("/documents", documentRoutes)
router.use("/invitations", invitationRoutes);
router.use("/members", memberRoutes)
export default router;