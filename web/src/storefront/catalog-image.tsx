'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';

export function CatalogImage({
  src,
  alt = '',
  sizes,
  fallback,
}: {
  src?: string | null;
  alt?: string;
  sizes: string;
  fallback: ReactNode;
}) {
  const [failed, setFailed] = useState<string>();

  if (!src || src === failed) return fallback;

  return (
    <Image
      src={src}
      fill
      unoptimized
      alt={alt}
      sizes={sizes}
      onError={() => setFailed(src)}
      className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
    />
  );
}
