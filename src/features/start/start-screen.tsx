import { PhotoPicker } from "./photo-picker";

export function StartScreen() {
  return (
    <main className="mx-auto mt-13 w-full max-w-190 text-center">
      <p className="text-eyebrow font-medium text-ink-3 uppercase">
        Photo to video
      </p>
      <h1 className="mt-3.5 font-serif text-display">
        Bring a still to <em>life</em>.
      </h1>
      <p className="mt-4.5 text-lede text-ink-2">
        Drop a photo, say what should move, aim the camera.
      </p>
      <PhotoPicker />
    </main>
  );
}
