# Lisan al-Dawat Moallim

An interactive character web app: ask a word in English (by voice or text), and
the on-screen character speaks it back in Lisan al-Dawat using pre-recorded
native audio, with the word and its script displayed on screen.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Cloudflare R2 for serving pre-recorded `.mp3` pronunciation clips
- Browser Web Speech API for voice input, HTML5 `<audio>` for playback
- Vocabulary is a small static list in `src/lib/vocabulary.ts` — no database.
  That's deliberate: with a handful of words there's nothing a hosted DB buys
  you yet. Move to a real database only once the list grows large enough that
  editing a TypeScript file becomes the bottleneck.

## Getting Started

1. Install dependencies and run the dev server:

   ```bash
   npm install
   npm run dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) to try it.

## Adding a word

Edit the `VOCABULARY` array in `src/lib/vocabulary.ts`. Each entry needs:

- `englishTerm` / `aliases` — what the user might type or say
- `lisanWord` — the Lisan al-Dawat word to display and speak
- `audioFile` — the filename of the clip in the R2 bucket (the base URL is
  already set in that file)

Currently only `water` → `pani.mp3` is seeded, and it's an **unconfirmed
guess** at the real filename — swap in the real word/filename pairs for the
clips already uploaded to R2.

## Project Structure

```text
src/
├── app/
│   ├── api/ask/route.ts      # Intent cleaner + vocabulary lookup
│   ├── globals.css           # Sapphire/gilt theme & keyframe animations
│   ├── layout.tsx            # Mobile viewport & metadata
│   └── page.tsx              # Character stage, speech/text input & result card
├── components/
│   ├── CharacterAvatar.tsx   # 5-state expressive SVG character
│   └── WordResultCard.tsx    # Word display + audio replay + example sentence
└── lib/
    ├── intent.ts             # Pure function normalizing questions into target terms
    └── vocabulary.ts         # Static word list + lookup
```
