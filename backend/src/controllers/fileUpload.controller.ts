import { Request, Response, text } from 'express';
import { handleUploadService } from '../services/fileUpload.service';
import {PDFParse} from "pdf-parse";
import {chunkText} from "../services/chunk.service";
import { createEmbedding } from "../services/embedding.service";
import {qdrant} from "../config/qdrant";

interface Point{
  id: string;
  vector: number[];
  payload: {
    text: string;
  }
}


export async function uploadFile(req: Request, res: Response) {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    const data = handleUploadService(req.file);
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

    res.status(200).json(data);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Failed to upload file' });
  }
};