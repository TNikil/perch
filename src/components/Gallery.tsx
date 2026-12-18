'use client';
import { useState } from 'react';
import PropertyImage from './PropertyImage';

export default function Gallery({ images, category, title }: { images: string[]; category: string; title: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="aspect-[16/10] overflow-hidden bg-mist">
        <PropertyImage url={images[i]} category={category} alt={title} />
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {images.map((u, n) => (
            <button key={u} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`} aria-current={n === i}
              className={`h-16 w-24 shrink-0 overflow-hidden border-2 ${n === i ? 'border-sapphire' : 'border-transparent'}`}>
              <PropertyImage url={u} category={category} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
