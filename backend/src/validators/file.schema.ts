import { z } from "zod";

export const fileMetaDataSchema = z.object({
  originalName: z.string().min(1, "File name is required"),
  key: z.string().min(1, "S3 key is required"),
  mimeType: z.enum([
    // Documents
    "application/pdf",

    // Images
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",

    // Optional office documents
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
  ]),
  size: z
    .number()
    .positive("File size must be a positive number")
    .max(10 * 1024 * 1024, "File must be smaller than 10MB"),
});