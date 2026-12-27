import React, { useState } from 'react';

const API = 'http://localhost:8081';

const ImageCarousel = ({ images = [] }) => {
  const [idx, setIdx] = useState(0);
  if (!images || images.length === 0) return null;

  const prev = () => setIdx(i => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setIdx(i => (i === images.length - 1 ? 0 : i + 1));

  const src = (images[idx].url || images[idx]).startsWith('http')
    ? (images[idx].url || images[idx])
    : `${API}${images[idx].url || images[idx]}`;

  return (
    <div className="mt-4 relative rounded-2xl overflow-hidden bg-gray-100 group">
      <img
        src={src}
        alt={images[idx].nom || ''}
        className="w-full h-72 sm:h-96 object-cover"
      />

      {/* Flèche gauche */}
      {images.length > 1 && (
        <button
          onClick={prev}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white shadow-lg flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
        >
          <span className="material-symbols-outlined text-slate-700">chevron_left</span>
        </button>
      )}

      {/* Flèche droite */}
      {images.length > 1 && (
        <button
          onClick={next}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white shadow-lg flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
        >
          <span className="material-symbols-outlined text-slate-700">chevron_right</span>
        </button>
      )}

      {/* Points indicateurs */}
      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-white w-5' : 'bg-white/50 hover:bg-white/80'}`}
            />
          ))}
        </div>
      )}

      {/* Compteur */}
      <div className="absolute top-3 right-3 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full">
        {idx + 1} / {images.length}
      </div>
    </div>
  );
};

export default ImageCarousel;
