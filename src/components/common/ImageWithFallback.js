import React, { useState } from 'react';
import { FiImage } from 'react-icons/fi';

export default function ImageWithFallback({ 
  src, 
  alt, 
  className,
  fallbackIcon: FallbackIcon = FiImage,
  fallbackIconSize = 24,
  fallbackClassName = "bg-slate-100 dark:bg-slate-800 text-slate-400 flex flex-col items-center justify-center",
  ...props 
}) {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  // If the src changes from outside, reset the error state
  React.useEffect(() => {
    setImgSrc(src);
    setHasError(false);
  }, [src]);

  const handleError = () => {
    setHasError(true);
    setImgSrc(null);
  };

  if (!imgSrc || hasError) {
    return (
      <div className={`${className} ${fallbackClassName}`} {...props}>
        <FallbackIcon size={fallbackIconSize} />
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt || "Image"}
      className={className}
      onError={handleError}
      {...props}
    />
  );
}
