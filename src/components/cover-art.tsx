/**
 * Deterministic project cover art: no external image, no upload needed, and every
 * project gets a distinct composition from its slug. Ink on near-black only —
 * the accent appears solely as a thin bar when the project has an open role,
 * because brand.md reserves the accent for state and actions.
 */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function CoverArt({
  slug,
  hasOpenRole,
  className = "",
}: {
  slug: string;
  hasOpenRole?: boolean;
  className?: string;
}) {
  const h = hash(slug);
  const variant = h % 4;
  const arcX = 40 + (h % 120);
  const arcY = 30 + ((h >> 3) % 70);
  const barW = 40 + ((h >> 5) % 70);
  return (
    <svg viewBox="0 0 240 140" className={className} role="img" aria-hidden="true" preserveAspectRatio="none">
      <rect width="240" height="140" fill="#0c0c0c" />
      <g stroke="#232323" strokeWidth="1">
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 28} y1="0" x2={i * 28} y2="140" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 28} x2="240" y2={i * 28} />
        ))}
      </g>
      {variant === 0 && <circle cx={arcX + 90} cy={arcY - 40} r="86" fill="none" stroke="#3a3a3a" strokeWidth="1.5" />}
      {variant === 1 && <rect x={arcX} y={arcY} width="70" height="70" fill="none" stroke="#3a3a3a" strokeWidth="1.5" transform={`rotate(18 ${arcX + 35} ${arcY + 35})`} />}
      {variant === 2 && (
        <g stroke="#3a3a3a" strokeWidth="1.5">
          <path d={`M0 ${arcY + 60} L80 ${arcY + 10} L150 ${arcY + 70} L240 ${arcY + 20}`} fill="none" />
        </g>
      )}
      {variant === 3 && <circle cx={arcX + 60} cy={arcY + 30} r="34" fill="#171717" stroke="#3a3a3a" strokeWidth="1.5" />}
      <rect x="20" y="112" width={barW} height="5" fill={hasOpenRole ? "#ff4a1c" : "#3a3a3a"} />
      <text x="20" y="30" fill="#6f6a62" fontSize="8" fontFamily="ui-monospace, monospace" letterSpacing="2">
        {slug.slice(0, 12).toUpperCase()}
      </text>
    </svg>
  );
}
