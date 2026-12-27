import React, { useState } from 'react';

const ItineraireList = ({ itineraires = [] }) => {
  const [open, setOpen] = useState(false);
  if (!itineraires || itineraires.length === 0) return null;

  return (
    <div className="mt-6 border border-gray-100 rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <span className="material-symbols-outlined text-travel-blue">route</span>
          Itinéraire
          <span className="text-xs font-normal text-slate-400">({itineraires.length} jours)</span>
        </h3>
        <span className={`material-symbols-outlined text-slate-500 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
          keyboard_arrow_down
        </span>
      </button>

      {open && (
        <ul className="space-y-3 p-4">
          {itineraires.map(it => (
            <li key={it.id} className="p-3 border border-gray-100 rounded-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-800">Jour {it.jour} — {it.titre}</p>
                  <p className="text-sm text-slate-500 mt-1">{it.description}</p>
                </div>
                {it.date && <div className="text-xs text-slate-400 whitespace-nowrap">{it.date}</div>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ItineraireList;
