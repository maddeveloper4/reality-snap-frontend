// Realto brand logo.
// Mark: a circular mark with an arrow pointing up and right.

export function LogoMark({ size = 41, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="10 17 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M12 37L22 17L30 39L22 34L12 37Z" fill="#0E9B00"/>
    </svg>
  );
}

export default function Logo({
  size = 41,
  showText = true,
  textClassName = 'text-[#0E9B00] dark:text-[#0E9B00]',
  accentClassName = 'text-[#002F1D]',
  markClassName = '',
  className = '',
}) {
  return (
    <span className={`inline-flex items-center gap-[16px] ${className}`}>
      <LogoMark size={size} className={markClassName} />
      {showText && (
        <span className={`font-bold text-2xl sm:text-[34px] leading-none whitespace-nowrap tracking-tight ${textClassName}`}>
          Realto
        </span>
      )}
    </span>
  );
}
