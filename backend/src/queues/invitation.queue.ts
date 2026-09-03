import { Queue } from "bullmq";
import { redis } from "../config/redis";

export interface InvitationEmailJob {
  email: string;
  token: string;
  companyName: string;
  role: "ADMIN" | "USER";
}

export const invitationQueue = new Queue<InvitationEmailJob>(
  "invitation-email",
  {
    connection: redis,
  }
);