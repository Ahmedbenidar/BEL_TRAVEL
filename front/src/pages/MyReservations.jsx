import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function MyReservations() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    fetch(`http://localhost:8081/api/reservations/utilisateur/${user.id}`, { headers: { 'Accept': 'application/json' } })
      .then(r => r.json()).then(d => setReservations(Array.isArray(d) ? d : []))
      .catch(console.error).finally(() => setLoading(false));
  }, [user]);

  const etatColors = { CONFIRMEE: 'bg-green-100 text-green-700', EN_ATTENTE: 'bg-yellow-100 text-yellow-700', ANNULEE: 'bg-red-100 text-red-700' };
  const etatLabels = { CONFIRMEE: 'Confirmée', EN_ATTENTE: 'En attente', ANNULEE: 'Annulée' };

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Mes réservations</h2>

      {reservations.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <span className="material-symbols-outlined text-5xl mb-3">event_busy</span>
          <p>Aucune réservation pour le moment.</p>
          <p className="text-sm mt-1">Réservez un voyage pour le voir apparaître ici.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map(r => (
            <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-mono text-sm text-travel-blue font-bold">{r.reference}</p>
                  <p className="text-xs text-slate-400">{r.dateReservation?.substring(0, 10)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${etatColors[r.etat] || ''}`}>
                  {etatLabels[r.etat] || r.etat}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-400">Voyage</span><p className="font-medium text-slate-700">{r.sejour?.titre || '—'}</p></div>
                <div><span className="text-slate-400">Destination</span><p className="font-medium text-slate-700">{r.sejour?.destination || '—'}</p></div>
                <div><span className="text-slate-400">Dates</span><p className="font-medium text-slate-700">{r.dateDepart} → {r.dateRetour}</p></div>
                <div><span className="text-slate-400">Participants</span><p className="font-medium text-slate-700">{r.nbParticipants}</p></div>
                <div><span className="text-slate-400">Montant payé</span><p className="font-bold text-emerald-600">{r.montantTotal}€</p></div>
                <div><span className="text-slate-400">Carte</span><p className="font-medium text-slate-700">•••• {r.carteDerniersChiffres}</p></div>
              </div>

              <div className="flex gap-3 mt-4 pt-4 border-t border-gray-100">
                <a href={`http://localhost:8081/api/reservations/${r.id}/planning`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2 bg-travel-blue text-white rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors no-underline">
                  <span className="material-symbols-outlined text-lg">picture_as_pdf</span> Planning PDF
                </a>
                <a href={`/sejours/${r.sejour?.id}`} className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors no-underline">
                  <span className="material-symbols-outlined text-lg">travel_explore</span> Voir le voyage
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
