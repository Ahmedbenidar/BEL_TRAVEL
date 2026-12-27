import React, { useEffect, useState } from 'react';
import { fetchAdminClients, fetchAdminClientDetail, updateAdminClient, deleteAdminClient } from '../api';

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editClient, setEditClient] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteClient, setDeleteClient] = useState(null);
  const [msg, setMsg] = useState(null);

  const loadClients = (s = '') => {
    setLoading(true);
    fetchAdminClients(s).then(d => setClients(Array.isArray(d) ? d : [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { loadClients(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadClients(search);
  };

  const openDetail = async (id) => {
    setDetailLoading(true);
    try {
      const d = await fetchAdminClientDetail(id);
      setSelected(d);
    } catch (err) { console.error(err); } finally { setDetailLoading(false); }
  };

  const openEdit = (c) => {
    setEditClient(c);
    setEditForm({
      nom: c.nom || '', prenom: c.prenom || '', email: c.email || '',
      telephone: c.telephone || '', adresse: c.adresse || '',
      ville: c.ville || '', codePostal: c.codePostal || '', pays: c.pays || '',
    });
  };

  const saveEdit = async () => {
    if (!editClient) return;
    try {
      await updateAdminClient(editClient.id, editForm);
      setEditClient(null);
      setMsg({ type: 'success', text: 'Client mis à jour avec succès' });
      loadClients(search);
      setTimeout(() => setMsg(null), 3000);
    } catch (e) {
      setMsg({ type: 'error', text: 'Erreur lors de la mise à jour' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteClient) return;
    try {
      await deleteAdminClient(deleteClient.id);
      setDeleteClient(null);
      setMsg({ type: 'success', text: 'Client supprimé avec succès' });
      loadClients(search);
      setTimeout(() => setMsg(null), 3000);
    } catch (e) {
      setMsg({ type: 'error', text: 'Erreur lors de la suppression' });
    }
  };

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Gestion des clients</h2>

      {/* Message feedback */}
      {msg && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {msg.type === 'success' ? '✅ ' : '❌ '}{msg.text}
        </div>
      )}

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <input
          type="text" placeholder="Rechercher par nom ou email..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 max-w-md px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
        />
        <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">
          Rechercher
        </button>
      </form>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-gray-100">
              <th className="px-6 py-3">Client</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Inscription</th>
              <th className="px-6 py-3">Devis</th>
              <th className="px-6 py-3">Rôle</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {clients.map(c => (
              <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-3 text-sm font-medium text-slate-700">{c.prenom} {c.nom}</td>
                <td className="px-6 py-3 text-sm text-slate-500">{c.email}</td>
                <td className="px-6 py-3 text-sm text-slate-500">{c.dateInscription}</td>
                <td className="px-6 py-3 text-sm text-slate-600">{c.nbDevis}</td>
                <td className="px-6 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                    {c.role}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openDetail(c.id)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium" title="Voir">
                      <span className="material-symbols-outlined text-base">visibility</span>
                    </button>
                    <button onClick={() => openEdit(c)} className="text-blue-600 hover:text-blue-700 text-sm font-medium" title="Modifier">
                      <span className="material-symbols-outlined text-base">edit</span>
                    </button>
                    <button onClick={() => setDeleteClient(c)} className="text-red-500 hover:text-red-600 text-sm font-medium" title="Supprimer">
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Aucun client trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editClient && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center pt-10 pb-10 overflow-y-auto">
          <div className="fixed inset-0 bg-black/40" onClick={() => setEditClient(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800">Modifier le client</h3>
              <button onClick={() => setEditClient(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-slate-400">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Nom *</label>
                  <input value={editForm.nom} onChange={e => setEditForm(f => ({...f, nom: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Prénom *</label>
                  <input value={editForm.prenom} onChange={e => setEditForm(f => ({...f, prenom: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Email *</label>
                <input type="email" value={editForm.email} onChange={e => setEditForm(f => ({...f, email: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Téléphone</label>
                <input value={editForm.telephone} onChange={e => setEditForm(f => ({...f, telephone: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Adresse</label>
                <input value={editForm.adresse} onChange={e => setEditForm(f => ({...f, adresse: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Ville</label>
                  <input value={editForm.ville} onChange={e => setEditForm(f => ({...f, ville: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Code postal</label>
                  <input value={editForm.codePostal} onChange={e => setEditForm(f => ({...f, codePostal: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Pays</label>
                  <input value={editForm.pays} onChange={e => setEditForm(f => ({...f, pays: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setEditClient(null)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-slate-600 hover:bg-gray-50">Annuler</button>
                <button onClick={saveEdit} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Enregistrer</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteClient && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setDeleteClient(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
              <span className="material-symbols-outlined text-red-600 text-2xl">delete</span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Supprimer ce client ?</h3>
            <p className="text-sm text-slate-500 mb-6">
              Voulez-vous vraiment supprimer <strong>{deleteClient.prenom} {deleteClient.nom}</strong> ({deleteClient.email}) ? Cette action est irréversible.
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setDeleteClient(null)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-slate-600 hover:bg-gray-50">Annuler</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-10 pb-10 overflow-y-auto">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800">Fiche client</h3>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-slate-400">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {detailLoading ? (
              <div className="py-8 text-center text-slate-400">Chargement...</div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xl">
                    {selected.prenom?.[0]}{selected.nom?.[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-lg">{selected.prenom} {selected.nom}</p>
                    <p className="text-sm text-slate-500">{selected.email}</p>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-slate-400 block text-xs">Téléphone</span>{selected.telephone || '—'}</div>
                  <div><span className="text-slate-400 block text-xs">Inscription</span>{selected.dateInscription}</div>
                  <div className="col-span-2"><span className="text-slate-400 block text-xs">Adresse</span>{selected.adresse || '—'}, {selected.codePostal} {selected.ville}, {selected.pays}</div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Historique des devis ({selected.devis?.length || 0})</h4>
                  {selected.devis?.length > 0 ? (
                    <div className="space-y-2">
                      {selected.devis.map(d => (
                        <div key={d.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-slate-700">{d.reference}</p>
                            <p className="text-xs text-slate-500">{d.destination} — {d.dateDemande}</p>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              d.etat === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                              d.etat === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                              d.etat === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {{NEW:'En attente',IN_PROGRESS:'En cours',CONFIRMED:'Confirmé',CANCELLED:'Annulé'}[d.etat] || d.etat}
                            </span>
                            <p className="text-xs font-medium text-slate-600 mt-0.5">{d.prixTotal} MAD</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">Aucun devis.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
