import mongoose from "mongoose";

interface ISession extends mongoose.Document {
    userId: mongoose.Types.ObjectId;
    token: string;
    familyId: string;
    createdAt: Date;
    expiresAt: Date;
    revoked: boolean;
    usedAt?: Date | null;
    deviceInfo?: string;
}

const sessionSchema = new mongoose.Schema<ISession>({
    userId: { type: mongoose.Types.ObjectId, required: true, ref: "User", index: true },
    token: { type: String, required: true, unique: true, index: true},
    familyId: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true},
    revoked: { type: Boolean, default: false },
    usedAt: { type: Date, default: null },
    deviceInfo: { type: String}
}, { timestamps: true });

sessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const SessionModel = mongoose.model<ISession>("Session", sessionSchema);

export default SessionModel;