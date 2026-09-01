import Groq from "groq-sdk";
import dotenv from "dotenv";
import { env } from "../config/env";

dotenv.config();
const groq = new Groq({
  apiKey: env.GROQ_API_KEY!,
});

export async function generateGroqQuery(prompt: string) {
  try {
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content:
            "You are a business improvement analyst. Return only valid JSON in this format: {message: string}."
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

    return JSON.parse(content);
  } catch (error) {
    console.error("Error generating suggestions by AI:", error);
    throw error;
  }
}