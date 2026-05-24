// Dr Cynthia — scripted, branching dialogue authored as static data. No generative AI.
// Advance purely by selecting an offered option (each points at another node id).
// Content can start minimal and grow.

export const DR_CYNTHIA_AVATAR = "👩🏽‍⚕️";
export const ROOT_NODE_ID = "root";

export type DialogueOption = { label: string; next: string };
export type DialogueNode = {
  id: string;
  message: string;
  options: DialogueOption[]; // empty = end of a branch
};

export const drCynthiaDialogue: Record<string, DialogueNode> = {
  root: {
    id: "root",
    message: "What would you like to talk about?",
    options: [
      { label: "The scale jumped up today", next: "bad_day" },
      { label: "I've hit a plateau", next: "plateau" },
      { label: "I'm losing motivation", next: "motivation" },
      { label: "Just checking in", next: "checkin" },
    ],
  },
  bad_day: {
    id: "bad_day",
    message:
      "One day up is just noise — water, salt, timing. The blue trend line is the truth, and it doesn't move on a single reading. How are you feeling about it?",
    options: [
      { label: "Better, thanks", next: "encourage" },
      { label: "Still discouraged", next: "reassure" },
    ],
  },
  plateau: {
    id: "plateau",
    message:
      "Plateaus are normal. The trend can flatten for weeks and then drop. Are you still logging every day?",
    options: [
      { label: "Yes, every day", next: "encourage" },
      { label: "Not really", next: "gentle_nudge" },
    ],
  },
  motivation: {
    id: "motivation",
    message:
      "That's okay — motivation comes and goes. The daily weigh-in is a tiny ritual, not a verdict. What usually helps you keep going?",
    options: [
      { label: "Seeing the trend line", next: "encourage" },
      { label: "Support from others", next: "community" },
    ],
  },
  checkin: {
    id: "checkin",
    message: "Lovely to see you. Showing up is the whole game. Anything on your mind?",
    options: [
      { label: "Not today", next: "goodbye" },
      { label: "Actually, yes", next: "root" },
    ],
  },
  encourage: {
    id: "encourage",
    message: "That's the spirit. Keep trusting the trend, not the noise.",
    options: [
      { label: "Talk about something else", next: "root" },
      { label: "Goodbye", next: "goodbye" },
    ],
  },
  reassure: {
    id: "reassure",
    message:
      "Be kind to yourself — this is a long game, and you're still in it. Come back tomorrow and log again. That's all that matters.",
    options: [{ label: "Thank you", next: "goodbye" }],
  },
  gentle_nudge: {
    id: "gentle_nudge",
    message:
      "No judgment. Try logging once a day, even when the number isn't what you'd like — the trend only works with the data.",
    options: [{ label: "I'll try", next: "encourage" }],
  },
  community: {
    id: "community",
    message:
      "The directory is full of strangers cheering each other on. Leave a comment for someone today — it helps you as much as them.",
    options: [{ label: "Good idea", next: "goodbye" }],
  },
  goodbye: {
    id: "goodbye",
    message: "Take care of yourself. I'm here whenever you need me.",
    options: [],
  },
};
