import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import * as XLSX from "xlsx";
import { ApiError } from "../utils/ApiError";
import { getObjectURL } from "../config/s3";
import { getTextFromImage } from "./imageOcr.service";

function extractSpreadsheetText(buffer: Buffer): string {
  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const parts: string[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const text = XLSX.utils.sheet_to_csv(sheet as XLSX.WorkSheet);

    parts.push(
      `Sheet: ${sheetName}\n${text}`
    );
  }

  return parts.join("\n\n");
}

export async function extractText(
  buffer: Buffer,
  mimeType: string,
  key: string
): Promise<string> {

  switch (mimeType) {

    // -------------------------
    // PDF
    // -------------------------
    case "application/pdf": {
      const parser = new PDFParse({
        data: new Uint8Array(buffer),
      });

      const result = await parser.getText();

      return result.text;
    }

    // -------------------------
    // DOCX
    // -------------------------
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
      const result = await mammoth.extractRawText({
        buffer,
      });

      return result.value;
    }

    // -------------------------
    // XLSX
    // -------------------------
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": {
      return extractSpreadsheetText(buffer);
    }

    // -------------------------
    // XLS
    // -------------------------
    case "application/vnd.ms-excel": {
      return extractSpreadsheetText(buffer);
    }

    // -------------------------
    // TXT
    // -------------------------
    case "text/plain": {
      return buffer.toString("utf-8");
    }

    // -------------------------
    // Images
    // -------------------------
    case "image/jpeg":
    case "image/png":
    case "image/webp":
    case "image/gif": {
      const text = await getTextFromImage(buffer, mimeType);
      if (!text) {
        throw new ApiError(
          501,
          "Failed to extract text from image"
        );
      }

      console.log(text)
      return text;
    }

    // -------------------------
    // Legacy DOC
    // -------------------------
    case "application/msword": {
      throw new ApiError(
        501,
        "Legacy .doc files are not supported yet"
      );
    }

    default:
      throw new ApiError(
        400,
        `Unsupported file type: ${mimeType}`
      );
  }
}