import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api.js';

export default function ProductImage({
  src,
  alt = '',
  className = '',
  iconClassName = 'h-8 w-8',
  loading = 'lazy',
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveAssetUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!resolved || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-paper-deep text-ink/30 ${className}`}
        role="img"
        aria-label={alt || 'Product image unavailable'}
      >
        <ImageOff className={iconClassName} strokeWidth={1.6} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
