import { Router } from "express";
import { inviteUser } from "../controllers/invitation.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import { requireRole } from "../middlewares/authorize.middleware";

const router = Router();
router.post("/", authenticate, requireRole("ADMIN"), inviteUser);

export default router;