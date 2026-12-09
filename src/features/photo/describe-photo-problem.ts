import type { PhotoProblem } from "@/domain/photo";
import { formatMegabytes } from "@/lib/format";

export function describePhotoProblem(problem: PhotoProblem): string {
  switch (problem.kind) {
    case "format":
      return "That format isn't supported";
    case "size":
      return `That photo is ${formatMegabytes(problem.bytes)}`;
    case "unreadable":
      return "That photo couldn't be opened";
  }
}
