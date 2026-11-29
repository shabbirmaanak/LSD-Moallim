// Public R2.dev base URL for the pronunciation clips bucket.
// Not a secret — R2.dev URLs are public by design — so it's safe to inline.
const AUDIO_BASE_URL = "https://pub-d8a744915cc54a529b35a1d8738b12d1.r2.dev";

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

interface VocabularyRecord {
  englishTerm: string;
  aliases: string[];
  lisanWord: string;
  scriptText?: string;
  transliteration?: string;
  exampleSentence?: string;
  exampleMeaning?: string;
  audioFile: string;
}

// TODO(Shabbir): this is a single guessed placeholder, not a confirmed upload.
// Tell me the real word -> filename pairs for the 5-6 clips you put in the
// R2 bucket (e.g. "water" -> "pani.mp3") and I'll replace this list with them.
const VOCABULARY: VocabularyRecord[] = [
  {
    englishTerm: "water",
    aliases: ["water", "pani"],
    lisanWord: "Pani",
    transliteration: "Pani",
    audioFile: "pani.mp3", // UNCONFIRMED guess — verify against the actual R2 filename
  },
];

const BY_TERM = new Map<string, VocabularyRecord>();
VOCABULARY.forEach((record, index) => {
  const keys = [record.englishTerm, ...record.aliases];
  for (const key of keys) {
    BY_TERM.set(key.toLowerCase(), record);
  }
  void index;
});

function toEntry(record: VocabularyRecord, id: number): VocabularyEntry {
  return {
    id,
    english_term: record.englishTerm,
    lisan_word: record.lisanWord,
    script_text: record.scriptText ?? "",
    transliteration: record.transliteration ?? "",
    example_sentence: record.exampleSentence ?? "",
    example_meaning: record.exampleMeaning ?? "",
    audio_url: `${AUDIO_BASE_URL}/${record.audioFile}`,
  };
}

export function lookupVocabulary(term: string): VocabularyEntry | null {
  const record = BY_TERM.get(term.toLowerCase());
  if (!record) return null;
  const id = VOCABULARY.indexOf(record);
  return toEntry(record, id);
}

export function sampleWords(): string[] {
  return VOCABULARY.map((record) => record.englishTerm);
}
