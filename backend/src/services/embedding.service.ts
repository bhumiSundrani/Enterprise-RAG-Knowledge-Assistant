import { GoogleGenAI } from "@google/genai";

export async function createEmbedding(text: string) {

    const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY!});

    const response = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: text,
    });
    return response.embeddings?.[0]?.values || [];
}
