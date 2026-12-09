"use client";

import { Coins } from "lucide-react";
import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { ModerationNotice } from "@/components/moderation-notice";
import { Notice } from "@/components/notice";
import { findExampleScene } from "@/content/examples";
import { BLANK_SENTENCE, GENERIC_SCENE } from "@/content/scenes";
import { clampPoint, isSameFrame, type Frame } from "@/domain/camera";
import {
  motionMove,
  movePhrase,
  type CameraMotionId,
  type CameraMove,
} from "@/domain/camera-motion";
import type { Photo } from "@/domain/photo";
import {
  addClause,
  composePrompt,
  isSameSentence,
  type Scene,
  type Sentence,
} from "@/domain/scene";
import {
  DEFAULT_VIDEO_SETTINGS,
  RENDER_QUALITIES,
  VIDEO_FORMATS,
  isCropped,
  renderEstimate,
  shotCrop,
  toShot,
  type MotionSpeedId,
  type RenderQualityId,
  type VideoFormatId,
  type VideoLength,
} from "@/domain/video";
import { useCredits } from "@/features/credits/credits-provider";
import { generation } from "@/infra/generation";
import {
  formatAspectRatio,
  formatCreditCount,
  formatSeconds,
} from "@/lib/format";
import { findPhrase } from "@/lib/text";

import { CameraChip } from "./camera-chip";
import { CameraMotions } from "./camera-motions";
import { GenerateButton } from "./generate-button";
import { KeepStill } from "./keep-still";
import { MotionTimeline } from "./motion-timeline";
import { PhotoStage } from "./photo-stage";
import { RenderPills } from "./render-pills";
import { RenderSettings } from "./render-settings";
import { SceneAdditions } from "./scene-additions";
import { SectionHeading } from "./section-heading";
import { SentenceEditor, type SentenceEditorHandle } from "./sentence-editor";

type Refusal = {
  prompt: string;
  realPerson: string;
};

const SENTENCE_PARTS = ["before", "after"] as const;

function sceneFocus(scene: Scene, photo: Photo, format: VideoFormatId) {
  return clampPoint(
    toShot(scene.focus, shotCrop(photo, VIDEO_FORMATS[format])),
  );
}

type StudioProps = {
  photo: Photo;
};

