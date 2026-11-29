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
  const isIdleLike = state === "idle" || isListening;

  const headRotation = isThinking ? "rotate(-6deg)" : isNotFound ? "rotate(5deg)" : "rotate(0deg)";
  const browPath = isNotFound ? "M70 92 Q80 84 92 92" : "M68 90 Q80 82 94 88";
  const browPathR = isNotFound ? "M108 92 Q120 84 130 92" : "M106 88 Q120 82 132 90";

  return (
    <div className="relative flex items-center justify-center" role="img" aria-label={STATE_LABEL[state]}>
      {isListening && (
        <span className="absolute h-56 w-56 rounded-full bg-[var(--gilt)]/30 animate-pulse-ring" />
      )}

      <svg
        viewBox="0 0 200 220"
        width={220}
        height={240}
        className={["relative z-10", state === "idle" ? "animate-breathe" : ""].join(" ")}
      >
        {/* Shoulders / robe */}
        <path d="M40 220 C40 170 70 150 100 150 C130 150 160 170 160 220 Z" fill="#f7faff" />
        <path d="M86 150 L100 168 L114 150" fill="none" stroke="#c9d6e8" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="42" cy="118" rx="10" ry="13" fill="#e7b488" />
        <ellipse cx="158" cy="118" rx="10" ry="13" fill="#e7b488" />
        <rect x="88" y="138" width="24" height="22" rx="8" fill="#e7b488" />

        <g style={{ transformOrigin: "100px 110px", transform: headRotation, transition: "transform .4s ease" }}>
          {/* Face */}
          <ellipse cx="100" cy="108" rx="55" ry="58" fill="#f0c49a" />
          <ellipse cx="68" cy="128" rx="9" ry="6" fill="#f0a888" opacity="0.6" />
          <ellipse cx="132" cy="128" rx="9" ry="6" fill="#f0a888" opacity="0.6" />
          <path d="M46 100 Q40 118 48 132 Q46 108 54 92 Z" fill="#2c2015" />
          <path d="M154 100 Q160 118 152 132 Q154 108 146 92 Z" fill="#2c2015" />

          {/* Turban */}
          <path
            d="M45 96 C45 55 70 30 100 30 C130 30 155 55 155 96 C155 100 150 100 150 95 C150 60 128 40 100 40 C72 40 50 60 50 95 C50 100 45 100 45 96 Z"
            fill="#ffffff"
          />
          <path d="M48 92 C48 58 71 36 100 36 C129 36 152 58 152 92 L152 100 L48 100 Z" fill="#fbfdff" />
          <rect x="47" y="90" width="106" height="12" rx="6" fill="var(--gilt)" />
          <rect x="47" y="90" width="106" height="4" rx="2" fill="#c89b3c" />

          {/* Brows */}
          <path d={browPath} fill="none" stroke="#2c2015" strokeWidth="4" strokeLinecap="round" />
          <path d={browPathR} fill="none" stroke="#2c2015" strokeWidth="4" strokeLinecap="round" />

          {/* Eyes */}
          {isThinking ? (
            <>
              <circle cx="80" cy="104" r="7" fill="#20160f" />
              <circle cx="120" cy="104" r="7" fill="#20160f" className="animate-look-around" />
            </>
          ) : (
            <>
              <g className={isListening ? "animate-blink-fast" : "animate-blink"} style={{ transformOrigin: "80px 104px" }}>
                <circle cx="80" cy="104" r="7" fill="#20160f" />
                <circle cx="82.5" cy="101.5" r="2" fill="#fff" />
              </g>
              <g className={isListening ? "animate-blink-fast" : "animate-blink"} style={{ transformOrigin: "120px 104px" }}>
                <circle cx="120" cy="104" r="7" fill="#20160f" />
                <circle cx="122.5" cy="101.5" r="2" fill="#fff" />
              </g>
            </>
          )}

          {/* Nose */}
          <path d="M98 112 Q94 122 100 124 Q106 122 102 112" fill="none" stroke="#d99f74" strokeWidth="2.5" strokeLinecap="round" />

          {/* Mouth */}
          {isSpeaking ? (
            <ellipse cx="100" cy="142" rx="14" ry="10" fill="#7a3b2e" className="animate-mouth-talk" />
          ) : isNotFound ? (
            <path d="M84 144 Q100 136 116 144" fill="none" stroke="#7a3b2e" strokeWidth="4" strokeLinecap="round" />
          ) : isThinking ? (
            <path d="M88 142 Q100 138 112 142" fill="none" stroke="#7a3b2e" strokeWidth="4" strokeLinecap="round" />
          ) : isIdleLike ? (
            <path d="M80 136 Q100 154 120 136" fill="none" stroke="#7a3b2e" strokeWidth="4" strokeLinecap="round" />
          ) : null}
        </g>

        {isThinking && (
          <g>
            <circle cx="150" cy="54" r="4" fill="var(--gilt)" className="animate-think-dots" />
            <circle cx="162" cy="42" r="5" fill="var(--gilt)" className="animate-think-dots [animation-delay:0.15s]" />
            <circle cx="176" cy="28" r="6" fill="var(--gilt)" className="animate-think-dots [animation-delay:0.3s]" />
          </g>
        )}
      </svg>
    </div>
  );
}
