import { Router } from "express";
import {getUploadURL, uploadFile} from "../controllers/fileUpload.controller";
import { upload } from '../middlewares/multerUpload.middleware';
import { authenticate } from "../middlewares/authenticate.middleware";
const router = Router();
router.post("/", authenticate, upload.single('file'), uploadFile);
router.post("/get-upload-url", authenticate, getUploadURL);

export default router;