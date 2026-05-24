"use client";

import { useState } from "react";
import {
  drCynthiaDialogue,
  ROOT_NODE_ID,
  DR_CYNTHIA_AVATAR,
} from "@/content/drCynthia/dialogue";

type Turn = { speaker: "cynthia" | "me"; text: string };

export function DrCynthiaDialogue() {
  const [currentId, setCurrentId] = useState(ROOT_NODE_ID);
  const [transcript, setTranscript] = useState<Turn[]>([
    { speaker: "cynthia", text: drCynthiaDialogue[ROOT_NODE_ID].message },
  ]);

  const current = drCynthiaDialogue[currentId];

  function choose(label: string, next: string) {
    const nextNode = drCynthiaDialogue[next];
    setTranscript((t) => [
      ...t,
      { speaker: "me", text: label },
      { speaker: "cynthia", text: nextNode.message },
    ]);
    setCurrentId(next);
  }

  function restart() {
    setCurrentId(ROOT_NODE_ID);
    setTranscript([
      { speaker: "cynthia", text: drCynthiaDialogue[ROOT_NODE_ID].message },
    ]);
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <ul className="flex flex-col gap-2">
        {transcript.map((turn, i) => (
          <li
            key={i}
            className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
              turn.speaker === "me"
                ? "self-end bg-foreground text-background"
                : "self-start border border-zinc-200 dark:border-zinc-800"
            }`}
          >
            {turn.speaker === "cynthia" && (
              <span className="mr-1" aria-hidden>
                {DR_CYNTHIA_AVATAR}
              </span>
            )}
            {turn.text}
          </li>
        ))}
      </ul>

      {current.options.length > 0 ? (
        <div className="flex flex-col gap-2">
          {current.options.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => choose(opt.label, opt.next)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-left text-sm hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={restart}
          className="self-start rounded-full bg-foreground px-4 py-1 text-sm text-background"
        >
          Start over
        </button>
      )}
    </div>
  );
}
