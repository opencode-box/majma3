const COVERS = [
  "/images/covers/c1.jpg",
  "/images/covers/c2.jpg",
  "/images/covers/c3.jpg",
  "/images/covers/c4.jpg",
  "/images/covers/c5.jpg",
  "/images/covers/c6.jpg",
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** A project's cover: its own upload when it has one, otherwise a stable stand-in. */
export function coverFor(slug: string, coverUrl?: string | null): string {
  if (coverUrl) return coverUrl;
  return COVERS[hash(slug) % COVERS.length];
}
