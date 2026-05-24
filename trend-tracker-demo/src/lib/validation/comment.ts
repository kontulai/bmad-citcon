import { z } from "zod";

export const commentSchema = z.object({
  body: z.string().trim().min(1, "Write something first.").max(500, "Keep it under 500 characters."),
});

export type CommentInput = z.infer<typeof commentSchema>;
