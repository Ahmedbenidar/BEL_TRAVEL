import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchSejour, fetchItineraires, fetchImages, fetchDeparts, toggleFavori, checkIsFavori, postAvis } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LanguageContext';
import ItineraireList from '../components/ItineraireList';
import ImageCarousel from '../components/ImageCarousel';
import PanoramaViewer from '../components/PanoramaViewer';
import CountdownTimer from '../components/CountdownTimer';
import ReservationModal from '../components/ReservationModal';

const SejourDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { t, tv } = useLang();
  const [sejour, setSejour] = useState(null);
  const [itineraires, setItineraires] = useState([]);
  const [images, setImages] = useState([]);
  const [departs, setDeparts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReservation, setShowReservation] = useState(false);
  const [selectedCreneau, setSelectedCreneau] = useState(null);
  const [isFav, setIsFav] = useState(false);
  const [showAvis, setShowAvis] = useState(false);
  const [avisForm, setAvisForm] = useState({ note: 5, commentaire: '' });
  const [avisMsg, setAvisMsg] = useState('');
  const [showPanorama, setShowPanorama] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([fetchSejour(id), fetchItineraires(id), fetchImages(id), fetchDeparts(id)])
      .then(([s, its, imgs, dps]) => {
        setSejour(s);
        setItineraires(its || []);
        setImages(imgs || []);
        setDeparts(Array.isArray(dps) ? dps : []);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
    if (user?.id) {
      checkIsFavori(user.id, id).then(r => setIsFav(r?.isFavori || false)).catch(() => {});
    }
  }, [id, user]);

  const handleFav = async () => {
    if (!user?.id) return;
    try {
      const r = await toggleFavori(user.id, Number(id));
      setIsFav(r.status === 'added');
    } catch (e) { console.error(e); }
  };

  const handleAvis = async (e) => {
    e.preventDefault(); setAvisMsg('');
    try {
      await postAvis(user.id, Number(id), avisForm);
      setAvisMsg('✅ Avis publié !');
      setShowAvis(false);
      setAvisForm({ note: 5, commentaire: '' });
    } catch (e) { setAvisMsg('❌ Erreur'); }
  };

  if (loading) return <div className="p-6">{t('detail.loading')}</div>;
  if (!sejour) return <div className="p-6">{t('detail.notFound')}</div>;

  const s = tv(sejour);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-4">
        <Link to="/sejours" className="text-sm text-muted">{t('detail.back')}</Link>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">{s.titre}</h1>
          <p className="text-sm text-muted mb-4">{s.destination} — {s.nbJours} {t('detail.days')}</p>
        </div>
        <button onClick={handleFav} className={`p-3 rounded-xl transition-colors ${isFav ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-400 hover:text-red-400'}`} title={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
          <span className="material-symbols-outlined text-2xl">{isFav ? 'favorite' : 'favorite'}</span>
        </button>
      </div>
      <div className="mb-4">
        <strong>{t('detail.price')}:</strong> <span className="text-emerald-600 font-bold text-lg">{s.prixBase} MAD</span>
      </div>

      <ImageCarousel images={images} />

      <div className="mt-6">
        <p className="text-base text-muted">{s.description}</p>
      </div>

      <ItineraireList itineraires={itineraires} />

      {/* ─── CALENDRIER DÉPARTS ─── */}
      <div className="mt-8 pt-6 border-t border-gray-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-emerald-600">calendar_month</span>
          {t('detail.departs')}
        </h3>
        {departs.length === 0 ? (
          <p className="text-sm text-slate-400">{t('detail.noDeparts')}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {departs.slice(0, 9).map((d, i) => {
              const placesRestantes = d.placesRestantes ?? 0;
              const isFull = placesRestantes <= 0;
              const isClosed = new Date(d.dateCloture) < new Date();
              const disabled = isClosed || isFull;
              return (
              <div key={i} onClick={() => { if (!disabled) { setSelectedCreneau(d); setShowReservation(true); } }} className={`rounded-xl p-3.5 border transition-all ${disabled ? 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed' : 'border-gray-200 bg-white hover:border-travel-blue hover:shadow-md hover:-translate-y-0.5 cursor-pointer'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase">{d.periode}</span>
                  <CountdownTimer deadline={d.dateCloture} label="" />
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-emerald-500 text-base">flight_takeoff</span>
                  <span className="font-semibold text-slate-700">{d.dateDepart}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                  <span className="material-symbols-outlined text-sm">flight_land</span>
                  <span>{d.dateRetour}</span>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                  <span className={`text-[10px] ${isFull ? 'text-red-400 font-semibold' : 'text-slate-400'}`}>
                    {isFull ? t('detail.full') : `${placesRestantes} ${t('detail.places')}`}
                  </span>
                  <span className="text-[10px] text-slate-400">{t('detail.closure')}</span>
                </div>
              </div>
            )})}
          </div>
        )}
        {departs.length > 9 && (
          <p className="text-xs text-slate-400 mt-3 text-center">+ {departs.length - 9} {t('detail.moreDeparts')}</p>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-gray-100">
        <button onClick={() => setShowPanorama(true)} className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-sm">
          <span className="material-symbols-outlined">360</span> Vue 360°
        </button>
        <button onClick={() => setShowAvis(true)} className="inline-flex items-center gap-2 px-5 py-3 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors font-medium shadow-sm">
          <span className="material-symbols-outlined">star</span> {t('detail.giveReview')}
        </button>
        <button onClick={() => { const url = window.location.href; navigator.clipboard?.writeText(url); alert(t('linkCopied')); }} className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 text-slate-600 rounded-xl hover:bg-gray-50 transition-colors font-medium">
          <span className="material-symbols-outlined">share</span> {t('detail.share')}
        </button>
      </div>

      {/* Avis Modal */}
      {showAvis && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-10 pb-10 overflow-y-auto">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowAvis(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Donner mon avis</h3>
              <button onClick={() => setShowAvis(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><span className="material-symbols-outlined">close</span></button>
            </div>
            {avisMsg && <div className={`px-3 py-2 rounded-lg text-sm mb-3 ${avisMsg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{avisMsg}</div>}
            <form onSubmit={handleAvis} className="space-y-3">
              <div>
                <label className="text-xs text-slate-500">Note</label>
                <select value={avisForm.note} onChange={e => setAvisForm(f => ({...f, note: parseInt(e.target.value)}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{'★'.repeat(n)}{'☆'.repeat(5-n)}</option>)}
                </select>
              </div>
              <div><label className="text-xs text-slate-500">Commentaire</label><textarea rows={3} value={avisForm.commentaire} onChange={e => setAvisForm(f => ({...f, commentaire: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
              <button type="submit" className="w-full py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-medium text-sm">⭐ Publier mon avis</button>
            </form>
          </div>
        </div>
      )}

      {/* Panorama 360° */}
      {showPanorama && (
        <PanoramaViewer
          src={s.panoramaUrl || null}
          title={`${s.destination} — ${s.titre}`}
          onClose={() => setShowPanorama(false)}
        />
      )}

      {/* Reservation Modal */}
      {showReservation && selectedCreneau && (
        <ReservationModal sejour={sejour} creneau={selectedCreneau} onClose={() => { setShowReservation(false); setSelectedCreneau(null); }} />
      )}
    </div>
  );
};

export default SejourDetailPage;
