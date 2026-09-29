import mongoose from "mongoose";

export interface IDocument extends mongoose.Document {
    companyId: mongoose.Types.ObjectId;
    fileName: string;
    s3Key: string;
    uploadedBy: mongoose.Types.ObjectId;
    type: string;
    size: number;
    createdAt: Date;
    updatedAt: Date;
}

const documentSchema = new mongoose.Schema<IDocument>({
    companyId: { type: mongoose.Types.ObjectId, required: true, ref: "Company" },
    fileName: { type: String, required: true, trim: true },
    s3Key: { type: String, required: true, trim: true },
    uploadedBy: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
    type: { type: String, required: true, trim: true },
    size: { type: Number, required: true }
}, { timestamps: true });

documentSchema.index({ companyId: 1, fileName: 1 }, { unique: true });

const DocumentModel = mongoose.model<IDocument>("Document", documentSchema);

export default DocumentModel;