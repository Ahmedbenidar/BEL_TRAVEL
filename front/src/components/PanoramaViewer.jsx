import React, { useState } from 'react';

export default function PanoramaViewer({ src, title = 'Vue panoramique', onClose }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [zoom, setZoom] = useState(1);

  const panoramaSrc = src
    ? (src.startsWith('http') && !src.includes('localhost')
        ? `http://localhost:8081/api/sejours/panorama-proxy?url=${encodeURIComponent(src)}&scale=2`
        : src)
    : 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black">
      {/* Close button */}
      <button onClick={onClose} className="absolute top-4 right-4 z-10 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-colors">
        <span className="material-symbols-outlined text-2xl">close</span>
      </button>

      {/* Title */}
      <div className="absolute top-4 left-4 z-10 bg-black/40 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-sm font-medium">
        <span className="material-symbols-outlined text-base align-middle mr-1.5">panorama</span>
        {title}
      </div>

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 z-10 flex gap-2">
        <button onClick={() => setZoom(z => Math.max(0.5, z - 0.25))} className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white text-lg">−</button>
        <button onClick={() => setZoom(1)} className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white text-xs">{Math.round(zoom * 100)}%</button>
        <button onClick={() => setZoom(z => Math.min(3, z + 0.25))} className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white text-lg">+</button>
      </div>

      {/* Loading */}
      {loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-white/30 border-t-white rounded-full animate-spin" />
            <p className="text-white/70 text-sm">Chargement...</p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-center text-white z-10">
          <span className="material-symbols-outlined text-5xl mb-3 block">error_outline</span>
          <p className="text-lg">Impossible de charger l'image</p>
          <button onClick={onClose} className="mt-4 px-6 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm transition-colors">Fermer</button>
        </div>
      )}

      {/* Image viewer */}
      {!error && (
        <div className="w-full h-full overflow-auto flex items-center justify-center" style={{ cursor: zoom > 1 ? 'move' : 'default' }}>
          <img
            src={panoramaSrc}
            alt={title}
            onLoad={() => setLoading(false)}
            onError={() => { setLoading(false); setError(true); }}
            style={{
              transform: `scale(${zoom})`,
              transition: 'transform 0.2s ease',
              maxWidth: 'none',
              maxHeight: zoom > 1 ? 'none' : '100vh',
              objectFit: zoom > 1 ? 'none' : 'contain',
            }}
            className="select-none"
            draggable={false}
          />
        </div>
      )}
    </div>
  );
}
