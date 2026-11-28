"use client";

import { useEffect, useRef, useState } from "react";
import CharacterAvatar, { type CharacterState } from "@/components/CharacterAvatar";
import WordResultCard, { type VocabularyEntry } from "@/components/WordResultCard";

const SAMPLE_CHIPS = ["Awareness", "Step", "Angel", "Pure", "Contentment", "Hundred"];

type AskResponse =
  | { matched: true; entry: VocabularyEntry }
  | { matched: false; cleaned_query: string };

interface SpeechRecognitionResultLike {
  results: { [index: number]: { [index: number]: { transcript: string } } };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function Home() {
  const [characterState, setCharacterState] = useState<CharacterState>("idle");
  const [query, setQuery] = useState("");
  const [entry, setEntry] = useState<VocabularyEntry | null>(null);
  const [notFoundQuery, setNotFoundQuery] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const notFoundTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (SpeechRecognitionCtor) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time feature detection after mount, avoids SSR/client hydration mismatch
      setSpeechSupported(true);
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;
    }

    return () => {
      if (notFoundTimeoutRef.current) clearTimeout(notFoundTimeoutRef.current);
    };
  }, []);

  function clearNotFoundTimeout() {
    if (notFoundTimeoutRef.current) {
      clearTimeout(notFoundTimeoutRef.current);
      notFoundTimeoutRef.current = null;
    }
  }

  async function handleAsk(rawQuery: string) {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    clearNotFoundTimeout();
    setEntry(null);
    setNotFoundQuery(null);
    setCharacterState("thinking");

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data: AskResponse = await response.json();

      if (data.matched) {
        setEntry(data.entry);
        playAudio(data.entry.audio_url);
      } else {
        setNotFoundQuery(data.cleaned_query);
        setCharacterState("not_found");
        notFoundTimeoutRef.current = setTimeout(() => setCharacterState("idle"), 2000);
      }
    } catch {
      setNotFoundQuery(trimmed);
      setCharacterState("not_found");
      notFoundTimeoutRef.current = setTimeout(() => setCharacterState("idle"), 2000);
    }
  }

  function playAudio(audioUrl: string) {
    const audio = new Audio(audioUrl);
    audioRef.current = audio;

    audio.onplay = () => setCharacterState("speaking");
    audio.onended = () => setCharacterState("idle");
    audio.onerror = () => {
      setCharacterState("speaking");
      setTimeout(() => setCharacterState("idle"), 1500);
    };

    audio.play().catch(() => {
      setCharacterState("speaking");
      setTimeout(() => setCharacterState("idle"), 1500);
    });
  }

  function handleReplay() {
    if (entry) playAudio(entry.audio_url);
  }

  function handleMicClick() {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    setCharacterState("listening");
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      handleAsk(transcript);
    };
    recognition.onerror = () => setCharacterState("idle");
    recognition.onend = () => {
      setCharacterState((current) => (current === "listening" ? "idle" : current));
    };
    recognition.start();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    handleAsk(query);
  }

  function handleChipClick(word: string) {
    setQuery(word);
    handleAsk(word);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-between gap-6 px-4 py-10 sm:py-14">
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-lg font-semibold text-[var(--foreground)]">Lisan al-Dawat Moallim</h1>
        <p className="text-sm text-[var(--muted)]">Ask a word, hear it spoken back</p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <CharacterAvatar state={characterState} />

        {entry && <WordResultCard entry={entry} onReplay={handleReplay} />}

        {characterState === "not_found" && notFoundQuery && (
          <p className="max-w-xs text-center text-sm text-[var(--muted)]">
            {`I don't know "${notFoundQuery}" yet.`}
          </p>
        )}
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <div className="flex flex-wrap justify-center gap-2">
          {SAMPLE_CHIPS.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => handleChipClick(word)}
              className="rounded-full bg-[var(--card)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] shadow-sm transition hover:bg-[var(--accent)]/10 active:scale-95"
            >
              {word}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What is water called?"
            className="flex-1 rounded-full bg-[var(--card)] px-4 py-3 text-sm text-[var(--foreground)] shadow-sm outline-none placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--accent)]/40"
          />

          <button
            type="button"
            onClick={handleMicClick}
            disabled={!speechSupported}
            title={speechSupported ? "Tap to speak" : "Voice input not supported in this browser"}
            aria-label="Tap to speak"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-sm transition active:scale-95 disabled:cursor-not-allowed disabled:bg-[var(--muted)]/40"
          >
            <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Z" />
              <path d="M19 11a7 7 0 0 1-14 0" strokeLinecap="round" />
              <path d="M12 18v3" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="submit"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--foreground)] text-white shadow-sm transition active:scale-95"
            aria-label="Ask"
          >
            <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14" strokeLinecap="round" />
              <path d="M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>
    </main>
  );
}
