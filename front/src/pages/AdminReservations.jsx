import React, { useEffect, useState } from 'react';

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8081/api/admin/reservations', { headers: { 'Accept': 'application/json' } })
      .then(r => r.json()).then(d => setReservations(Array.isArray(d) ? d : []))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const etatColors = { CONFIRMEE: 'bg-green-100 text-green-700', EN_ATTENTE: 'bg-yellow-100 text-yellow-700', ANNULEE: 'bg-red-100 text-red-700' };
  const etatLabels = { CONFIRMEE: 'Confirmée', EN_ATTENTE: 'En attente', ANNULEE: 'Annulée' };

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Réservations</h2>
        <span className="text-sm text-slate-400">{reservations.length} réservation(s)</span>
      </div>

      {reservations.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-gray-200">
          <span className="material-symbols-outlined text-5xl mb-3">event_busy</span>
          <p>Aucune réservation pour le moment.</p>
          <p className="text-xs mt-1">Les réservations effectuées par les clients apparaîtront ici.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-gray-100">
                <th className="px-6 py-3">Référence</th>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Voyage</th>
                <th className="px-6 py-3">Dates</th>
                <th className="px-6 py-3">Pers.</th>
                <th className="px-6 py-3">Montant</th>
                <th className="px-6 py-3">Paiement</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reservations.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3 text-sm font-mono text-slate-600">{r.reference}</td>
                  <td className="px-6 py-3">
                    <p className="text-sm font-medium text-slate-700">{r.nomClient}</p>
                    <p className="text-xs text-slate-400">{r.emailClient}</p>
                  </td>
                  <td className="px-6 py-3 text-sm text-slate-600 max-w-[180px] truncate">{r.sejourTitre || r.destination}</td>
                  <td className="px-6 py-3 text-xs text-slate-500">
                    <div>{r.dateDepart}</div>
                    <div className="text-slate-400">→ {r.dateRetour}</div>
                  </td>
                  <td className="px-6 py-3 text-sm text-slate-600">{r.nbParticipants}</td>
                  <td className="px-6 py-3 text-sm font-bold text-travel-blue">{r.montantTotal} MAD</td>
                  <td className="px-6 py-3 text-xs text-slate-400">
                    <div>{r.titulaireCarte}</div>
                    <div>•••• {r.carteDerniersChiffres}</div>
                  </td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${etatColors[r.etat] || 'bg-gray-100'}`}>
                      {etatLabels[r.etat] || r.etat}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-xs text-slate-400">{r.dateReservation?.substring(0, 10)}</td>
                  <td className="px-6 py-3">
                    <a href={`http://localhost:8081/api/reservations/${r.id}/planning`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-travel-blue hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors no-underline">
                      <span className="material-symbols-outlined text-sm">picture_as_pdf</span> PDF
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
