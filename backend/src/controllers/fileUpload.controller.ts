import { Request, Response, text } from 'express';
import {PDFParse} from "pdf-parse";
import {chunkText} from "../services/chunk.service";
import { createEmbedding } from "../services/embedding.service";
import {qdrant} from "../config/qdrant";
import { fileMetaDataSchema } from '../validators/file.schema';
import { putObject } from '../config/s3';

interface Point{
  id: string;
  vector: number[];
  payload: {
    text: string;
  }
}


export async function uploadFile(req: Request, res: Response) {
  const fileMetadata = await fileMetaDataSchema.parseAsync(req.file);
  const url = await putObject(fileMetadata.originalName, fileMetadata.mimetype, "companyName");
  return res.status(200).json({
    success: true,
    message: "File upload url generated successfully",
    data: {
      url
    },
  });

//     const uint8Array = new Uint8Array(req.file.buffer);
//     const rawData = new PDFParse({
//   data: uint8Array
// });
// const text = await rawData.getText();
// const chunks = chunkText(text.text);
// const points : Point[] = await Promise.all(chunks.map(async (chunk) =>( {
//   id: crypto.randomUUID(),
//   vector: await createEmbedding(chunk),
//   payload: {
//     text: chunk,
//   },
// })))
// await qdrant.upsert("documents", {
//   wait: true,
//   points: points
// })

//     res.status(200).json(data);
  };