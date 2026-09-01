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
  const [isLoaded, setIsLoaded] = useState(false);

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
    <div className={`relative overflow-hidden ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 bg-slate-200 dark:bg-slate-700/50 animate-pulse-subtle" aria-hidden="true" />
      )}
      <img
        src={imgSrc}
        alt={alt || "Image"}
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        ref={(img) => {
          if (img && img.complete) {
            setIsLoaded(true);
          }
        }}
        className={`w-full h-full object-cover transition-opacity duration-500 ease-out ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        {...props}
      />
    </div>
  );
}
