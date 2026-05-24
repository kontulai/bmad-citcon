import { z } from "zod";

// A single weight value. Unit (kg/lb) is the Slimmer's profile setting; this is just
// a positive magnitude. Server-side validation before any DB write.
export const weighInSchema = z.object({
  value: z
    .number()
    .positive("Enter a positive weight.")
    .max(1000, "That doesn't look right."),
});

export type WeighInInput = z.infer<typeof weighInSchema>;
