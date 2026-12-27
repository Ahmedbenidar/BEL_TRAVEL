import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchClientDevis } from '../api';

const etatLabels = { NEW: 'En attente', IN_PROGRESS: 'En cours', CONFIRMED: 'Confirmé', CANCELLED: 'Annulé' };
const etatColors = { NEW: 'bg-yellow-100 text-yellow-700', IN_PROGRESS: 'bg-blue-100 text-blue-700', CONFIRMED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' };

export default function MyDevisPage() {
  const { user } = useAuth();
  const [devis, setDevis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    fetchClientDevis(user.id).then(d => setDevis(Array.isArray(d) ? d : [])).catch(console.error).finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Mes devis</h2>

      {devis.length === 0 ? (
        <div className="text-center py-12 text-slate-400">Aucun devis pour le moment.</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full">
            <thead><tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-gray-100">
              <th className="px-6 py-3">Référence</th><th className="px-6 py-3">Destination</th><th className="px-6 py-3">Départ</th><th className="px-6 py-3">Participants</th><th className="px-6 py-3">Prix</th><th className="px-6 py-3">Statut</th><th className="px-6 py-3"></th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {devis.map(d => (
                <tr key={d.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 text-sm font-mono text-slate-600">{d.reference}</td>
                  <td className="px-6 py-3 text-sm">{d.destination || d.sejourTitre}</td>
                  <td className="px-6 py-3 text-sm text-slate-500">{d.dateDebut}</td>
                  <td className="px-6 py-3 text-sm">{d.nbParticipants}</td>
                  <td className="px-6 py-3 text-sm font-medium">{d.prixTotal}€</td>
                  <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${etatColors[d.etat] || ''}`}>{etatLabels[d.etat] || d.etat}</span></td>
                  <td className="px-6 py-3"><button onClick={() => setSelected(d)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">Détail</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-10 pb-10 overflow-y-auto">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800">{selected.reference}</h3>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-slate-400"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Destination</span><span className="font-medium">{selected.destination || selected.sejourTitre}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Date de départ</span><span>{selected.dateDebut}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Retour</span><span>{selected.dateFin}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Participants</span><span>{selected.nbParticipants}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Prix total</span><span className="font-bold text-emerald-600">{selected.prixTotal}€</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Statut</span><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${etatColors[selected.etat] || ''}`}>{etatLabels[selected.etat] || selected.etat}</span></div>
              {selected.commentaires && <div className="border-t pt-3 mt-3"><p className="text-slate-500 text-xs mb-1">Votre message</p><p className="bg-gray-50 rounded-lg p-3">{selected.commentaires}</p></div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
