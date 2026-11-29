"use client";

import { useEffect, useRef, useState } from "react";
import CharacterAvatar, { type CharacterState } from "@/components/CharacterAvatar";
import WordResultCard, { type VocabularyEntry } from "@/components/WordResultCard";
import { sampleWords } from "@/lib/vocabulary";

const SAMPLE_CHIPS = sampleWords();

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
  const requestIdRef = useRef(0);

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

    const requestId = ++requestIdRef.current;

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

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data: AskResponse = await response.json();
      if (requestId !== requestIdRef.current) return;

      if (data.matched) {
        setEntry(data.entry);
        playAudio(data.entry.audio_url);
      } else {
        setNotFoundQuery(data.cleaned_query || trimmed);
        setCharacterState("not_found");
        notFoundTimeoutRef.current = setTimeout(() => setCharacterState("idle"), 2000);
      }
    } catch {
      if (requestId !== requestIdRef.current) return;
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

  const statusMessage =
    characterState === "not_found" && notFoundQuery
      ? `I don't know "${notFoundQuery}" yet.`
      : characterState === "thinking"
        ? "Looking it up..."
        : characterState === "listening"
          ? "Listening..."
          : "Ask me a word, in English or Lisan al-Dawat.";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-between gap-6 overflow-hidden px-4 py-10 sm:py-14 max-w-md mx-auto">
      <div
        className="pointer-events-none absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full animate-glow"
        style={{ background: "rgba(212,165,58,0.2)", filter: "blur(60px)" }}
      />

      <div className="relative z-10 flex flex-col items-center gap-1 text-center">
        <h1 className="text-lg font-medium tracking-wide text-[var(--mist)]/80">Lisan al-Dawat Moallim</h1>
        <p className="text-[11px] text-[var(--muted)]">Ask a word, hear it spoken back</p>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6">
        <CharacterAvatar state={characterState} />

        <p className="min-h-[1.5rem] px-6 text-center text-[var(--muted)]">{entry ? "" : statusMessage}</p>

        {entry && <WordResultCard entry={entry} onReplay={handleReplay} />}
      </div>

      <div className="relative z-10 flex w-full max-w-sm flex-col gap-4">
        <div className="flex flex-wrap justify-center gap-2">
          {SAMPLE_CHIPS.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => handleChipClick(word)}
              className="glass-panel rounded-full px-3 py-1.5 text-sm text-[var(--mist)]/80 transition-colors hover:bg-[var(--gilt)]/15 active:scale-95"
            >
              {word.charAt(0).toUpperCase() + word.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a word or question..."
            className="glass-panel flex-1 rounded-full px-4 py-3 text-[var(--mist)] outline-none placeholder:text-[var(--mist)]/40"
          />

          <button
            type="button"
            onClick={handleMicClick}
            disabled={!speechSupported}
            title={speechSupported ? "Tap to speak" : "Voice input not supported in this browser"}
            aria-label="Tap to speak"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--gilt)] text-[var(--sapphire-deep)] transition-colors active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor">
              <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z" />
            </svg>
          </button>
        </form>
      </div>
    </main>
  );
}
