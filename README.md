# stills

A prompt window for turning a photo into a short video. You start from the photo, aim the camera on it, and describe in one sentence what should move.

Live: https://getstills.vercel.app

## What you can try

Open one of the example photos or drop in your own. Aim the camera, write the sentence and generate a draft. From the result you can extend it, try three variations, render the final, or use the last frame as a new photo. Without a photo, "No photo? Describe a scene" makes four stills from a description and opens the one you pick.

## Main decisions

1. The photo comes first. It gets most of the screen, and the text supports it.
2. You aim the camera on the photo itself. Dragging the end frame sets the move, the corners zoom, and the arrow keys nudge it. The seven presets are drawn as small diagrams, and the timeline under the photo shows the shot from the first frame to the last.
3. The photo hints at what can move. Numbered pins mark parts of the scene, with phrases you can add in one tap and a "Keep still" list for what should stay put. The four examples have these prepared by hand. Your own photo gets general suggestions instead, because nothing here analyzes the image.
4. The sentence and the photo are linked. Hover a word and its pin lights up. Move the frame and the camera phrase in the sentence changes with it; pick another move in the sentence and the frame follows.
5. Draft first, final later. A draft costs 6 credits and takes about 15 seconds; a final costs 24. The price and the wait are on the button before you press it. Takes run in a queue, so you can keep working on the next one.

## How generation works here

There is no model behind it. Generation goes through the `GenerationProvider` interface in `src/domain/generation.ts`, which `SimulatedProvider` implements for now. A real model would be connected in `src/infra/generation.ts`.

The video file is real, though. The browser renders it from your photo along the camera path, frame by frame: MP4 at 30 fps, 480p for a draft and 1080p for a final, ready to download. Only the camera moves; nothing in the scene itself animates.

Credits, refunds on cancel, extend, variations and the refusal of prompts that name real people work the way they would in the product, but the balance is made up. Everything lives in the browser tab, so a refresh starts from scratch.

## Browser support

Rendering uses WebCodecs, which recent versions of Chrome, Edge, Firefox and Safari support. Safari's Lockdown Mode turns it off; in that case the app says so before any credits are spent.

## Running locally

Requires Node 24.

    npm install
    npm run dev

## Project structure

- `src/domain`: product rules such as camera paths, takes and pricing, with no React.
- `src/infra`: the simulated provider, video encoding and photo loading.
- `src/features`: the screens and their components.

Built with Next.js (App Router), TypeScript, Tailwind CSS, lucide-react and mediabunny.

Photos from Unsplash via Lorem Picsum.
