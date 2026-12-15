// Server-side Arabic normalisation mirroring the SQL ar_normalize() function.
export function arNormalize(input: string): string {
  return (input ?? "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱةىؤئ]/g, (c) =>
      ({ "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي" } as Record<string, string>)[c] ?? c
    );
}

// Splits an Arabic/Latin query into search terms for trigram matching.
export function searchTerms(query: string): string[] {
  return arNormalize(query)
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1)
    .slice(0, 5);
}
