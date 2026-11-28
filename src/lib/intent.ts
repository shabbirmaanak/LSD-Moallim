const WRAPPER_PHRASES = [
  "what do you call",
  "what is",
  "what's",
  "how do you say",
  "meaning of",
  "word for",
  "in lisan ud dawat",
  "in lisan al dawat",
  "in lisan-ud-dawat",
  "in lsd",
  "called",
];

const STOP_WORDS = new Set(["a", "an", "the", "in", "to", "for", "of"]);

export interface ExtractedIntent {
  cleanedTerm: string;
  candidateTokens: string[];
}

function stripPunctuation(input: string): string {
  return input.replace(/[?.!,'"]/g, "");
}

export function extractIntent(rawQuery: string): ExtractedIntent {
  let cleaned = stripPunctuation(rawQuery.trim().toLowerCase());

  for (const phrase of WRAPPER_PHRASES) {
    cleaned = cleaned.split(phrase).join(" ");
  }

  cleaned = cleaned.replace(/\s+/g, " ").trim();

  const candidateTokens = cleaned
    .split(" ")
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token));

  return { cleanedTerm: cleaned, candidateTokens };
}
