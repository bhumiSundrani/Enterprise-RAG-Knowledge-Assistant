import { Request, Response } from "express";
import { generateGroqQuery } from "../services/ai.service";
import { createEmbedding } from "../services/embedding.service";
import { qdrant } from "../config/qdrant";

export async function chat(req: Request, res: Response){
    try {
        const {message} = req.body;
        if(!message){
            return res.status(400).json({error: "Message is required"});
        }
        const queryVector = await createEmbedding(message);
        const searchResult = await qdrant.search("documents", {
            vector: queryVector,
            limit: 5,
        });
        const context = searchResult.map(res => res?.payload?.text).join("\n\n");
        const prompt = `You are a helpful assistant who is given a qustion and contex. You are answering the question ONLY from the provided context. \n\n Question: ${message} \n\nContext:\n${context}\n\nQuestion: ${message}`;
        const answer = await generateGroqQuery(prompt);
        return res.status(200).json({answer});
    } catch (error) {
        return res.status(500).json({error: "Internal server error"});
    }
}