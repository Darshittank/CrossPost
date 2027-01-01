export function CharacterRing({ count, limit }: { count: number; limit: number }) {
  const used = count / limit;
  const color = used >= 1 ? "#b4232a" : used >= 0.8 ? "#b86e00" : "#147a73";
  return (
    <div className="flex items-center gap-2" role="img" aria-label={`${limit - count} characters remaining`}>
      <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="15" fill="none" stroke="#ebe5d3" strokeWidth="4" />
        <circle cx="18" cy="18" r="15" fill="none" stroke={color} strokeWidth="4" pathLength="100" strokeDasharray={`${Math.min(used, 1) * 100} 100`} />
      </svg>
      <span className="tabular-nums">{limit - count}</span>
    </div>
  );
}
