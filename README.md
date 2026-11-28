# Lisan al-Dawat Moallim

An interactive character web app: ask a word in English (by voice or text), and
the on-screen character speaks it back in Lisan al-Dawat using pre-recorded
native audio, with the word and its script displayed on screen.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- [Turso](https://turso.tech) (`@libsql/client`) for the vocabulary database
- Cloudflare R2 for serving pre-recorded `.mp3` pronunciation clips
- Browser Web Speech API for voice input, HTML5 `<audio>` for playback

## Getting Started

1. Copy `.env.example` to `.env.local` and fill in your Turso credentials:

   ```bash
   cp .env.example .env.local
   ```

2. Initialize the database schema and seed data (replace the R2 base URL first):

   ```bash
   turso db shell <your-db-name> < db/seed.sql
   ```

3. Install dependencies and run the dev server:

   ```bash
   npm install
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to try it.

## Project Structure

```text
src/
├── app/
│   ├── api/ask/route.ts      # Intent cleaner + parameterized Turso lookup
│   ├── globals.css           # Soft pastel theme & keyframe animations
│   ├── layout.tsx            # Mobile viewport & metadata
│   └── page.tsx              # Character stage, speech/text input & result card
├── components/
│   ├── CharacterAvatar.tsx   # 5-state expressive SVG character
│   └── WordResultCard.tsx    # Word display + audio replay + example sentence
└── lib/
    ├── intent.ts             # Pure function normalizing questions into target terms
    └── turso.ts               # @libsql/client singleton connection
db/
└── seed.sql                  # Schema + seed data for the vocabulary table
```
