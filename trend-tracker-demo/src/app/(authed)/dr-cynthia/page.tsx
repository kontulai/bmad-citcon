import { DR_CYNTHIA_AVATAR } from "@/content/drCynthia/dialogue";
import { DrCynthiaDialogue } from "@/components/DrCynthiaDialogue";

export default function DrCynthiaPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold tracking-tight">
        {DR_CYNTHIA_AVATAR} Doctor Cynthia&apos;s Office
      </h1>
      <DrCynthiaDialogue />
    </main>
  );
}