export function Studio({ photo }: StudioProps) {
  const scene = findExampleScene(photo.url) ?? GENERIC_SCENE;
  const { balance } = useCredits();
  const editor = useRef<SentenceEditorHandle>(null);
  const sentenceLabelId = useId();

  const [format, setFormat] = useState<VideoFormatId>(
    DEFAULT_VIDEO_SETTINGS.format,
  );
  const [length, setLength] = useState<VideoLength>(
    DEFAULT_VIDEO_SETTINGS.length,
  );
  const [speed, setSpeed] = useState<MotionSpeedId>(
    DEFAULT_VIDEO_SETTINGS.speed,
  );
  const [quality, setQuality] = useState<RenderQualityId>(
    DEFAULT_VIDEO_SETTINGS.quality,
  );
  const [move, setMove] = useState<CameraMove>(() =>
    motionMove(scene.motion, sceneFocus(scene, photo, format)),
  );
  const [sentence, setSentence] = useState<Sentence>(scene.sentence);
  const [kept, setKept] = useState<readonly string[]>(scene.keepStill.kept);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<Refusal | null>(null);

  const videoFormat = VIDEO_FORMATS[format];
  const crop = shotCrop(photo, videoFormat);
  const pins = scene.labels.map((label, index) => ({
    phrase: label.phrase,
    number: index + 1,
    point: toShot(label.point, crop),
  }));
  const prompt = composePrompt(sentence, movePhrase(move));
  const estimate = renderEstimate(quality, length);
  const cropNote = isCropped(crop)
    ? `cropped from ${formatAspectRatio(photo.width, photo.height)}`
    : null;
  const canAfford = estimate.credits <= balance;
  const shownRefusal = refusal?.prompt === prompt ? refusal : null;

  function changeFormat(next: VideoFormatId): void {
    setFormat(next);
    if (move.motion) {
      setMove(motionMove(move.motion, sceneFocus(scene, photo, next)));
    }
  }

  function pickMotion(motion: CameraMotionId): void {
    setMove(motionMove(motion, sceneFocus(scene, photo, format)));
  }

  function aim(end: Frame): void {
    if (isSameFrame(end, move.end)) return;
    setMove({ motion: null, start: move.start, end });
  }

  function clear(): void {
    flushSync(() => setSentence(BLANK_SENTENCE));
    editor.current?.focus("start");
  }

  function addToSentence(clause: string): void {
    flushSync(() => setSentence(addClause(sentence, clause)));
    editor.current?.focus("end");
  }

  function editPrompt(realPerson: string): void {
    for (const part of SENTENCE_PARTS) {
      const range = findPhrase(sentence[part], realPerson);
      if (range) {
        editor.current?.select(part, range);
        return;
      }
    }
    editor.current?.focus("end");
  }

  // Checks the prompt before anything is charged.
  async function generate(): Promise<void> {
    if (!canAfford) return;
    const check = await generation.checkPrompt(prompt);
    setRefusal(check.allowed ? null : { prompt, realPerson: check.realPerson });
  }

  const handleShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    if (!event.repeat) void generate();
  });

  useEffect(() => {
    const controller = new AbortController();
    window.addEventListener("keydown", (event) => handleShortcut(event), {
      signal: controller.signal,
    });
    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-360 flex-col pb-28 lg:flex-row lg:items-stretch lg:gap-8 lg:px-10 lg:pt-10 lg:pb-10">
      <div className="contents lg:block lg:min-w-0 lg:flex-1">
        <PhotoStage
          photo={photo}
          format={videoFormat}
          move={move}
          pins={pins}
          activeLabel={activeLabel}
          onActiveLabelChange={setActiveLabel}
          onAim={aim}
          className="order-1 lg:order-none"
        />
        <CameraMotions
          value={move.motion}
          onChange={pickMotion}
          className="order-3 mt-5 lg:order-none lg:mt-6"
        />
        <MotionTimeline
          photo={photo}
          format={videoFormat}
          move={move}
          length={length}
          speed={speed}
          onSpeedChange={setSpeed}
          className="max-lg:hidden"
        />
      </div>

      <aside className="contents lg:flex lg:w-112 lg:flex-none lg:flex-col lg:rounded-3xl lg:bg-surface lg:px-7 lg:py-6.5 lg:shadow-md">
        <section className="order-2 px-5 pt-4.5 lg:order-none lg:p-0">
          <div className="flex items-center justify-between">
            <SectionHeading id={sentenceLabelId}>What happens</SectionHeading>
            <button
              type="button"
              onClick={clear}
              disabled={isSameSentence(sentence, BLANK_SENTENCE)}
              className="text-note text-ink-3 hover:text-ink disabled:opacity-40 max-lg:hidden"
            >
              Clear
            </button>
          </div>
          <SentenceEditor
            ref={editor}
            value={sentence}
            labels={pins}
            activeLabel={activeLabel}
            labelledBy={sentenceLabelId}
            camera={<CameraChip move={move} onPick={pickMotion} />}
            onChange={setSentence}
            onActiveLabelChange={setActiveLabel}
            className="mt-2.5 lg:mt-3.5"
          />
        </section>

        <SceneAdditions
          title={scene.isPrepared ? "Add from your photo" : "Ideas to try"}
          additions={scene.additions}
          prompt={prompt}
          onAdd={addToSentence}
          className="order-4 mt-4 px-5 lg:order-none lg:mt-4.5 lg:px-0"
        />
        <KeepStill
          kept={kept}
          candidates={[...scene.keepStill.kept, ...scene.keepStill.suggested]}
          onKeep={(item) => setKept([...kept, item])}
          onRelease={(item) => setKept(kept.filter((other) => other !== item))}
          className="mt-3.5 max-lg:hidden"
        />
        <div aria-hidden className="min-h-6 flex-1 max-lg:hidden" />

        <RenderSettings
          length={length}
          format={format}
          quality={quality}
          cropNote={cropNote}
          onLengthChange={setLength}
          onFormatChange={changeFormat}
          onQualityChange={setQuality}
          className="max-lg:hidden"
        />
        <RenderPills
          length={length}
          format={format}
          quality={quality}
          onLengthChange={setLength}
          onFormatChange={changeFormat}
          onQualityChange={setQuality}
          className="order-5 mt-4.5 px-5 lg:hidden"
        />

        {(!canAfford || shownRefusal) && (
          <div className="order-6 mt-4 px-5 lg:order-none lg:mt-3.5 lg:px-0">
            {!canAfford ? (
              <Notice icon={Coins} title="Not enough credits" variant="inline">
                A {formatSeconds(length)}{" "}
                {RENDER_QUALITIES[quality].label.toLowerCase()} costs{" "}
                {formatCreditCount(estimate.credits)}. You have{" "}
                {formatCreditCount(balance)}.
              </Notice>
            ) : (
              shownRefusal && (
                <ModerationNotice
                  variant="inline"
                  onEditPrompt={() => editPrompt(shownRefusal.realPerson)}
                />
              )
            )}
          </div>
        )}

        <div className="max-lg:fixed max-lg:inset-x-4 max-lg:bottom-4 max-lg:z-10 lg:mt-3.5">
          <GenerateButton
            quality={quality}
            estimate={estimate}
            disabled={!canAfford}
            onGenerate={() => void generate()}
          />
        </div>
      </aside>
    </main>
  );
}
