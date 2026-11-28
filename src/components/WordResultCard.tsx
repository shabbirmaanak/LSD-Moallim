export interface VocabularyEntry {
  id: number;
  english_term: string;
  lisan_word: string;
  script_text: string;
  transliteration: string;
  example_sentence: string;
  example_meaning: string;
  audio_url: string;
}

interface WordResultCardProps {
  entry: VocabularyEntry;
  onReplay: () => void;
}

export default function WordResultCard({ entry, onReplay }: WordResultCardProps) {
  const hasExample = entry.example_sentence.trim().length > 0;

  return (
    <div className="w-full max-w-sm rounded-3xl bg-[var(--card)] px-6 py-5 shadow-lg shadow-black/5 animate-card-in">
      <p className="text-center text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
        {entry.english_term}
      </p>

      <div className="mt-2 flex items-center justify-center gap-3">
        <div className="text-center">
          {entry.script_text && (
            <p className="text-2xl leading-tight text-[var(--muted)]">{entry.script_text}</p>
          )}
          <p className="text-4xl font-semibold leading-tight text-[var(--foreground)]">
            {entry.lisan_word}
          </p>
        </div>

        <button
          type="button"
          onClick={onReplay}
          aria-label="Replay pronunciation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)] transition hover:bg-[var(--accent)]/25 active:scale-95"
        >
          <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 5 6 9H3v6h3l5 4V5Z" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
            <path d="M18 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {hasExample && (
        <div className="mt-4 rounded-2xl bg-[var(--background)] px-4 py-3">
          <p className="text-sm text-[var(--foreground)]">{entry.example_sentence}</p>
          {entry.example_meaning && (
            <p className="mt-1 text-xs text-[var(--muted)]">{entry.example_meaning}</p>
          )}
        </div>
      )}
    </div>
  );
}
