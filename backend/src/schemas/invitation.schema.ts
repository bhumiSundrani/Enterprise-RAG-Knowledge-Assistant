import mongoose from "mongoose";

export interface IInvitation extends mongoose.Document {
  companyId: mongoose.Types.ObjectId;
  email: string;
  role: "ADMIN" | "USER";

  tokenHash: string;

  expiresAt: Date;
  acceptedAt?: Date | null;

  invitedBy: mongoose.Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

const invitationSchema = new mongoose.Schema<IInvitation>({
  companyId: { type: mongoose.Types.ObjectId, required: true, ref: "Company", index: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  role: { type: String, enum: ["ADMIN", "USER"], required: true }, 

  tokenHash: { type: String, required: true, select: false, unique: true, index: true },

  expiresAt: { type: Date, required: true, index: true },
  acceptedAt: { type: Date, default: null },
invitedBy: { type: mongoose.Types.ObjectId, required: true, ref: "User" }
}  
  , { timestamps: true });

invitationSchema.index({ companyId: 1, email: 1 });

const InvitationModel = mongoose.model<IInvitation>("Invitation", invitationSchema);

export default InvitationModel;