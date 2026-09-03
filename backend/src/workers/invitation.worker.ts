import {Worker} from "bullmq";
import { InvitationEmailJob } from "../queues/invitation.queue";
import { logger } from "../utils/logger";
import { sendInvitationEmail } from "../services/email/email.service";
import { redis } from "../config/redis";

export const invitationWorker = new Worker<InvitationEmailJob>(
    "invitation-email", 
    async (job) => {
        logger.info(`Processing invitation for job ${job.id}`);

        await sendInvitationEmail({
            email: job.data.email,
            token: job.data.token,
            companyName: job.data.companyName,
            role: job.data.role}
        )

        logger.info(`Invitation email sent to ${job.data.email}`);
    },
    {
        connection: redis,
        concurrency: 5,
    }
)

invitationWorker.on("completed", (job) => {
    logger.info(`Job ${job.id} completed successfully`);
})

invitationWorker.on("failed", (job, err) => {
    logger.error(`Job ${job?.id} failed with error: ${err.message}`);
})
    