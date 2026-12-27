import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { fetchAdminStats, fetchAdminTopDestinations, fetchAdminBudgetDistribution } from '../api';

function KpiCard({ icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${color}`}>
        <span className="material-symbols-outlined text-2xl">{icon}</span>
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentReservations, setRecentReservations] = useState([]);
  const [topDest, setTopDest] = useState([]);
  const [budgetDist, setBudgetDist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetchAdminStats(),
      fetchAdminTopDestinations(),
      fetchAdminBudgetDistribution(),
      fetch('http://localhost:8081/api/admin/reservations/recent',{headers:{'Accept':'application/json'}}).then(r=>r.json()).catch(()=>[]),
    ]).then(([s, t, b, rs]) => {
      if (mounted) {
        setStats(s);
        setRecentReservations(Array.isArray(rs) ? rs : []);
        setTopDest(Array.isArray(t) ? t : []);
        setBudgetDist(b || {});
      }
    }).catch(console.error).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
              <div className="w-12 h-12 bg-gray-200 rounded-xl mb-3" />
              <div className="h-6 bg-gray-200 rounded w-16 mb-2" />
              <div className="h-4 bg-gray-100 rounded w-24" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Bonjour {user?.prenom}, bienvenue dans votre espace d'administration.
          </h2>
          <p className="text-slate-500 text-sm mt-1">Aujourd'hui, {today}.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <KpiCard icon="flight_takeoff" label="Voyages actifs" value={stats?.voyagesActifs ?? 0} color="bg-emerald-500" />
        <KpiCard icon="description" label="Devis en attente" value={stats?.devisEnAttente ?? 0} color={stats?.devisEnAttente > 10 ? 'bg-red-500' : 'bg-amber-500'} />
        <KpiCard icon="trending_up" label="Taux de conversion" value={`${stats?.tauxConversion ?? 0}%`} color="bg-blue-500" />
        <KpiCard icon="visibility" label="Visites du mois" value={(stats?.visitesDuMois ?? 0).toLocaleString()} color="bg-purple-500" />
        <KpiCard icon="person_add" label="Nouveaux clients" value={stats?.nouveauxClients ?? 0} color="bg-pink-500" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top destinations */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">Top destinations</h3>
          {topDest.length === 0 ? (
            <p className="text-slate-400 text-sm">Aucune donnée.</p>
          ) : (
            <div className="space-y-3">
              {topDest.map((d, i) => {
                const max = topDest[0]?.count || 1;
                const pct = Math.round((d.count / max) * 100);
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">{d.destination}</span>
                      <span className="text-slate-500">{d.count} devis</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                      <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Répartition budgets */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">Répartition des budgets</h3>
          {budgetDist && Object.keys(budgetDist).length > 0 ? (
            <>
              <div className="flex items-end justify-center gap-4 h-40 mb-4">
                {Object.entries(budgetDist).map(([key, val]) => {
                  const max = Math.max(...Object.values(budgetDist).map(v => v.count), 1);
                  const height = Math.max(8, Math.round((val.count / max) * 100));
                  return (
                    <div key={key} className="flex flex-col items-center gap-1">
                      <span className="text-xs font-bold text-slate-700">{val.count}</span>
                      <div className="w-16 rounded-t-lg transition-all" style={{ height: `${height}%`, minHeight: 8, backgroundColor: val.color }} />
                      <span className="text-[10px] text-slate-400 text-center leading-tight">{val.label.replace(' - ', '\n')}</span>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                {Object.entries(budgetDist).map(([key, val]) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded" style={{ backgroundColor: val.color }} />
                    {val.label} ({val.count})
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-slate-400 text-sm text-center py-12">Aucune donnée.</p>
          )}
        </div>
      </div>

      {/* Recent reservations */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-slate-800">Réservations récentes</h3>
          <button onClick={() => navigate('/admin/reservations')} className="text-sm text-travel-blue hover:text-blue-700 font-medium">
            Voir toutes les réservations →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-3">Référence</th><th className="px-6 py-3">Client</th><th className="px-6 py-3">Voyage</th><th className="px-6 py-3">Montant</th><th className="px-6 py-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentReservations.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3 text-sm font-mono text-slate-600">{r.reference}</td>
                  <td className="px-6 py-3 text-sm text-slate-700">{r.nomClient}</td>
                  <td className="px-6 py-3 text-sm text-slate-600">{r.destination}</td>
                  <td className="px-6 py-3 text-sm font-bold text-travel-blue">{r.montantTotal} MAD</td>
                  <td className="px-6 py-3"><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">Confirmée</span></td>
                </tr>
              ))}
              {recentReservations.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-6 text-center text-slate-400">Aucune réservation.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
