import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchClientAvis, updateAvis, deleteAvis } from '../api';

export default function MyAvisPage() {
  const { user } = useAuth();
  const [avis, setAvis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ note: 5, commentaire: '' });

  useEffect(() => {
    if (!user?.id) return;
    fetchClientAvis(user.id).then(d => setAvis(Array.isArray(d) ? d : [])).catch(console.error).finally(() => setLoading(false));
  }, [user]);

  const startEdit = (a) => { setEditingId(a.id); setEditForm({ note: a.note, commentaire: a.commentaire || '' }); };

  const handleUpdate = async () => {
    try { await updateAvis(editingId, editForm); setAvis(prev => prev.map(a => a.id === editingId ? { ...a, ...editForm } : a)); setEditingId(null); } catch (e) { console.error(e); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet avis ?')) return;
    try { await deleteAvis(id); setAvis(prev => prev.filter(a => a.id !== id)); } catch (e) { console.error(e); }
  };

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Mes avis</h2>
      {avis.length === 0 ? (
        <div className="text-center py-12 text-slate-400">Aucun avis pour le moment.</div>
      ) : (
        <div className="space-y-4">
          {avis.map(a => (
            <div key={a.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-slate-800">{a.sejourTitre || a.destination}</p>
                  <p className="text-amber-500 text-lg">{stars(a.note)}</p>
                  {editingId === a.id ? (
                    <div className="mt-2 space-y-2">
                      <select value={editForm.note} onChange={e => setEditForm(f => ({ ...f, note: parseInt(e.target.value) }))} className="px-2 py-1 border rounded text-sm">
                        {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} étoile(s)</option>)}
                      </select>
                      <textarea value={editForm.commentaire} onChange={e => setEditForm(f => ({ ...f, commentaire: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                      <div className="flex gap-2">
                        <button onClick={handleUpdate} className="px-3 py-1 bg-emerald-600 text-white rounded text-xs">Enregistrer</button>
                        <button onClick={() => setEditingId(null)} className="px-3 py-1 bg-gray-100 rounded text-xs">Annuler</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-600 mt-1">{a.commentaire}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => startEdit(a)} className="text-slate-400 hover:text-blue-500"><span className="material-symbols-outlined text-lg">edit</span></button>
                  <button onClick={() => handleDelete(a.id)} className="text-slate-400 hover:text-red-500"><span className="material-symbols-outlined text-lg">delete</span></button>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">{a.dateAjout}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
