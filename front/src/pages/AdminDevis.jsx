import React, { useEffect, useState } from 'react';
import { fetchAdminDevis, fetchAdminDevisDetail, updateAdminDevisEtat } from '../api';

const etatLabels = { NEW: 'En attente', IN_PROGRESS: 'En cours', CONFIRMED: 'Confirmé', CANCELLED: 'Annulé' };
const etatColors = { NEW: 'bg-yellow-100 text-yellow-700', IN_PROGRESS: 'bg-blue-100 text-blue-700', CONFIRMED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' };

function EtatBadge({ etat }) {
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${etatColors[etat] || 'bg-gray-100'}`}>{etatLabels[etat] || etat}</span>;
}

export default function AdminDevis() {
  const [devis, setDevis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEtat, setFilterEtat] = useState('');
  const [selected, setSelected] = useState(null);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (filterEtat) params.etat = filterEtat;
    fetchAdminDevis(params).then(d => setDevis(Array.isArray(d) ? d : [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterEtat]);

  const handleSearch = (e) => { e.preventDefault(); load(); };

  const openDetail = async (id) => {
    try {
      const d = await fetchAdminDevisDetail(id);
      setSelected(d);
    } catch (err) { console.error(err); }
  };

  const changeEtat = async (id, etat) => {
    try {
      await updateAdminDevisEtat(id, etat);
      load();
      if (selected?.id === id) setSelected(prev => ({ ...prev, etat }));
    } catch (err) { console.error(err); }
  };

  const exportCSV = () => {
    const headers = ['Référence', 'Client', 'Email', 'Destination', 'Date demande', 'Date départ', 'Participants', 'Prix total', 'Statut'];
    const rows = devis.map(d => [d.reference, d.nomClient, d.emailClient, d.destination, d.dateDemande, d.dateDebut, d.nbParticipants, d.prixTotal, etatLabels[d.etat] || d.etat]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `devis_export_${new Date().toISOString().slice(0,10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-800">Gestion des devis</h2>
        <button onClick={exportCSV} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-slate-600 shadow-sm">
          <span className="material-symbols-outlined text-lg">download</span> Exporter en CSV
        </button>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
        <input
          type="text" placeholder="Rechercher par référence, client ou destination..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
        />
        <select value={filterEtat} onChange={e => setFilterEtat(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="">Tous statuts</option>
          {Object.entries(etatLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">
          Rechercher
        </button>
      </form>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-gray-100">
              <th className="px-6 py-3">Référence</th>
              <th className="px-6 py-3">Client</th>
              <th className="px-6 py-3">Destination</th>
              <th className="px-6 py-3">Date demande</th>
              <th className="px-6 py-3">Départ</th>
              <th className="px-6 py-3">Statut</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {devis.map(d => (
              <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-3 text-sm font-mono text-slate-600">{d.reference}</td>
                <td className="px-6 py-3 text-sm text-slate-700">{d.nomClient}</td>
                <td className="px-6 py-3 text-sm text-slate-700">{d.destination}</td>
                <td className="px-6 py-3 text-sm text-slate-500">{d.dateDemande}</td>
                <td className="px-6 py-3 text-sm text-slate-500">{d.dateDebut}</td>
                <td className="px-6 py-3"><EtatBadge etat={d.etat} /></td>
                <td className="px-6 py-3">
                  <button onClick={() => openDetail(d.id)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
                    Voir
                  </button>
                </td>
              </tr>
            ))}
            {devis.length === 0 && (
              <tr><td colSpan={7} className="px-6 py-8 text-center text-slate-400">Aucun devis trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-10 pb-10 overflow-y-auto">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800">Détail du devis</h3>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-slate-400">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-slate-500">{selected.reference}</span>
                <EtatBadge etat={selected.etat} />
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Client</h4>
                <p className="text-sm font-medium text-slate-800">{selected.nomClient}</p>
                <p className="text-sm text-slate-500">{selected.emailClient}</p>
                <p className="text-sm text-slate-500">{selected.telephoneClient}</p>
                {selected.adresseClient && <p className="text-sm text-slate-500">{selected.adresseClient}</p>}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Voyage</h4>
                <p className="text-sm font-medium text-slate-800">{selected.sejourTitre}</p>
                <p className="text-sm text-slate-500">{selected.destination}</p>
                <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                  <div><span className="text-slate-400">Départ:</span> {selected.dateDebut}</div>
                  <div><span className="text-slate-400">Retour:</span> {selected.dateFin}</div>
                  <div><span className="text-slate-400">Participants:</span> {selected.nbParticipants}</div>
                  <div><span className="text-slate-400">Prix total:</span> <span className="font-semibold">{selected.prixTotal} MAD</span></div>
                </div>
              </div>

              {selected.commentaires && (
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Message du client</h4>
                  <p className="text-sm text-slate-700 bg-gray-50 rounded-lg p-3">{selected.commentaires}</p>
                </div>
              )}

              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Actions</h4>
                <div className="flex flex-wrap gap-2">
                  {['NEW', 'IN_PROGRESS', 'CONFIRMED', 'CANCELLED'].map(e => (
                    <button
                      key={e}
                      onClick={() => changeEtat(selected.id, e)}
                      disabled={selected.etat === e}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        selected.etat === e
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white border border-gray-200 hover:bg-gray-50 text-slate-700'
                      }`}
                    >
                      {e === 'NEW' ? '⏳' : e === 'IN_PROGRESS' ? '📋' : e === 'CONFIRMED' ? '✅' : '❌'} {etatLabels[e]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
