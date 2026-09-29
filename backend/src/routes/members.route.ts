import { Router } from "express";
import { getMembers } from "../controllers/members.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import { requireRole } from "../middlewares/authorize.middleware";

const router = Router();
router.get("/", authenticate, requireRole("ADMIN"), getMembers);

export default router;