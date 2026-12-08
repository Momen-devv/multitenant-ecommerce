'use client';

import { ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import type { components } from '@/lib/api/schema';
import { cn } from '@/lib/utils';

type ProductImage = components['schemas']['PublicProductImageResponseDto'];

// Adapted from the Epic Design Labs starter Product gallery.
export function ProductGallery({
  images,
  productName,
}: {
  images: ProductImage[];
  productName: string;
}) {
  const [selectedId, setSelectedId] = useState<string>();
  const gallery = images.flatMap(({ id, publicUrl, altText }) =>
    publicUrl ? [{ id, url: publicUrl, alt: altText }] : [],
  );
  const current = gallery.find(({ id }) => id === selectedId) ?? gallery[0];

  return (
    <div className="space-y-4">
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-muted">
        {current ? (
          <Image
            src={current.url}
            alt={current.alt ?? productName}
            fill
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
            <ImageIcon aria-hidden="true" className="size-10" />
            No product images
          </div>
        )}
      </div>
      {gallery.length > 1 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Product images"
        >
          {gallery.map(({ id, url }, index) => (
            <button
              key={id}
              type="button"
              aria-label={`View image ${index + 1}`}
              aria-pressed={current.id === id}
              onClick={() => setSelectedId(id)}
              className={cn(
                'relative size-16 overflow-hidden rounded-md border-2 bg-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                current.id === id
                  ? 'border-foreground'
                  : 'border-transparent hover:border-foreground/50',
              )}
            >
              <Image
                src={url}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
