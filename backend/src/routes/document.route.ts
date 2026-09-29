import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.middleware";
import { deleteDocument, getSingleDocument, getDocuments } from "../controllers/documents.controller";
const router = Router();

router.get("/", authenticate, getDocuments);
router.get("/:id", authenticate, getSingleDocument);
router.delete("/:id", authenticate, deleteDocument);

export default router;