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
    <div className="glass-panel w-full max-w-sm rounded-3xl px-6 py-5 shadow-2xl shadow-black/40 animate-card-in">
      <div className="flex items-center justify-between gap-3">
        <div>
          {entry.script_text && (
            <p className="text-2xl leading-tight text-[var(--mist)]/80 mb-1">{entry.script_text}</p>
          )}
          <p className="text-3xl font-semibold leading-tight text-[var(--mist)]">{entry.lisan_word}</p>
          <p className="text-sm text-[var(--muted)] mt-1">{`for "${entry.english_term}"`}</p>
        </div>

        <button
          type="button"
          onClick={onReplay}
          aria-label="Replay pronunciation"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--gilt)]/20 text-[var(--gilt)] transition-colors hover:bg-[var(--gilt)]/30 active:scale-95 border"
          style={{ borderColor: "rgba(212,165,58,0.4)" }}
        >
          <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      </div>

      {hasExample && (
        <div className="mt-4 border-t border-[var(--mist)]/15 pt-4">
          <p className="text-[var(--mist)]/90">{entry.example_sentence}</p>
          {entry.example_meaning && (
            <p className="mt-1 text-sm text-[var(--muted)]">{entry.example_meaning}</p>
          )}
        </div>
      )}
    </div>
  );
}
