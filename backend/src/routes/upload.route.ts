import { Router } from "express";
// import {uploadFile} from "../controllers/fileUpload.controller";
import { upload } from '../middlewares/multerUpload.middleware';
const router = Router();
// router.post("/", upload.single('file'), uploadFile);

export default router;