'use client';

import Image from 'next/image';
import { useState } from 'react';

export function StoreLogo({
  name,
  logo,
  size = 36,
}: {
  name: string;
  logo?: string | null;
  size?: number;
}) {
  const [failed, setFailed] = useState<string>();
  const initials = name
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join('')
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-xl border bg-background font-semibold text-foreground"
      style={{ width: size, height: size, fontSize: size / 3 }}
    >
      {logo && logo !== failed ? (
        <Image
          src={logo}
          alt=""
          fill
          unoptimized
          sizes={`${size}px`}
          className="object-contain"
          onError={() => setFailed(logo)}
        />
      ) : (
        initials
      )}
    </span>
  );
}
