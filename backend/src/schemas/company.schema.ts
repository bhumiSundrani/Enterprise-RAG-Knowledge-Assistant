import mongoose from "mongoose";

interface ICompany extends mongoose.Document {
    name: string;
    createdAt: Date;
    updatedAt: Date;
}

const companySchema = new mongoose.Schema<ICompany>({
    name: { type: String, required: true, trim: true, unique: true }
}, { timestamps: true });

const CompanyModel = mongoose.model<ICompany>("Company", companySchema);

export default CompanyModel;