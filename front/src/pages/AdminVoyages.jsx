import React, { useEffect, useState, useRef } from 'react';
import { fetchSejours, createSejour, updateSejour, deleteSejour, uploadImage, deleteImage as apiDeleteImage, fetchImages, fetchItineraires, saveItineraires, fetchDeparts } from '../api';

const emptyForm = {
  titre: '', description: '', destination: '', prixBase: '', nbJours: '',
  dateDebut: '', dateFin: '', nbMinParticipants: '1', nbMaxParticipants: '20',
  placesDisponibles: '',
  categorie: 'Circuit', saison: 'BASSE', active: true, panoramaUrl: '',
};

const IMG_BASE = 'http://localhost:8081';

const destinations = [
  'Le Caire','Tanzanie','Le Cap','Zanzibar','Hurghada','Égypte','Afrique du Sud','Kenya',
  'Istanbul','Bali','Tokyo','Bangkok','Kuala Lumpur','Vietnam','Dubaï','Thaïlande','Indonésie','Japon','Malaisie',
  'Paris','Rome','Barcelone','Londres','France','Italie','Espagne','Royaume-Uni','Turquie','Grèce',
  'New York','Rio de Janeiro','Cancún','USA','Brésil','Mexique','Canada',
];

export default function AdminVoyages() {
  const [voyages, setVoyages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterDest, setFilterDest] = useState('');
  const [filterActive, setFilterActive] = useState('');

  // Image upload state
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [itineraires, setItineraires] = useState([]);
  const [voyageDeparts, setVoyageDeparts] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [uploading, setUploading] = useState(false);
  const coverRef = useRef(null);
  const galleryRef = useRef(null);

  const load = () => {
    fetchSejours(true).then(data => setVoyages(Array.isArray(data) ? data : [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // Auto-sync itinerary days with nbJours
  useEffect(() => {
    const jours = parseInt(form.nbJours) || 1;
    if (jours <= 0) return;
    setItineraires(prev => {
      const current = [...prev];
      // Add missing days
      while (current.length < jours) {
        const dayNum = current.length + 1;
        current.push({ jour: dayNum, titre: `Jour ${dayNum}`, description: '', lieuDepart: '', lieuArrivee: '' });
      }
      // Remove excess days
      if (current.length > jours) {
        return current.slice(0, jours);
      }
      return current;
    });
  }, [form.nbJours, showForm]);

  // Auto-sync dateFin when dateDebut or nbJours changes
  useEffect(() => {
    if (!form.dateDebut || !form.nbJours) return;
    const jours = parseInt(form.nbJours);
    if (jours <= 0) return;
    const debut = new Date(form.dateDebut);
    if (isNaN(debut.getTime())) return;
    const fin = new Date(debut);
    fin.setDate(fin.getDate() + jours);
    const expectedFin = fin.toISOString().split('T')[0];
    if (form.dateFin !== expectedFin) {
      setForm(f => ({ ...f, dateFin: expectedFin }));
    }
  }, [form.dateDebut, form.nbJours]);

  const filtered = voyages.filter(v => {
    if (search && !v.titre?.toLowerCase().includes(search.toLowerCase()) && !v.destination?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterDest && v.destination !== filterDest) return false;
    if (filterActive === 'active' && !v.active) return false;
    if (filterActive === 'inactive' && v.active) return false;
    return true;
  });

  const resetImageState = () => {
    setCoverFile(null); setCoverPreview(null);
    setGalleryFiles([]); setGalleryPreviews([]);
    setExistingImages([]); setItineraires([]); setVoyageDeparts([]); setSelectedSlot(null);
  };

  const openCreate = () => { setForm(emptyForm); setEditingId(null); resetImageState(); setShowForm(true); };

  const openEdit = async (v) => {
    setForm({
      titre: v.titre || '', description: v.description || '', destination: v.destination || '',
      prixBase: v.prixBase || '', nbJours: v.nbJours || '', dateDebut: v.dateDebut || '',
      dateFin: v.dateFin || '', nbMinParticipants: v.nbMinParticipants || '1',
      nbMaxParticipants: v.nbMaxParticipants || '20', placesDisponibles: v.placesDisponibles || '',
      categorie: v.categorie || 'Circuit',
      saison: v.saison || 'BASSE', active: v.active ?? true, panoramaUrl: v.panoramaUrl || '',
    });
    setEditingId(v.id);
    resetImageState();
    setShowForm(true);
    // Load existing images and itineraries
    try {
      const imgs = await fetchImages(v.id);
      setExistingImages(Array.isArray(imgs) ? imgs : []);
      const its = await fetchItineraires(v.id);
      setItineraires(Array.isArray(its) ? its : []);
      const dps = await fetchDeparts(v.id);
      setVoyageDeparts(Array.isArray(dps) ? dps : []);
    } catch (e) { console.error(e); }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert('Image trop volumineuse (max 5MB)'); return; }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files || []);
    const valid = files.filter(f => f.size <= 5 * 1024 * 1024);
    if (valid.length < files.length) alert('Certaines images dépassent 5MB');
    setGalleryFiles(prev => [...prev, ...valid]);
    setGalleryPreviews(prev => [...prev, ...valid.map(f => URL.createObjectURL(f))]);
  };

  const removeGalleryFile = (idx) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== idx));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDeleteExistingImage = async (imgId) => {
    if (!window.confirm('Supprimer cette image ?')) return;
    try {
      await apiDeleteImage(imgId);
      setExistingImages(prev => prev.filter(i => i.id !== imgId));
    } catch (e) { console.error(e); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    const payload = {
      ...form,
      prixBase: parseFloat(form.prixBase) || 0,
      nbJours: parseInt(form.nbJours) || 1,
      nbMinParticipants: parseInt(form.nbMinParticipants) || 1,
      nbMaxParticipants: parseInt(form.nbMaxParticipants) || 20,
      placesDisponibles: parseInt(form.placesDisponibles) || 0,
      dateDebut: form.dateDebut || null,
      dateFin: form.dateFin || null,
    };
    try {
      let sejour;
      if (editingId) {
        sejour = await updateSejour(editingId, payload);
      } else {
        sejour = await createSejour(payload);
      }
      const sejourId = sejour.id;

      // Upload cover image
      if (coverFile) {
        try { await uploadImage(coverFile, sejourId, true); } catch (e) { console.error('Cover upload error', e); }
      }
      // Upload gallery images
      for (const f of galleryFiles) {
        try { await uploadImage(f, sejourId, false); } catch (e) { console.error('Gallery upload error', e); }
      }

      // Save itineraires
      if (itineraires.length > 0) {
        try { await saveItineraires(sejourId, itineraires); } catch (e) { console.error('Itineraires save error', e); }
      }

      setShowForm(false);
      resetImageState();
      load();
    } catch (err) { console.error(err); alert('Erreur lors de l\'enregistrement'); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce voyage ? Cette action est irréversible.')) return;
    try { await deleteSejour(id); load(); } catch (err) { console.error(err); }
  };

  const updateField = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const handleSlotClick = (slot) => {
    if (new Date(slot.dateCloture) < new Date()) return; // Past slot, ignore
    setSelectedSlot(slot.dateDepart);
    const debut = new Date(slot.dateDepart);
    const fin = new Date(slot.dateRetour);
    const jours = Math.round((fin - debut) / (1000 * 60 * 60 * 24));
    setForm(f => ({
      ...f,
      dateDebut: slot.dateDepart,
      dateFin: slot.dateRetour,
      nbJours: String(jours || 1),
    }));
  };

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-800">Gestion des voyages</h2>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium shadow-sm">
          <span className="material-symbols-outlined text-lg">add</span> Ajouter un voyage
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text" placeholder="Rechercher par titre ou destination..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
        />
        <select value={filterDest} onChange={e => setFilterDest(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="">Toutes destinations</option>
          {destinations.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={filterActive} onChange={e => setFilterActive(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm bg-white">
          <option value="">Tous statuts</option>
          <option value="active">Actif</option>
          <option value="inactive">Inactif</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-gray-100">
              <th className="px-6 py-3">Voyage</th>
              <th className="px-6 py-3">Destination</th>
              <th className="px-6 py-3">Durée</th>
              <th className="px-6 py-3">Prix</th>
              <th className="px-6 py-3">Statut</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(v => (
              <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                      {v.images?.[0]?.url ? (
                        <img src={v.images[0].url.startsWith('http') ? v.images[0].url : `${IMG_BASE}${v.images[0].url}`} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="material-symbols-outlined text-slate-400">image</span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-slate-700">{v.titre}</span>
                  </div>
                </td>
                <td className="px-6 py-3 text-sm text-slate-600">{v.destination}</td>
                <td className="px-6 py-3 text-sm text-slate-600">{v.nbJours} jours</td>
                <td className="px-6 py-3 text-sm font-medium text-slate-700">{v.prixBase} MAD</td>
                <td className="px-6 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${v.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {v.active ? 'Actif' : 'Inactif'}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(v)} className="p-1.5 rounded-lg hover:bg-gray-100 text-slate-500 hover:text-blue-600 transition-colors" title="Modifier">
                      <span className="material-symbols-outlined text-lg">edit</span>
                    </button>
                    <button onClick={() => handleDelete(v.id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-slate-500 hover:text-red-600 transition-colors" title="Supprimer">
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Aucun voyage trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-10 pb-10 overflow-y-auto">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800">
                {editingId ? 'Modifier le voyage' : 'Ajouter un voyage'}
              </h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-slate-400">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Titre *</label>
                  <input required value={form.titre} onChange={e => updateField('titre', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Destination *</label>
                  <input required value={form.destination} onChange={e => updateField('destination', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Prix de base (MAD) *</label>
                  <input required type="number" step="0.01" value={form.prixBase} onChange={e => updateField('prixBase', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Durée (jours) *</label>
                  <input required type="number" value={form.nbJours} onChange={e => updateField('nbJours', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Date début</label>
                  <input type="date" value={form.dateDebut} onChange={e => updateField('dateDebut', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Date fin</label>
                  <input type="date" value={form.dateFin} onChange={e => updateField('dateFin', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Vue 360° (URL panorama)</label>
                  <input value={form.panoramaUrl || ''} onChange={e => updateField('panoramaUrl', e.target.value)} placeholder="https://... image équirectangulaire 360°" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                  <p className="text-[10px] text-slate-400 mt-0.5">URL d'une image panoramique 360° au format équirectangulaire (2:1)</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Saison</label>
                  <select value={form.saison} onChange={e => updateField('saison', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
                    <option value="BASSE">Basse saison</option>
                    <option value="MOYENNE">Moyenne saison</option>
                    <option value="HAUTE">Haute saison</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Catégorie</label>
                  <input value={form.categorie} onChange={e => updateField('categorie', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Min participants</label>
                  <input type="number" value={form.nbMinParticipants} onChange={e => updateField('nbMinParticipants', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Max participants</label>
                  <input type="number" value={form.nbMaxParticipants} onChange={e => updateField('nbMaxParticipants', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Places disponibles</label>
                  <input type="number" value={form.placesDisponibles} onChange={e => updateField('placesDisponibles', e.target.value)} placeholder={form.nbMaxParticipants || '20'} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
                <textarea rows={4} value={form.description} onChange={e => updateField('description', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
              </div>

              {/* ─── ITINÉRAIRE / PLANNING ─── */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-700">Itinéraire / Planning</h4>
                  <button type="button" onClick={() => setItineraires(prev => [...prev, { jour: prev.length + 1, titre: '', description: '', lieuDepart: '', lieuArrivee: '' }])} className="inline-flex items-center gap-1 text-xs font-medium text-travel-blue hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                    <span className="material-symbols-outlined text-sm">add</span> Ajouter un jour
                  </button>
                </div>
                {itineraires.length === 0 && (
                  <p className="text-xs text-slate-400">Aucun jour d'itinéraire. Cliquez "Ajouter un jour" pour créer le planning.</p>
                )}
                {itineraires.map((it, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-4 space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-travel-blue">Jour {it.jour || i + 1}</span>
                      <button type="button" onClick={() => setItineraires(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-500 text-xs">✕ Retirer</button>
                    </div>
                    <input
                      placeholder="Titre (ex: Arrivée à Paris, visite de la Tour Eiffel)"
                      value={it.titre}
                      onChange={e => setItineraires(prev => prev.map((x, idx) => idx === i ? { ...x, titre: e.target.value } : x))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-travel-blue/20"
                    />
                    <textarea
                      rows={2}
                      placeholder="Description détaillée de la journée..."
                      value={it.description}
                      onChange={e => setItineraires(prev => prev.map((x, idx) => idx === i ? { ...x, description: e.target.value } : x))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-travel-blue/20"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        placeholder="Lieu de départ"
                        value={it.lieuDepart}
                        onChange={e => setItineraires(prev => prev.map((x, idx) => idx === i ? { ...x, lieuDepart: e.target.value } : x))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-travel-blue/20"
                      />
                      <input
                        placeholder="Lieu d'arrivée"
                        value={it.lieuArrivee}
                        onChange={e => setItineraires(prev => prev.map((x, idx) => idx === i ? { ...x, lieuArrivee: e.target.value } : x))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-travel-blue/20"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* ─── DÉPARTS (2/mois) ─── */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <h4 className="text-sm font-semibold text-slate-700">Départs (2 par mois)</h4>
                {editingId && voyageDeparts.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-56 overflow-y-auto">
                    {voyageDeparts.map((d, i) => {
                      const closed = new Date(d.dateCloture) < new Date();
                      const isSelected = selectedSlot === d.dateDepart;
                      return (
                        <div key={i}
                          onClick={() => handleSlotClick(d)}
                          className={`text-xs rounded-lg p-2 border transition-all ${
                            closed
                              ? 'bg-gray-50 border-gray-100 text-slate-300 cursor-not-allowed'
                              : isSelected
                              ? 'bg-travel-light border-travel-blue text-slate-700 shadow-sm ring-2 ring-travel-blue/20 cursor-pointer'
                              : 'bg-white border-gray-200 text-slate-600 hover:border-travel-blue hover:shadow-sm cursor-pointer'
                          }`}
                        >
                          <div className="font-semibold">{d.periode}</div>
                          <div className="text-[10px]">{d.dateDepart} → {d.dateRetour}</div>
                          <div className={`text-[10px] font-medium mt-0.5 ${closed ? 'text-red-400' : isSelected ? 'text-travel-blue' : 'text-amber-500'}`}>
                            {closed ? 'Clôturé' : isSelected ? '✓ Sélectionné' : `⏱ Clôture ${d.dateCloture}`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Les départs seront générés automatiquement après création du voyage : 1er→10 et 20→30 de chaque mois, avec clôture J-2.</p>
                )}
                <p className="text-[10px] text-slate-400">Cliquez sur un créneau pour pré-remplir les dates et la durée. 2 créneaux/mois × 12 mois = 24 départs/an. Clôture J-2.</p>
              </div>

              {/* ─── IMAGES ─── */}
              <div className="border-t border-gray-100 pt-4 space-y-4">
                <h4 className="text-sm font-semibold text-slate-700">Images du voyage</h4>

                {/* Existing images (edit mode) */}
                {existingImages.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-500 mb-2">Images existantes</p>
                    <div className="flex flex-wrap gap-3">
                      {existingImages.map(img => (
                        <div key={img.id} className="relative group">
                          <img
                            src={img.url?.startsWith('http') ? img.url : `${IMG_BASE}${img.url}`}
                            alt={img.description || ''}
                            className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                          />
                          {img.principale && <span className="absolute top-0.5 left-0.5 px-1 py-0 text-[10px] bg-emerald-500 text-white rounded">Cover</span>}
                          <button
                            type="button" onClick={() => handleDeleteExistingImage(img.id)}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >×</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cover image upload */}
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Image de couverture (JPG/PNG, max 5MB)</label>
                  <input
                    ref={coverRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverChange}
                    className="w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                  />
                  {coverPreview && (
                    <div className="mt-2 relative inline-block">
                      <img src={coverPreview} alt="Cover preview" className="w-24 h-24 object-cover rounded-lg border" />
                      <button type="button" onClick={() => { setCoverFile(null); setCoverPreview(null); if (coverRef.current) coverRef.current.value = ''; }} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center">×</button>
                    </div>
                  )}
                </div>

                {/* Gallery images upload */}
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Photos supplémentaires (galerie)</label>
                  <input
                    ref={galleryRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleGalleryChange}
                    className="w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  />
                  {galleryPreviews.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {galleryPreviews.map((url, i) => (
                        <div key={i} className="relative inline-block">
                          <img src={url} alt={`Gallery ${i}`} className="w-20 h-20 object-cover rounded-lg border" />
                          <button type="button" onClick={() => removeGalleryFile(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center">×</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.active} onChange={e => updateField('active', e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                  <span className="text-sm text-slate-700">Voyage actif</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-gray-100 rounded-lg transition-colors">
                  Annuler
                </button>
                <button type="submit" disabled={uploading} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                  {uploading ? 'Enregistrement...' : editingId ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
