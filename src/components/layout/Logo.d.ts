import React from 'react';

export interface LogoProps {
  height?: number;
  variant?: 1 | 2 | 3 | 4 | string | number;
  showTagline?: boolean;
  className?: string;
}

declare const Logo: React.FC<LogoProps>;
export default Logo;
