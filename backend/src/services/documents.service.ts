import DocumentModel, { IDocument } from "../schemas/document.schema";
import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError";

export async function getAllDocuments(companyId: string): Promise<IDocument[]> {
    const documents = await DocumentModel.find({ companyId: new mongoose.Types.ObjectId(companyId) });
    return documents;
}
export async function getDocumentById(documentId: string): Promise<IDocument> {
    const document = await DocumentModel.findById(new mongoose.Types.ObjectId(documentId));
    if (!document) {
        throw new ApiError(404, "Document not found");
    }
    return document;
}
export async function deleteDocumentById(documentId: string): Promise<boolean> {
    const document = await DocumentModel.findByIdAndDelete(new mongoose.Types.ObjectId(documentId));
    if (document) {
        return true;
    }
    return false;
}