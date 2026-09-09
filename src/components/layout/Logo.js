// Reality Snap brand logo.
// Mark: a house silhouette with a location pin cut out of it — "find your
// place." Drawn in a single colour with the pin punched through the roof
// (fill-rule: evenodd), so the cut-out shows the background through it and the
// whole mark adapts to any surface via `markClassName` (default brand green —
// reads on white, navy and the dark-green auth panels alike).

export default function Logo({
  size = 36,
  showText = true,
  textClassName = 'text-ink-900 dark:text-white',
  accentClassName = 'text-brand-500',
  className = '',
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {showText && (
        <span className={`font-bold text-xl tracking-tight ${textClassName}`}>
          Relisty <span className={accentClassName}>Snap</span>
        </span>
      )}
    </span>
  );
}
