import Image from "next/image";

import type { Frame } from "@/domain/camera";
import type { Photo } from "@/domain/photo";
import type { VideoFormat } from "@/domain/video";

import { percent } from "./percent";

type FrameThumbProps = {
  photo: Photo;
  format: VideoFormat;
  frame: Frame;
  label: string;
};

// The shot as the frame sees it: the whole shot, scaled and shifted so the
// frame fills the thumbnail.
export function FrameThumb({ photo, format, frame, label }: FrameThumbProps) {
  return (
    <div
      className="relative h-13 flex-none overflow-hidden rounded-mini bg-backdrop shadow-sm"
      style={{ aspectRatio: `${format.width} / ${format.height}` }}
    >
      <div
        className="absolute"
        style={{
          left: percent(-frame.x / frame.size),
          top: percent(-frame.y / frame.size),
          width: percent(1 / frame.size),
          height: percent(1 / frame.size),
        }}
      >
        <Image
          src={photo.url}
          alt=""
          fill
          sizes="368px"
          className="object-cover"
        />
      </div>
      <span className="absolute bottom-1 left-1.25 rounded-sm bg-ink/50 px-1.25 font-mono text-tiny text-white">
        {label}
      </span>
    </div>
  );
}
