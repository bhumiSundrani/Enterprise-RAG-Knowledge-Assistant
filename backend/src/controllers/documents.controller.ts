import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { getAllDocuments, getDocumentById } from "../services/documents.service";
import { qdrant } from "../config/qdrant";
import DocumentModel from "../schemas/document.schema";
import mongoose from "mongoose";
import { deleteObject } from "../config/s3";

export const getDocuments = asyncHandler(async (req: Request, res: Response) => {
    const companyId = req.user?.companyId;
    if (!companyId) {
        throw new ApiError(401, "Unauthorized");
    }
    const documents = await getAllDocuments(companyId);
    return res.status(200).json({ success: true, message:"Documents fetched successfully", documents });
});

export const getSingleDocument = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const document = await getDocumentById(id as string);
    return res.status(200).json({ success: true, message: "Document fetched successfully", document });
});

export const deleteDocument = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const companyId = req.user?.companyId;
    if(!id || !companyId){
        throw new ApiError(400, "Document id and company id are required");
    }
    const document = await DocumentModel.findOne({
      _id: new mongoose.Types.ObjectId(id as string),
      companyId: new mongoose.Types.ObjectId(companyId),
    });

    if (!document) {
      throw new ApiError(404, "Document not found");
    }
    await qdrant.delete("documents", {
        wait: true, 
        filter: {
            must: [
                {
                    key: "companyId",
                    match: {
                        value: companyId
                    }
                },
                {
                    key: "documentId", 
                    match: {
                        value: id
                    }
                }
            ]
        }
    })

    await deleteObject(document.s3Key)

    await DocumentModel.deleteOne({
        _id: document._id,
        companyId: document.companyId
    })

    return res.status(200).json({ success: true, message: "Document deleted successfully" });
});
