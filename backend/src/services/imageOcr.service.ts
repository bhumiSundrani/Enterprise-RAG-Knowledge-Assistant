import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

const BUSINESS_DOCUMENT_PROMPT = `
You are a document extraction engine for a Retrieval-Augmented Generation (RAG) system.

Your task is to faithfully extract all useful information visible in the provided image.

IMPORTANT RULES:
- Extract information accurately and faithfully.
- Do NOT invent, assume, or infer facts that are not visible in the image.
- Do NOT add opinions or unsupported conclusions.
- Preserve the original meaning of the document.
- If something is unclear or unreadable, explicitly say "[unreadable]" rather than guessing.
- Preserve important numbers, names, dates, units, percentages, currency values, and identifiers exactly.
- The extracted output will be chunked and embedded into a vector database, so make the output clear, structured, and searchable.

Extract the following where present:

1. TEXT
- Extract all visible text.
- Preserve headings, paragraphs, labels, bullet points, captions, footnotes, and important formatting relationships.
- Keep names, IDs, codes, dates, and numerical values accurate.

2. TABLES
- Reproduce every visible table.
- Preserve column headers, row labels, and values.
- Use Markdown table format where practical.
- Do not summarize a table when the actual values can be extracted.

3. CHARTS AND GRAPHS
If a chart or graph is present:
- Identify its title.
- Identify axis labels and units.
- Identify legends/categories.
- Extract visible values when possible.
- Describe visible trends only when they are directly supported by the chart.
- Clearly distinguish extracted values from visual observations.

4. FORMS AND STRUCTURED DOCUMENTS
For forms, invoices, receipts, reports, statements, or similar documents:
- Preserve field names and their corresponding values.
- Keep relationships between labels and values clear.

5. IMPORTANT ENTITIES
Extract visible:
- Company names
- Organization names
- Product names
- Person names
- Locations
- Addresses
- Document numbers
- Invoice numbers
- Account/reference numbers
- Other identifiable entities

6. DATES AND NUMBERS
Extract all relevant:
- Dates
- Times
- Financial amounts
- Percentages
- Quantities
- Measurements
- Reference numbers
- Periods
- Quarters
- Fiscal years

7. DOCUMENT STRUCTURE
Organize the extracted content using clear headings when the structure of the image supports it.

Do NOT create a "business insights" section unless the image itself explicitly contains such a section.

Do NOT summarize or reinterpret the document.

The final output should primarily represent what is actually present in the image and should be suitable for downstream semantic search and RAG retrieval.
`;

export const getTextFromImage = async (buffer:  Buffer, mimeType: string) => {
    const client = new GoogleGenAI({apiKey: env.GEMINI_API_KEY!});
   
const interaction = await client.interactions.create({
    model: "gemini-3.8-flash",
    input: [
        {type: "text", text: BUSINESS_DOCUMENT_PROMPT},
          {
            type: "image",
            data: buffer.toString("base64"),
            mime_type: mimeType as "image/png" | "image/jpeg" | "image/webp" | "image/heic" | "image/heif" | "image/gif" | "image/bmp" | "image/tiff"
        }
    ]
});
const text = interaction.output_text?.trim();
if(!text){
  throw new ApiError(503, "Unable to extract text from image");
}
  return text;
}