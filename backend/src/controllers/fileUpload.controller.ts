import { Request, Response, text } from 'express';
import {PDFParse} from "pdf-parse";
import {chunkText} from "../services/chunk.service";
import { createEmbedding } from "../services/embedding.service";
import {qdrant} from "../config/qdrant";
import { fileMetaDataSchema } from '../validators/file.schema';
import {  uploadFileToS3 } from '../config/s3';
import { ApiError } from '../utils/ApiError';

interface Point{
  id: string;
  vector: number[];
  payload: {
    text: string;
  }
}


export async function uploadFile(req: Request, res: Response) {
  if(!req.file){
    throw new ApiError(400, "No file uploaded");
  }
  console.log("Going for validation..")
  // await fileMetaDataSchema.parseAsync(req.file);
  const key = await uploadFileToS3(req.file, "companyName");
  
    const uint8Array = new Uint8Array(req.file.buffer);
    const rawData = new PDFParse({
  data: uint8Array
});
const text = await rawData.getText();
const chunks = chunkText(text.text);
const points : Point[] = await Promise.all(chunks.map(async (chunk) =>( {
  id: crypto.randomUUID(),
  vector: await createEmbedding(chunk),
  payload: {
    text: chunk,
  },
})))
await qdrant.upsert("documents", {
  wait: true,
  points: points
})

    return res.status(200).json({
        message: "File uploaded successfully",
        key: key,
        chunks: points.length,
        fileName: req.file.originalname,
    });
  };