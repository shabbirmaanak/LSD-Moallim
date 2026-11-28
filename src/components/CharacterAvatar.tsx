export type CharacterState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "not_found";

interface CharacterAvatarProps {
  state: CharacterState;
}

const STATE_LABEL: Record<CharacterState, string> = {
  idle: "Idle",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
  not_found: "Word not found yet",
};

export default function CharacterAvatar({ state }: CharacterAvatarProps) {
  const isListening = state === "listening";
  const isThinking = state === "thinking";
  const isSpeaking = state === "speaking";
  const isNotFound = state === "not_found";

  return (
    <div className="relative flex flex-col items-center justify-center" role="img" aria-label={STATE_LABEL[state]}>
      {isListening && (
        <span className="absolute h-44 w-44 rounded-full bg-[var(--accent)]/30 animate-pulse-ring" />
      )}
      {isListening && (
        <span className="absolute h-44 w-44 rounded-full bg-[var(--accent)]/20 animate-pulse-ring [animation-delay:0.6s]" />
      )}

      <svg
        viewBox="0 0 200 200"
        width={176}
        height={176}
        className={[
          "relative z-10 drop-shadow-sm transition-transform duration-500",
          state === "idle" ? "animate-breathe" : "",
          isNotFound ? "-rotate-6" : "",
        ].join(" ")}
      >
        <circle cx="100" cy="100" r="88" fill="var(--character-face)" />

        <circle cx="100" cy="100" r="88" fill="none" stroke="var(--character-outline)" strokeWidth="2" opacity="0.4" />

        {/* Eyes */}
        {isThinking ? (
          <>
            <circle cx="72" cy="92" r="5" fill="var(--character-feature)" />
            <circle cx="128" cy="92" r="5" fill="var(--character-feature)" className="animate-look-around" />
          </>
        ) : (
          <>
            <ellipse cx="72" cy="90" rx="7" ry={isListening ? 9 : 7} fill="var(--character-feature)" className={state === "idle" ? "animate-blink" : ""} />
            <ellipse cx="128" cy="90" rx="7" ry={isListening ? 9 : 7} fill="var(--character-feature)" className={state === "idle" ? "animate-blink" : ""} />
          </>
        )}

        {/* Eyebrows for not_found (puzzled) */}
        {isNotFound && (
          <>
            <path d="M 60 72 Q 72 64 84 72" stroke="var(--character-feature)" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M 116 78 Q 128 72 140 78" stroke="var(--character-feature)" strokeWidth="4" fill="none" strokeLinecap="round" />
          </>
        )}

        {/* Mouth */}
        {isSpeaking ? (
          <ellipse cx="100" cy="134" rx="16" ry="10" fill="var(--character-feature)" className="animate-mouth-talk" />
        ) : isNotFound ? (
          <path d="M 82 136 Q 100 128 118 138" stroke="var(--character-feature)" strokeWidth="5" fill="none" strokeLinecap="round" />
        ) : isThinking ? (
          <circle cx="100" cy="134" r="5" fill="var(--character-feature)" />
        ) : (
          <path d="M 80 130 Q 100 148 120 130" stroke="var(--character-feature)" strokeWidth="5" fill="none" strokeLinecap="round" />
        )}

        {/* Thinking dots */}
        {isThinking && (
          <g className="animate-think-dots">
            <circle cx="150" cy="56" r="4" fill="var(--character-feature)" />
            <circle cx="162" cy="46" r="5" fill="var(--character-feature)" />
            <circle cx="176" cy="34" r="6" fill="var(--character-feature)" />
          </g>
        )}
      </svg>
    </div>
  );
}
