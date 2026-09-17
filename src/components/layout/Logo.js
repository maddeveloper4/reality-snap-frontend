// Realto brand logo.
// Mark: a circular mark with an arrow pointing up and right.

export function LogoMark({ size = 41, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 41 41" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M20.5 4C11.387 4 4 11.387 4 20.5C4 24.316 5.295 27.834 7.464 30.707L11.536 26.635C10.155 24.872 9.333 22.775 9.333 20.5C9.333 14.333 14.333 9.333 20.5 9.333C26.667 9.333 31.667 14.333 31.667 20.5C31.667 26.667 26.667 31.667 20.5 31.667C19.141 31.667 17.842 31.42 16.643 30.976L12.571 35.048C14.974 36.31 17.653 37 20.5 37C29.613 37 37 29.613 37 20.5C37 11.387 29.613 4 20.5 4Z" className="fill-[#002F1D] dark:fill-white" />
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
