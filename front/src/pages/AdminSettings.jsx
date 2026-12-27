import React, { useEffect, useState } from 'react';
import { fetchUtilisateurs } from '../api';

export default function AdminSettings() {
  const [agence, setAgence] = useState(() => {
    const saved = localStorage.getItem('agc_agence');
    return saved ? JSON.parse(saved) : {
      nom: 'BEL Voyage', email: 'contact@belvoyage.com', telephone: '+212 5XX XX XX XX',
      adresse: '123 Avenue Hassan II, Marrakech 40000, Maroc', logo: '',
    };
  });
  const [emailCfg, setEmailCfg] = useState(() => {
    const saved = localStorage.getItem('agc_email_cfg');
    return saved ? JSON.parse(saved) : {
      smtpHost: 'smtp.gmail.com', smtpPort: '587', smtpEmail: 'noreply@belvoyage.com',
      smtpPassword: '', signature: 'L\'équipe BEL Voyage',
    };
  });
  const [admins, setAdmins] = useState([]);
  const [saved, setSaved] = useState('');

  useEffect(() => {
    fetchUtilisateurs().then(data => {
      const a = Array.isArray(data) ? data.filter(u => u.role === 'ADMIN') : [];
      setAdmins(a);
    }).catch(console.error);
  }, []);

  const handleSaveAgence = (e) => {
    e.preventDefault();
    localStorage.setItem('agc_agence', JSON.stringify(agence));
    setSaved('Infos agence sauvegardées ✓');
    setTimeout(() => setSaved(''), 3000);
  };

  const handleSaveEmail = (e) => {
    e.preventDefault();
    localStorage.setItem('agc_email_cfg', JSON.stringify(emailCfg));
    setSaved('Configuration email sauvegardée ✓');
    setTimeout(() => setSaved(''), 3000);
  };

  const downloadBackup = () => {
    alert('Sauvegarde : cette fonctionnalité nécessite un endpoint backend dédié.\nImplémentez GET /api/admin/backup pour exporter un dump SQL.');
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <h2 className="text-xl font-bold text-slate-800">Paramètres de l'agence</h2>

      {saved && <div className="px-4 py-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium">{saved}</div>}

      {/* Informations générales */}
      <form onSubmit={handleSaveAgence} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-slate-800">Informations générales</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Nom de l'agence</label>
            <input value={agence.nom} onChange={e => setAgence(a => ({ ...a, nom: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Email de contact</label>
            <input value={agence.email} onChange={e => setAgence(a => ({ ...a, email: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Téléphone</label>
            <input value={agence.telephone} onChange={e => setAgence(a => ({ ...a, telephone: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Logo (URL)</label>
            <input value={agence.logo} onChange={e => setAgence(a => ({ ...a, logo: e.target.value }))} placeholder="https://..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Adresse</label>
          <textarea rows={2} value={agence.adresse} onChange={e => setAgence(a => ({ ...a, adresse: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">
            Enregistrer
          </button>
        </div>
      </form>

      {/* Configuration email */}
      <form onSubmit={handleSaveEmail} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-slate-800">Configuration des emails</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Serveur SMTP</label>
            <input value={emailCfg.smtpHost} onChange={e => setEmailCfg(c => ({ ...c, smtpHost: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Port</label>
            <input value={emailCfg.smtpPort} onChange={e => setEmailCfg(c => ({ ...c, smtpPort: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Email d'envoi</label>
            <input value={emailCfg.smtpEmail} onChange={e => setEmailCfg(c => ({ ...c, smtpEmail: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Mot de passe</label>
            <input type="password" value={emailCfg.smtpPassword} onChange={e => setEmailCfg(c => ({ ...c, smtpPassword: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Signature des emails</label>
          <textarea rows={2} value={emailCfg.signature} onChange={e => setEmailCfg(c => ({ ...c, signature: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">
            Enregistrer
          </button>
        </div>
      </form>

      {/* Gestion des administrateurs */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Gestion des administrateurs</h3>
          <button
            onClick={() => window.open('/register', '_blank')}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-slate-600 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">person_add</span> Ajouter
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 uppercase">
                <th className="py-2">Admin</th>
                <th className="py-2">Email</th>
                <th className="py-2">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {admins.map(a => (
                <tr key={a.id}>
                  <td className="py-2 text-sm text-slate-700">{a.prenom} {a.nom}</td>
                  <td className="py-2 text-sm text-slate-500">{a.email}</td>
                  <td className="py-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${a.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {a.active ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                </tr>
              ))}
              {admins.length === 0 && (
                <tr><td colSpan={3} className="py-4 text-center text-sm text-slate-400">Aucun administrateur.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sauvegarde BDD */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-800">Sauvegarde de la base de données</h3>
            <p className="text-sm text-slate-500 mt-1">Téléchargez une sauvegarde complète au format SQL.</p>
          </div>
          <button onClick={downloadBackup} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-slate-600 text-sm font-medium transition-colors shadow-sm">
            <span className="material-symbols-outlined text-lg">download</span> Télécharger
          </button>
        </div>
      </div>
    </div>
  );
}
