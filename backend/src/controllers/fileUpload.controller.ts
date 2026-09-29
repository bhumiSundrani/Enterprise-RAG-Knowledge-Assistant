import { Request, Response } from 'express';
import {PDFParse} from "pdf-parse";
import {chunkText} from "../services/chunk.service";
import { createEmbedding } from "../services/embedding.service";
import {qdrant} from "../config/qdrant";
import { fileMetaDataSchema } from '../validators/file.schema';
import {  getObject, putObjectUrl } from '../config/s3';
import DocumentModel from '../schemas/document.schema';
import { asyncHandler } from '../utils/asyncHandler';
import { extractText } from '../services/extractText.service';

interface Point{
  id: string;
  vector: number[];
  payload: {
    text: string;
    companyId: string;
    documentId: string;
  }
}


export const uploadFile = asyncHandler(async (req: Request, res: Response) => {
  const fileMetaData = await fileMetaDataSchema.parseAsync(req.body);  
  
  const fileBuffer = await getObject(fileMetaData.key)
    const rawData = await extractText(fileBuffer, fileMetaData.mimeType, fileMetaData.key)
const chunks = chunkText(rawData);
const documentId = crypto.randomUUID();
const points : Point[] = await Promise.all(chunks.map(async (chunk) =>( {
  id: crypto.randomUUID(),
  vector: await createEmbedding(chunk),
  payload: {
    text: chunk,    
    companyId: req.user!.companyId,
    documentId: documentId
  },
})))
await qdrant.upsert("documents", {
  wait: true,
  points: points,
})

const document = await DocumentModel.create({
  companyId: req.user!.companyId,
  fileName: fileMetaData.originalName,
  s3Key: fileMetaData.key,
  uploadedBy: req.user!.id,
  type: fileMetaData.mimeType,
  size: fileMetaData.size,
})

    return res.status(200).json({
        message: "File uploaded successfully",
        chunks: points.length,
        fileName: fileMetaData.originalName,
        key: fileMetaData.key,
    });
  })

export const getUploadURL = asyncHandler(async (req: Request, res: Response) => {
  const fileMetaData = await fileMetaDataSchema.parseAsync(req.body); 
  const url = await putObjectUrl(fileMetaData.key, fileMetaData.mimeType);
  return res.status(200).json({ message: "Upload URL generated successfully", url });
})