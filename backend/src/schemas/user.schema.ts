import mongoose from "mongoose";

interface IUser extends mongoose.Document {
    companyId: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password: string;
    role: "ADMIN" | "USER";
    tokenVersion: number;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema= new mongoose.Schema<IUser>({
    companyId: { type: mongoose.Types.ObjectId, required: true, ref: "Company", index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["ADMIN", "USER"], required: true },
    tokenVersion: { type: Number, default: 0 }
}, { timestamps: true });

userSchema.index({ companyId: 1, email: 1 }, { unique: true });

const UserModel = mongoose.model<IUser>("User", userSchema);


export default UserModel;