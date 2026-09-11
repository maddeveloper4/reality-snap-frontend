// Reality Snap brand logo.
// Mark: a house silhouette with a location pin cut out of it — "find your
// place." Drawn in a single colour with the pin punched through the roof
// (fill-rule: evenodd), so the cut-out shows the background through it and the
// whole mark adapts to any surface via `markClassName` (default brand green —
// reads on white, navy and the dark-green auth panels alike).

export function LogoMark({ size = 36, className = 'text-brand-500' }) {
  return (
    <img src="/logo.svg" alt="Logo" width={size} height={size} className={className} />
  );
}

export default function Logo({
  size = 48,
  showText = true,
  textClassName = 'text-ink-900 dark:text-white',
  accentClassName = 'text-brand-500',
  markClassName = 'text-brand-500',
  className = '',
}) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark size={size} className={markClassName} />
      {showText && (
        <span className={`font-bold text-2xl sm:text-[40px] whitespace-nowrap tracking-tight ${textClassName}`}>
          Reality <span className={accentClassName}>Snap</span>
        </span>
      )}
    </span>
  );
}
