import { z } from "zod";

// Exactly one emoji: a single grapheme cluster that is an Extended_Pictographic char.
function isSingleEmoji(value: string): boolean {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const graphemes = [...segmenter.segment(value)];
  return graphemes.length === 1 && /\p{Extended_Pictographic}/u.test(value);
}

export const profileSchema = z.object({
  pseudonym: z
    .string()
    .regex(/^[A-Za-z0-9]+$/, "Letters and numbers only.")
    .min(1)
    .max(30),
  emoji: z.string().refine(isSingleEmoji, "Pick a single emoji."),
});

export type ProfileInput = z.infer<typeof profileSchema>;

// Optional target weight + unit (Story 1.5). null target = "no goal set".
export const targetSchema = z.object({
  targetWeight: z
    .number()
    .positive("Enter a positive weight.")
    .max(1000, "That doesn't look right.")
    .nullable(),
  unit: z.enum(["kg", "lb"]),
});

export type TargetInput = z.infer<typeof targetSchema>;
