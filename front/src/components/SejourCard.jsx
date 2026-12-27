import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../contexts/LanguageContext';
import CountdownTimer from './CountdownTimer';

function getImg(sejour) {
  if (sejour.images?.[0]?.url) return sejour.images[0].url.startsWith('http') ? sejour.images[0].url : `http://localhost:8081${sejour.images[0].url}`;
  const dest = encodeURIComponent(sejour.destination || 'travel');
  return `https://source.unsplash.com/600x400/?${dest},landmark,travel`;
}

const SejourCard = ({ sejour: rawSejour }) => {
  const navigate = useNavigate();
  const { t, tv } = useLang();
  const sejour = tv(rawSejour);
  const price = sejour.prixBase || 0;

  return (
    <div onClick={() => navigate(`/sejours/${sejour.id}`)} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-100">
      <div className="relative h-52 overflow-hidden bg-gray-100">
        <img src={getImg(sejour)} alt={sejour.titre} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
        <div className="w-full h-full items-center justify-center bg-gradient-to-br from-travel-light to-blue-100" style={{ display: 'none' }}>
          <span className="material-symbols-outlined text-6xl text-travel-blue/30">travel_explore</span>
        </div>
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="bg-travel-gold text-white text-[10px] font-bold px-2.5 py-1 rounded-full">{sejour.categorie || t('home.circuit')}</span>
          {sejour.saison === 'HAUTE' && <span className="bg-travel-red text-white text-[10px] font-bold px-2.5 py-1 rounded-full">TOP</span>}
        </div>
        <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-bold text-travel-blue">{price}€</div>
        <div className="absolute bottom-3 left-3">
          <CountdownTimer deadline={sejour.dateDebut ? new Date(new Date(sejour.dateDebut).getTime() - 2*86400000).toISOString() : new Date(Date.now() + 86400000).toISOString()} label="" />
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-1 text-sm text-slate-400 mb-2">
          <span className="material-symbols-outlined text-sm">location_on</span> {sejour.destination}
        </div>
        <h3 className="font-bold text-slate-800 group-hover:text-travel-blue transition-colors line-clamp-2 mb-2">{sejour.titre}</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-amber-400 text-sm">★★★★★</div>
          <span className="text-xs text-slate-400">{sejour.nbJours} {t('home.days')}</span>
        </div>
        <button className="mt-4 w-full py-2.5 bg-travel-blue text-white rounded-xl text-sm font-semibold hover:bg-blue-800 transition-colors flex items-center justify-center gap-1">
          {t('home.reserve')} <span className="material-symbols-outlined text-base">arrow_forward</span>
        </button>
      </div>
    </div>
  );
};

export default SejourCard;
