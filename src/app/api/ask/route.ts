import { NextResponse } from "next/server";
import { getTursoClient } from "@/lib/turso";
import { extractIntent } from "@/lib/intent";

interface VocabularyRow {
  id: number;
  english_term: string;
  lisan_word: string;
  script_text: string | null;
  transliteration: string | null;
  example_sentence: string | null;
  example_meaning: string | null;
  audio_url: string;
}

const LOOKUP_SQL = `
  SELECT id, english_term, lisan_word, script_text, transliteration,
         example_sentence, example_meaning, audio_url
  FROM vocabulary
  WHERE LOWER(TRIM(english_term)) = ?
     OR ',' || REPLACE(LOWER(COALESCE(aliases, '')), ', ', ',') || ',' LIKE '%,' || ? || ',%'
  LIMIT 1;
`;

async function lookupTerm(term: string): Promise<VocabularyRow | null> {
  if (!term) return null;
  const client = getTursoClient();
  const result = await client.execute({
    sql: LOOKUP_SQL,
    args: [term, term],
  });
  if (result.rows.length === 0) return null;
  return result.rows[0] as unknown as VocabularyRow;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const query = (body as { query?: unknown })?.query;
  if (typeof query !== "string" || query.trim().length === 0) {
    return NextResponse.json(
      { error: "Request body must include a non-empty string 'query'." },
      { status: 400 }
    );
  }

  if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
    return NextResponse.json(
      {
        error:
          "Server is missing TURSO_DATABASE_URL / TURSO_AUTH_TOKEN environment variables.",
      },
      { status: 500 }
    );
  }

  const { cleanedTerm, candidateTokens } = extractIntent(query);

  try {
    let row = await lookupTerm(cleanedTerm);

    if (!row) {
      for (const token of candidateTokens) {
        row = await lookupTerm(token);
        if (row) break;
      }
    }

    if (!row) {
      return NextResponse.json({ matched: false, cleaned_query: cleanedTerm });
    }

    return NextResponse.json({
      matched: true,
      entry: {
        id: row.id,
        english_term: row.english_term,
        lisan_word: row.lisan_word,
        script_text: row.script_text ?? "",
        transliteration: row.transliteration ?? "",
        example_sentence: row.example_sentence ?? "",
        example_meaning: row.example_meaning ?? "",
        audio_url: row.audio_url,
      },
    });
  } catch (error) {
    console.error("Turso lookup failed:", error);
    return NextResponse.json(
      { error: "Failed to query the vocabulary database." },
      { status: 500 }
    );
  }
}
