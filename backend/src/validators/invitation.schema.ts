import { z } from "zod";

export const createInvitationSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address"),

  role: z.enum(["ADMIN", "USER"]),
});

export type CreateInvitationInput =
  z.infer<typeof createInvitationSchema>;