import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { fetchClientFavoris, toggleFavori } from '../api';

export default function FavoritesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favoris, setFavoris] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    fetchClientFavoris(user.id).then(d => setFavoris(Array.isArray(d) ? d : [])).catch(console.error).finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (sejourId) => {
    try { await toggleFavori(user.id, sejourId); setFavoris(prev => prev.filter(f => f.sejourId !== sejourId)); } catch (e) { console.error(e); }
  };

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Mes favoris</h2>
      {favoris.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <span className="material-symbols-outlined text-5xl mb-3">favorite</span>
          <p>Aucun favori pour le moment.</p>
          <button onClick={() => navigate('/sejours')} className="mt-3 text-emerald-600 hover:text-emerald-700 font-medium text-sm">Découvrir les voyages →</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favoris.map(f => (
            <div key={f.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="h-40 bg-gray-100 flex items-center justify-center">
                {f.imageUrl ? (
                  <img src={f.imageUrl.startsWith('http') ? f.imageUrl : `http://localhost:8081${f.imageUrl}`} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-5xl text-slate-300">image</span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-800">{f.titre}</h3>
                <p className="text-sm text-slate-500">{f.destination} — {f.nbJours} jours</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-bold text-emerald-600">{f.prixBase} MAD</span>
                  <button onClick={() => handleRemove(f.sejourId)} className="text-red-400 hover:text-red-500 transition-colors" title="Retirer des favoris">
                    <span className="material-symbols-outlined">heart_broken</span>
                  </button>
                </div>
                <button onClick={() => navigate(`/sejours/${f.sejourId}`)} className="mt-2 w-full py-1.5 text-sm text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors font-medium">
                  Voir le voyage
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
