import Groq from "groq-sdk";
import dotenv from "dotenv";
import { env } from "../config/env";

dotenv.config();
const groq = new Groq({
  apiKey: env.GROQ_API_KEY!,
});

export async function generateGroqQuery(prompt: string): Promise<string> {
  try {
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful enterprise knowledge assistant. Answer the user's question using only the provided context. Be concise and accurate. If the context does not contain enough information, say so clearly.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new Error("Empty response from Groq");
    }

    // Return the plain text answer directly — do NOT JSON.parse
    return content.trim();
  } catch (error) {
    console.error("Error generating AI response:", error);
    throw error;
  }
}