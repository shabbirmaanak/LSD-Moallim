import { NextResponse } from "next/server";
import { lookupVocabulary } from "@/lib/vocabulary";
import { extractIntent } from "@/lib/intent";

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

  const { cleanedTerm, candidateTokens } = extractIntent(query);

  let entry = lookupVocabulary(cleanedTerm);
  if (!entry) {
    for (const token of candidateTokens) {
      entry = lookupVocabulary(token);
      if (entry) break;
    }
  }

  if (!entry) {
    return NextResponse.json({ matched: false, cleaned_query: cleanedTerm });
  }

  return NextResponse.json({ matched: true, entry });
}
