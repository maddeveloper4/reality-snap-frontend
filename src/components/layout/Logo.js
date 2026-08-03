// Reality Snap brand logo.
// Mark: a house silhouette with a location pin cut out of it — "find your
// place." Drawn in a single colour with the pin punched through the roof
// (fill-rule: evenodd), so the cut-out shows the background through it and the
// whole mark adapts to any surface via `markClassName` (default brand green —
// reads on white, navy and the dark-green auth panels alike).

export function LogoMark({ size = 36, className = 'text-brand-500' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M24 5.5 L42.5 21.5 V40.2 a1.8 1.8 0 0 1 -1.8 1.8 H7.3 a1.8 1.8 0 0 1 -1.8 -1.8 V21.5 Z M24 36 C20.5 30.5 18.5 28 18.5 25 A5.5 5.5 0 0 1 29.5 25 C29.5 28 27.5 30.5 24 36 Z M26 24.5 a2 2 0 1 0 -4 0 a2 2 0 1 0 4 0 Z"
      />
    </svg>
  );
}

export default function Logo({
  size = 36,
  showText = true,
  textClassName = 'text-ink-900 dark:text-white',
  accentClassName = 'text-brand-500',
  markClassName = 'text-brand-500',
  className = '',
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} className={markClassName} />
      {showText && (
        <span className={`font-bold text-xl tracking-tight ${textClassName}`}>
          Reality <span className={accentClassName}>Snap</span>
        </span>
      )}
    </span>
  );
}
