import { Request, Response } from "express";
import { generateGroqQuery } from "../services/ai.service";
import { createEmbedding } from "../services/embedding.service";
import { qdrant } from "../config/qdrant";
import { asyncHandler } from "../utils/asyncHandler";
import { messageSchema } from "../validators/message.schema";

export const chat = asyncHandler( async (req: Request, res: Response) => {
        const { message } = await messageSchema.parseAsync(req.body);
        const queryVector = await createEmbedding(message);
        const searchResult = await qdrant.search("documents", {
            vector: queryVector,
            limit: 5,
            filter: {
                must: [
                    {
                    key: "companyId",
                    match: {
                        value: req.user!.companyId
                    }
                    }
                ]
                }
        });
        const context = searchResult.map(res => res?.payload?.text).join("\n\n");
        const prompt = `You are a helpful assistant who is given a qustion and contex. You are answering the question ONLY from the provided context. \n\n Question: ${message} \n\nContext:\n${context}`;
        const answer = await generateGroqQuery(prompt);
        return res.status(200).json({answer});
    })