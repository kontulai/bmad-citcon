import { z } from "zod";

export const messageSchema = z.object({
  body: z.string().trim().min(1, "Write a message first.").max(2000, "That's too long."),
});

export type MessageInput = z.infer<typeof messageSchema>;
