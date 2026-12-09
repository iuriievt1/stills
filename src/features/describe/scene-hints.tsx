import { Plus } from "lucide-react";

import { SCENE_HINTS } from "@/content/scene-hints";
import { mentions } from "@/lib/text";

type SceneHintsProps = {
  prompt: string;
  onAdd: (hint: string) => void;
};

export function SceneHints({ prompt, onAdd }: SceneHintsProps) {
  const hints = SCENE_HINTS.filter((hint) => !mentions(prompt, hint));

  return (
    <ul aria-label="Add to the scene" className="flex flex-wrap gap-2">
      {hints.map((hint) => (
        <li key={hint}>
          <button
            type="button"
            onClick={() => onAdd(hint)}
            className="flex items-center gap-1.5 rounded-full border border-dashed border-line-2 py-1.5 pr-3 pl-2.25 text-note text-ink-2 hover:border-ink-3 hover:text-ink"
          >
            <Plus aria-hidden size={14} className="text-ink-3" />
            {hint}
          </button>
        </li>
      ))}
    </ul>
  );
}
