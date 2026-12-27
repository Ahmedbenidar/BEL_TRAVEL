import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchClientDashboard } from '../api';
import { useNavigate } from 'react-router-dom';

export default function ClientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState([]);
  const [msg, setMsg] = useState(null); // { type: 'success'|'error', text: '' }

  useEffect(() => {
    if (!user?.id) return;
    let mounted = true;
    Promise.all([
      fetchClientDashboard(user.id),
      fetch(`http://localhost:8081/api/client/coupons/${user.id}`).then(r => r.json()).catch(() => []),
    ]).then(([s, c]) => {
      if (mounted) { setStats(s); setCoupons(Array.isArray(c) ? c : []); }
    }).catch(console.error).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [user]);

  if (loading) return <div className="p-8 text-slate-400">Chargement...</div>;

  return (
    <div className="space-y-6">
      {/* Message toast centré */}
      {msg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={() => setMsg(null)}>
          <div onClick={e => e.stopPropagation()} className={`px-6 py-4 rounded-2xl shadow-2xl text-center min-w-[300px] max-w-md ${msg.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
            <div className="text-4xl mb-2">{msg.type === 'success' ? '✅' : '❌'}</div>
            <p className="font-bold text-lg">{msg.text}</p>
            <button onClick={() => setMsg(null)} className="mt-3 text-sm opacity-70 hover:opacity-100 underline">Fermer</button>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold text-slate-800">Bonjour {stats?.prenom}, bienvenue dans votre espace client !</h2>
        <p className="text-slate-500 text-sm mt-1">Retrouvez ici toutes vos informations et activités.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
            <span className="material-symbols-outlined text-xl">stars</span>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-800">{stats?.points ?? 0}</p>
            <p className="text-xs text-slate-500">Points</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-travel-blue/10 flex items-center justify-center text-travel-blue">
            <span className="material-symbols-outlined text-xl">military_tech</span>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-800">{stats?.niveau || 'BRONZE'}</p>
            <p className="text-xs text-slate-500">Niveau</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
            <span className="material-symbols-outlined text-xl">confirmation_number</span>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-800">{stats?.nbReservations ?? 0}</p>
            <p className="text-xs text-slate-500">Voyages</p>
          </div>
        </div>
      </div>

      {/* Programme de fidélité - Médailles */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-6 text-center">Programme de fidélité</h3>
        
        <div className="flex items-end justify-center gap-4 sm:gap-8 mb-6">
          {[
            { niveau: 'BRONZE', seuil: '1 voyage', reduction: 'Offres exclusives', color: 'from-amber-600 to-amber-800', bg: 'bg-amber-100', text: 'text-amber-700', icon: '🥉', size: 'h-24 w-20' },
            { niveau: 'ARGENT', seuil: '3 voyages', reduction: '-5% + support', color: 'from-gray-400 to-gray-600', bg: 'bg-gray-100', text: 'text-gray-700', icon: '🥈', size: 'h-28 w-24' },
            { niveau: 'OR', seuil: '5 voyages', reduction: '-10% + surclassement', color: 'from-yellow-400 to-yellow-600', bg: 'bg-yellow-100', text: 'text-yellow-700', icon: '🥇', size: 'h-32 w-28' },
            { niveau: 'PLATINE', seuil: '10 voyages', reduction: '-15% + concierge', color: 'from-purple-400 to-indigo-600', bg: 'bg-purple-100', text: 'text-purple-700', icon: '💎', size: 'h-36 w-32' },
          ].map((tier, i) => {
            const isActive = (stats?.niveau || 'BRONZE') === tier.niveau;
            return (
              <div key={tier.niveau} className="flex flex-col items-center">
                {/* Medal ribbon */}
                {isActive && (
                  <div className="bg-travel-blue text-white text-[10px] font-bold px-3 py-0.5 rounded-t-lg -mb-0.5 z-10">
                    ACTUEL
                  </div>
                )}
                {/* Medal body */}
                <div className={`${tier.size} ${isActive ? 'scale-110' : 'opacity-60 grayscale'} transition-all flex flex-col items-center justify-center rounded-b-2xl bg-gradient-to-b ${tier.color} shadow-lg relative`}>
                  <span className="text-3xl drop-shadow-md">{tier.icon}</span>
                  <span className="text-white text-xs font-bold mt-1 drop-shadow-md">{tier.niveau}</span>
                </div>
                {/* Medal ribbon tails */}
                <div className={`w-1 h-3 bg-gradient-to-b ${tier.color}`} />
                <div className={`flex gap-0.5 ${isActive ? '' : 'opacity-50'}`}>
                  <div className={`w-4 h-5 bg-gradient-to-b ${tier.color} rounded-b-sm -rotate-12`} />
                  <div className={`w-4 h-5 bg-gradient-to-b ${tier.color} rounded-b-sm rotate-12`} />
                </div>
                {/* Info below */}
                <p className="text-[11px] font-semibold text-slate-700 mt-2 text-center">{tier.seuil}</p>
                <p className="text-[10px] text-slate-400 text-center leading-tight">{tier.reduction}</p>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center gap-4 text-xs text-slate-500">
          <span>💡 1€ = 1 point</span>
          <span>⭐ 100 pts = 10 MAD offerts</span>
        </div>
      </div>

      {/* Convertir points en coupon */}
      <div className="bg-gradient-to-r from-travel-blue to-blue-700 rounded-xl p-6 shadow-sm text-white">
        <h3 className="font-semibold text-lg mb-3">Convertir mes points en coupon</h3>
        {stats?.points >= 100 ? (
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <input
                type="number"
                id="pointsInput"
                min="100"
                step="100"
                max={stats?.points || 0}
                defaultValue={100}
                onChange={e => {
                  const v = parseInt(e.target.value) || 0;
                  document.getElementById('pointsPreview').textContent = `= ${Math.floor(v / 100) * 10} MAD`;
                }}
                className="w-full px-3 py-2 rounded-lg text-slate-800 text-sm focus:outline-none"
              />
              <p className="text-xs text-blue-200 mt-1" id="pointsPreview">
                = 10 MAD
              </p>
            </div>
            <button
              onClick={async () => {
                const pts = parseInt(document.getElementById('pointsInput').value) || 0;
                if (pts < 100) { setMsg({ type: 'error', text: 'Minimum 100 points requis' }); return; }
                try {
                  const r = await fetch(`http://localhost:8081/api/client/coupon/convert`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: user.id, points: pts })
                  }).then(res => res.json());
                  if (r.error) { setMsg({ type: 'error', text: r.error }); return; }
                  setMsg({ type: 'success', text: `Coupon créé : ${r.code} · -${r.valeur} MAD` });
                  const [s, c] = await Promise.all([
                    fetchClientDashboard(user.id),
                    fetch(`http://localhost:8081/api/client/coupons/${user.id}`).then(r => r.json()).catch(() => []),
                  ]);
                  setStats(s); setCoupons(Array.isArray(c) ? c : []);
                } catch(e) { setMsg({ type: 'error', text: 'Erreur de connexion' }); }
              }}
              className="px-5 py-2.5 rounded-xl font-bold text-sm transition-colors bg-travel-gold hover:bg-amber-500 text-white"
            >
              🎫 Convertir
            </button>
          </div>
        ) : (
          <p className="text-blue-200 text-sm">Encore {100 - (stats?.points || 0)} points pour un coupon (minimum 100 points)</p>
        )}
        {/* Coupons actifs */}
        {coupons.filter(c => !c.expired).length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-sm font-semibold mb-2">🎫 Mes coupons actifs</p>
            <div className="space-y-2">
              {coupons.filter(c => !c.expired).map(c => (
                <div key={c.id} className="flex items-center justify-between bg-white/10 rounded-lg px-3 py-2">
                  <div>
                    <p className="font-mono text-sm font-bold">{c.code}</p>
                    <p className="text-xs text-blue-200">-{c.valeur} MAD · Expire le {new Date(c.dateExpiration).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => { navigator.clipboard.writeText(c.code); setMsg({ type: 'success', text: 'Code copié !' }); }}
                    className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                    title="Copier le code"
                  >
                    <span className="material-symbols-outlined text-sm">content_copy</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
