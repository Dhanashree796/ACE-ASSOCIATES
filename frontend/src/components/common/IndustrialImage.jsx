import { useState } from 'react';
import { Factory } from 'lucide-react';

export function IndustrialImage({
  src,
  alt = '',
  className = '',
  loading = 'lazy',
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt || 'No image'}
        className={`flex flex-col items-center justify-center bg-charcoal-100 text-charcoal-500 ${className}`.trim()}
      >
        <Factory className="h-10 w-10 text-charcoal-400" aria-hidden="true" />
        <span className="mt-2 px-4 text-center text-xs font-medium text-charcoal-500">
          No image
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

export default IndustrialImage;
