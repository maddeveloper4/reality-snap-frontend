// Reality Snap brand logo.
// Mark: a house silhouette with a location pin cut out of it — "find your
// place." Drawn in a single colour with the pin punched through the roof
// (fill-rule: evenodd), so the cut-out shows the background through it and the
// whole mark adapts to any surface via `markClassName` (default brand green —
// reads on white, navy and the dark-green auth panels alike).

export function LogoMark({ size = 41, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 41" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M15.0967 40.4871V39.0509V37.6147H17.9544V40.4871H15.0967Z" fill="#002F1D"/>
      <path d="M11.0142 40.4871V39.0509V37.6147H13.8719V40.4871H11.0142Z" fill="#002F1D"/>
      <path d="M15.0967 36.5206V35.0844V33.6482H17.9544V36.5206H15.0967Z" fill="#002F1D"/>
      <path d="M11.0142 36.5206V35.0844V33.6482H13.8719V36.5206H11.0142Z" fill="#002F1D"/>
      <path d="M7.97825 8.34365C11.1408 6.12369 15.1185 3.33883 16.8196 2.1543C18.522 0.969778 19.9318 0 19.9549 0C19.9767 0 21.6342 1.14896 23.636 2.5537C25.6378 3.95845 29.2658 6.50121 31.6989 8.20413C34.1307 9.90842 36.9939 11.8972 40 13.9517L39.932 40.5556L29.4536 40.639L21.5117 32.3487L22.9651 32.2544C23.7639 32.2024 24.9995 32.0328 25.7113 31.8768C26.506 31.7018 27.4749 31.3598 28.2288 30.9891C28.9024 30.6568 29.8183 30.0891 30.2632 29.7253C30.7096 29.3628 31.3682 28.6967 31.7289 28.2453C32.0895 27.7939 32.5944 27.0238 32.8488 26.5355C33.1047 26.0472 33.4503 25.154 33.6191 24.5522C33.8531 23.7178 33.9252 23.101 33.9252 21.9534C33.9252 20.617 33.8749 20.3038 33.4843 19.1494C33.2421 18.434 32.7767 17.4191 32.4515 16.8925C32.1262 16.3659 31.4717 15.5589 30.9967 15.1006C30.5218 14.6411 29.7352 14.0078 29.2494 13.6932C28.7622 13.3772 27.9049 12.9436 27.3443 12.7275C26.7822 12.5114 25.8637 12.2296 25.303 12.101C24.5219 11.9232 23.3883 11.8521 16.6617 11.7386L13.0555 14.4359C11.0714 15.92 8.66002 17.7268 5.94244 19.7649L14.1605 19.8333C21.5566 19.8948 22.4385 19.9249 22.9896 20.141C23.3257 20.2723 23.8401 20.55 24.1313 20.7565C24.4212 20.9631 24.8349 21.4404 25.0485 21.8166C25.3602 22.3664 25.4364 22.6674 25.4377 23.3554C25.4391 23.9955 25.3534 24.3826 25.0989 24.8942C24.892 25.3113 24.5328 25.7408 24.1803 25.9953C23.8619 26.225 23.2958 26.5027 22.9216 26.6121C22.3813 26.7708 21.2491 26.8118 12.6473 26.8091L11.9219 27.5956C11.5219 28.0278 8.70493 31.1054 5.66211 34.4346C2.61793 37.7639 0.0963033 40.4872 0.0595608 40.4872C0.0214575 40.4872 -0.00575914 34.5017 0.00104503 13.8833L1.11557 13.131C1.7293 12.7179 4.81703 10.5636 7.97825 8.34365Z" fill="url(#paint0_linear_2867_25332)"/>
      <defs>
        <linearGradient id="paint0_linear_2867_25332" x1="-7.03288e-07" y1="24.1412" x2="49.5204" y2="24.7602" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0F7715"/>
          <stop offset="1" stop-color="#0E9B00"/>
        </linearGradient>
      </defs>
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
          Reality<span className={accentClassName}>Snap</span>
        </span>
      )}
    </span>
  );
}
