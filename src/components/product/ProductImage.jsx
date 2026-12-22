import { useState } from 'react';

/** Product photo with a graceful fallback if the image fails to load. */
export default function ProductImage({ src, alt, className = '', imgClassName = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-graphite ${className}`}>
      {failed ? (
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,#2a2418,#121212)]">
          <span className="font-serif text-lg tracking-[0.3em] text-gold/70 uppercase">{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={loading}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      )}
    </div>
  );
}
