import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const STEP_INFO = 1;
const STEP_PAYMENT = 2;
const STEP_CONFIRM = 3;

export default function ReservationModal({ sejour, creneau, onClose }) {
  const { user } = useAuth();
  const [step, setStep] = useState(STEP_INFO);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [reservationId, setReservationId] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponValue, setCouponValue] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');

  // Info form
  const [info, setInfo] = useState({
    nomClient: user?.nom ? `${user.prenom} ${user.nom}` : '',
    emailClient: user?.email || '',
    telephoneClient: user?.telephone || '',
    nbParticipants: '1',
  });

  // Payment form
  const [card, setCard] = useState({ cardNumber: '', cardExpiry: '', cardCvv: '', cardHolder: '' });

  const montantTotal = (sejour?.prixBase || 0) * parseInt(info.nbParticipants || 1);
  const placesRestantes = creneau?.placesRestantes ?? 0;
  const placesMax = Math.min(8, placesRestantes);

  const rawDigits = card.cardNumber.replace(/\s/g, '');
  const cardType = detectCardType(rawDigits);

  function detectCardType(number) {
    if (!number || number.length < 2) return null;
    if (/^4/.test(number)) return { type: 'Visa', color: 'from-blue-600 to-blue-800', icon: 'VISA' };
    if (/^5[1-5]/.test(number) || /^2(2[2-9]|[3-6]\d|7[0-2])/.test(number)) return { type: 'Mastercard', color: 'from-red-600 to-orange-700', icon: 'MC' };
    return null;
  }

  const handleInfoSubmit = (e) => {
    e.preventDefault();
    if (!info.nomClient || !info.emailClient || !info.telephoneClient) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    setError('');
    setStep(STEP_PAYMENT);
  };

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setError('');
    const rawCard = card.cardNumber.replace(/\s/g, '');
    if (rawCard.length !== 16) { setError('Numéro de carte invalide'); return; }
    if (!card.cardExpiry.match(/\d{2}\/\d{2}/)) { setError('Date expiration invalide (MM/AA)'); return; }
    if (!card.cardCvv.match(/^\d{3,4}$/)) { setError('CVV invalide'); return; }
    if (!card.cardHolder) { setError('Nom du titulaire requis'); return; }

    setLoading(true);
    try {
      const API_BASE = 'http://localhost:8081/api';
      const res = await fetch(`${API_BASE}/reservations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sejourId: sejour.id,
          nomClient: info.nomClient,
          emailClient: info.emailClient,
          telephoneClient: info.telephoneClient,
          nbParticipants: parseInt(info.nbParticipants),
          montantTotal: Math.max(0, montantTotal - couponValue),
          dateDepart: creneau.dateDepart,
          dateRetour: creneau.dateRetour,
          cardNumber: rawCard,
          cardExpiry: card.cardExpiry,
          cardCvv: card.cardCvv,
          cardHolder: card.cardHolder,
          utilisateurId: user?.id || null,
          couponCode: couponValue > 0 ? couponCode : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Erreur de paiement'); setLoading(false); return; }
      setReference(data.reference);
      setReservationId(data.id);
      setStep(STEP_CONFIRM);
    } catch (err) { setError('Erreur de connexion'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center pt-10 pb-10 overflow-y-auto">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              {step === STEP_CONFIRM ? '✅ Réservation confirmée' : 'Réserver ce voyage'}
            </h3>
            <p className="text-sm text-slate-500">{sejour?.titre}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-slate-400"><span className="material-symbols-outlined">close</span></button>
        </div>

        {/* Steps indicator */}
        {step !== STEP_CONFIRM && (
          <div className="flex items-center justify-center gap-2 px-6 py-3 border-b border-gray-50">
            {[STEP_INFO, STEP_PAYMENT].map(s => (
              <div key={s} className={`flex items-center gap-1.5 text-xs font-medium ${step >= s ? 'text-travel-blue' : 'text-slate-300'}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= s ? 'bg-travel-blue text-white' : 'bg-gray-100 text-slate-400'}`}>{s}</span>
                {s === STEP_INFO ? 'Informations' : 'Paiement'}
                {s < STEP_PAYMENT && <span className="text-slate-300 mx-1">→</span>}
              </div>
            ))}
          </div>
        )}

        <div className="p-6">
          {/* ─── STEP 1: INFO ─── */}
          {step === STEP_INFO && (
            <form onSubmit={handleInfoSubmit} className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4 mb-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-emerald-500">flight_takeoff</span>
                  <span className="font-medium">{creneau?.dateDepart}</span>
                  <span className="text-slate-400">→</span>
                  <span className="material-symbols-outlined text-slate-400">flight_land</span>
                  <span className="font-medium">{creneau?.dateRetour}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-slate-400">{creneau?.periode}</p>
                  <p className={`text-xs font-semibold ${placesRestantes <= 3 ? 'text-red-500' : 'text-emerald-600'}`}>
                    {placesRestantes} place{placesRestantes > 1 ? 's' : ''} restante{placesRestantes > 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              <div><label className="text-xs text-slate-500 mb-1 block">Nom complet *</label><input required value={info.nomClient} onChange={e => setInfo(i => ({...i, nomClient: e.target.value}))} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-slate-500 mb-1 block">Email *</label><input required type="email" value={info.emailClient} onChange={e => setInfo(i => ({...i, emailClient: e.target.value}))} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm" /></div>
                <div><label className="text-xs text-slate-500 mb-1 block">Téléphone *</label><input required value={info.telephoneClient} onChange={e => setInfo(i => ({...i, telephoneClient: e.target.value}))} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm" /></div>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Nombre de participants</label>
                {placesRestantes <= 0 ? (
                  <p className="text-sm text-red-500 font-semibold">⚠️ Complet — aucune place disponible</p>
                ) : (
                  <select value={info.nbParticipants} onChange={e => setInfo(i => ({...i, nbParticipants: e.target.value}))} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white">
                    {Array.from({length: placesMax}, (_, i) => i + 1).map(n => <option key={n} value={n}>{n} personne{n>1?'s':''}</option>)}
                  </select>
                )}
                {placesRestantes > 0 && placesRestantes <= 3 && (
                  <p className="text-xs text-red-400 mt-1">⚠️ Plus que {placesRestantes} place{placesRestantes>1?'s':''} !</p>
                )}
              </div>
              <div className="bg-travel-light rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Montant total</span>
                  <span className="text-xl font-bold text-travel-blue">{Math.max(0, montantTotal - couponValue)} MAD</span>
                </div>
                {couponValue > 0 && (
                  <p className="text-xs text-emerald-600">Coupon appliqué : -{couponValue} MAD</p>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Code coupon (ex: BEL-XXXXXXXX)"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-travel-blue/20"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!couponCode) return;
                      setCouponMsg('');
                      try {
                        const r = await fetch(`http://localhost:8081/api/reservations/coupon/validate?code=${encodeURIComponent(couponCode)}`).then(r => r.json());
                        if (r.error) { setCouponMsg(r.error); return; }
                        setCouponValue(r.valeur);
                        setCouponMsg(`✅ Coupon valide : -${r.valeur} MAD`);
                      } catch { setCouponMsg('Erreur de validation'); }
                    }}
                    className="px-3 py-2 bg-emerald-500 text-white rounded-lg text-xs font-medium hover:bg-emerald-600"
                  >
                    Appliquer
                  </button>
                </div>
                {couponMsg && <p className={`text-xs ${couponMsg.startsWith('✅') ? 'text-emerald-600' : 'text-red-500'}`}>{couponMsg}</p>}
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button type="submit" className="w-full py-3 bg-travel-blue text-white rounded-xl font-semibold text-sm hover:bg-blue-800 transition-colors">Continuer vers le paiement →</button>
            </form>
          )}

          {/* ─── STEP 2: PAYMENT ─── */}
          {step === STEP_PAYMENT && (
            <form onSubmit={handlePayment} className="space-y-4">
              <div className={`bg-gradient-to-br ${cardType ? cardType.color : 'from-slate-800 to-slate-900'} rounded-2xl p-5 text-white mb-2 transition-all duration-300`}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <img src="/logo.png" alt="BEL VOYAGE" className="h-6" />
                    {cardType && <p className="text-[10px] text-white/60 mt-0.5">💳 {cardType.type}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    {cardType?.type === 'Visa' && <span className="text-xl font-bold italic tracking-wider">VISA</span>}
                    {cardType?.type === 'Mastercard' && <span className="text-xl font-bold">MC</span>}
                    <span className="material-symbols-outlined text-2xl">credit_card</span>
                  </div>
                </div>
                <div className="mb-4">
                  <p className="text-xs text-slate-400 mb-1">Numéro de carte</p>
                  <input
                    value={card.cardNumber}
                    onChange={e => setCard(c => ({...c, cardNumber: formatCardNumber(e.target.value)}))}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/30 text-lg tracking-wider focus:outline-none focus:border-white/50"
                  />
                </div>
                <div className="flex gap-3 mb-4">
                  <div className="flex-1">
                    <p className="text-xs text-slate-400 mb-1">Expiration</p>
                    <input
                      value={card.cardExpiry}
                      onChange={e => setCard(c => ({...c, cardExpiry: formatExpiry(e.target.value)}))}
                      placeholder="MM/AA"
                      maxLength={5}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-white/50"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-slate-400 mb-1">CVV</p>
                    <input
                      type="password"
                      value={card.cardCvv}
                      onChange={e => setCard(c => ({...c, cardCvv: e.target.value.replace(/\D/g,'').slice(0,4)}))}
                      placeholder="123"
                      maxLength={4}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-white/50"
                    />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Titulaire de la carte</p>
                  <input
                    value={card.cardHolder}
                    onChange={e => setCard(c => ({...c, cardHolder: e.target.value}))}
                    placeholder="JEAN DUPONT"
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/30 uppercase focus:outline-none focus:border-white/50"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="material-symbols-outlined text-sm">lock</span>
                Paiement sécurisé — Vos données sont chiffrées
              </div>

              <div className="bg-travel-light rounded-xl p-4 flex items-center justify-between">
                <span className="text-sm text-slate-600">Total à payer</span>
                <span className="text-xl font-bold text-travel-blue">{montantTotal}€</span>
              </div>

              {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(STEP_INFO)} className="flex-1 py-3 border border-gray-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-gray-50">← Retour</button>
                <button type="submit" disabled={loading} className="flex-1 py-3 bg-travel-blue text-white rounded-xl font-semibold text-sm hover:bg-blue-800 transition-colors disabled:opacity-50">
                  {loading ? <span className="flex items-center justify-center gap-2"><span className="animate-spin material-symbols-outlined text-sm">progress_activity</span> Traitement...</span> : `Payer ${montantTotal}€`}
                </button>
              </div>
            </form>
          )}

          {/* ─── CONFIRMATION ─── */}
          {step === STEP_CONFIRM && (
            <div className="text-center py-6">
              <span className="material-symbols-outlined text-6xl text-emerald-500 mb-4">check_circle</span>
              <h4 className="text-xl font-bold text-slate-800 mb-2">Réservation confirmée !</h4>
              <p className="text-slate-500 mb-1">Votre référence : <span className="font-mono font-bold text-travel-blue">{reference}</span></p>
              <p className="text-sm text-slate-400 mb-6">Un email de confirmation a été envoyé à {info.emailClient}</p>
              <div className="bg-gray-50 rounded-xl p-4 text-left text-sm space-y-2">
                <div className="flex justify-between"><span className="text-slate-500">Voyage</span><span className="font-medium">{sejour?.titre}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Dates</span><span>{creneau?.dateDepart} → {creneau?.dateRetour}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Participants</span><span>{info.nbParticipants}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Montant payé</span><span className="font-bold text-emerald-600">{montantTotal}€</span></div>
              </div>
              <a href={`http://localhost:8081/api/reservations/${reservationId}/planning`} target="_blank" rel="noreferrer" className="mt-4 w-full py-3 bg-travel-blue text-white rounded-xl font-semibold text-sm hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 no-underline">
                <span className="material-symbols-outlined">picture_as_pdf</span> Télécharger le planning PDF
              </a>
              <button onClick={onClose} className="mt-3 w-full py-3 border border-gray-200 text-slate-600 rounded-xl font-medium text-sm hover:bg-gray-50">Fermer</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
