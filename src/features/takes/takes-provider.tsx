"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { nextTakeNumber, isUnfinished, type Take } from "@/domain/take";
import { renderEstimate } from "@/domain/video";
import { useCredits } from "@/features/credits/credits-provider";
import { generation } from "@/infra/generation";
import { holdPhoto, releasePhoto } from "@/infra/photo-loader";
import { formatCount, formatCreditCount, formatPercent } from "@/lib/format";

type TakeDraft = Pick<Take, "request" | "sentence" | "labels">;

type TakesContextValue = {
  takes: readonly Take[];
  // Charges the take and queues it; false when the credits fall short.
  enqueue: (draft: TakeDraft) => boolean;
  // Stops a take that hasn't finished and gives its credits back.
  cancel: (id: number) => void;
  // Clears a take that didn't come through.
  dismiss: (id: number) => void;
};

// Progress is announced every quarter, so a screen reader isn't flooded.
const ANNOUNCED_STEP = 0.25;

const TakesContext = createContext<TakesContextValue | null>(null);

// The queue lives above the pages, so takes keep developing while the user
// is elsewhere. It is kept in memory: a reload starts a new session.
export function TakesProvider({ children }: { children: ReactNode }) {
  const { spend, refund } = useCredits();
  const [takes, setTakes] = useState<readonly Take[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const ledger = useRef<readonly Take[]>([]);
  const running = useRef<{ id: number; controller: AbortController } | null>(
    null,
  );
  const lastId = useRef(0);

  useEffect(() => {
    const runs = running;
    return () => runs.current?.controller.abort();
  }, []);

  function commit(next: readonly Take[]): void {
    ledger.current = next;
    setTakes(next);
  }

  function patch(id: number, change: Partial<Take>): void {
    commit(
      ledger.current.map((take) =>
        take.id === id ? { ...take, ...change } : take,
      ),
    );
  }

  function remove(take: Take): void {
    commit(ledger.current.filter(({ id }) => id !== take.id));
    releasePhoto(take.request.photo);
  }

  async function develop(take: Take): Promise<void> {
    const controller = new AbortController();
    running.current = { id: take.id, controller };
    patch(take.id, { status: "developing" });
    setAnnouncement(`Take ${formatCount(take.number)} started.`);
    let announced = 0;

    try {
      await generation.renderVideo(
        take.request,
        controller.signal,
        (progress) => {
          patch(take.id, { progress });
          const step = Math.floor(progress / ANNOUNCED_STEP) * ANNOUNCED_STEP;
          if (step > announced && progress < 1) {
            announced = step;
            setAnnouncement(
              `Take ${formatCount(take.number)}: ${formatPercent(step)}.`,
            );
          }
        },
      );
      patch(take.id, { status: "done", progress: 1 });
      setAnnouncement(`Take ${formatCount(take.number)} is done.`);
    } catch {
      if (!controller.signal.aborted) {
        refund(take.credits);
        patch(take.id, { status: "failed" });
        setAnnouncement(
          `Take ${formatCount(take.number)} didn't come through. ${formatCreditCount(take.credits)} returned.`,
        );
      }
    } finally {
      running.current = null;
      startNext();
    }
  }

  function startNext(): void {
    if (running.current) return;
    const next = ledger.current.find(({ status }) => status === "queued");
    if (next) void develop(next);
  }

  function enqueue(draft: TakeDraft): boolean {
    const { credits, seconds } = renderEstimate(
      draft.request.quality,
      draft.request.length,
    );
    if (!spend(credits)) return false;
    lastId.current += 1;
    const take: Take = {
      ...draft,
      id: lastId.current,
      number: nextTakeNumber(ledger.current, draft.request.photo),
      credits,
      seconds,
      status: "queued",
      progress: 0,
    };
    holdPhoto(take.request.photo);
    commit([...ledger.current, take]);
    setAnnouncement(`Take ${formatCount(take.number)} queued.`);
    startNext();
    return true;
  }

  function cancel(id: number): void {
    const take = ledger.current.find((other) => other.id === id);
    if (!take || !isUnfinished(take)) return;
    if (running.current?.id === id) running.current.controller.abort();
    remove(take);
    refund(take.credits);
    setAnnouncement(
      `Take ${formatCount(take.number)} cancelled. ${formatCreditCount(take.credits)} returned.`,
    );
  }

  function dismiss(id: number): void {
    const take = ledger.current.find((other) => other.id === id);
    if (take?.status === "failed") remove(take);
  }

  return (
    <TakesContext value={{ takes, enqueue, cancel, dismiss }}>
      {children}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </TakesContext>
  );
}

export function useTakes(): TakesContextValue {
  const context = use(TakesContext);
  if (!context) throw new Error("useTakes must be used within TakesProvider");
  return context;
}
