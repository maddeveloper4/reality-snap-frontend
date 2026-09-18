'use client';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function Logo({
  height = 36,
  className = '',
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Avoid hydration mismatch — render nothing until mounted
  if (!mounted) {
    return <span style={{ display: 'inline-block', height, width: 120 }} />;
  }

  const src = resolvedTheme === 'dark' ? '/logo-dark.png' : '/logo-light.png';

  return (
    <img
      src={src}
      alt="Realto"
      className={`inline-block ${className}`}
      style={{ height, width: 'auto' }}
    />
  );
}
