"use client";

import Image from "next/image";
import { redirect } from "next/navigation";

import { usePhoto } from "@/features/photo/photo-provider";
import { routes } from "@/lib/routes";

export function StudioScreen() {
  const { photo } = usePhoto();
  if (!photo) redirect(routes.start);

  return (
    <main className="px-10 pt-10">
      <div className="relative h-123.75 w-220 overflow-hidden rounded-stage shadow-lg">
        <Image
          key={photo.url}
          src={photo.url}
          alt={photo.name}
          fill
          sizes="880px"
          className="object-cover"
        />
      </div>
    </main>
  );
}
