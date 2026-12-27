import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { updateClientProfile, changeClientPassword } from '../api';

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    nom: user?.nom || '', prenom: user?.prenom || '', email: user?.email || '',
    telephone: user?.telephone || '', adresse: user?.adresse || '',
    ville: user?.ville || '', codePostal: user?.codePostal || '', pays: user?.pays || '',
  });
  const [msg, setMsg] = useState('');
  const [pwd, setPwd] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [pwdMsg, setPwdMsg] = useState('');

  const handleProfile = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      await updateClientProfile(user.id, form);
      setMsg('✅ Profil mis à jour avec succès');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg('❌ Erreur lors de la mise à jour'); }
  };

  const handlePassword = async (e) => {
    e.preventDefault(); setPwdMsg('');
    if (pwd.newPassword !== pwd.confirm) { setPwdMsg('❌ Les mots de passe ne correspondent pas'); return; }
    try {
      const res = await changeClientPassword(user.id, pwd.oldPassword, pwd.newPassword);
      if (res.error) { setPwdMsg('❌ ' + res.error); return; }
      setPwdMsg('✅ Mot de passe changé avec succès');
      setPwd({ oldPassword: '', newPassword: '', confirm: '' });
      setTimeout(() => setPwdMsg(''), 3000);
    } catch (err) { setPwdMsg('❌ Erreur'); }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <h2 className="text-xl font-bold text-slate-800">Mon profil</h2>

      {msg && <div className="px-4 py-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm">{msg}</div>}

      <form onSubmit={handleProfile} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-slate-700">Informations personnelles</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {['prenom','nom','email','telephone'].map(f => (
            <div key={f}>
              <label className="block text-xs font-medium text-slate-500 mb-1 capitalize">{f}</label>
              <input value={form[f]} onChange={e => setForm(p => ({...p, [f]: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-500 mb-1">Adresse</label>
            <input value={form.adresse} onChange={e => setForm(p => ({...p, adresse: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
          </div>
          {['ville','codePostal','pays'].map(f => (
            <div key={f}>
              <label className="block text-xs font-medium text-slate-500 mb-1 capitalize">{f === 'codePostal' ? 'Code postal' : f}</label>
              <input value={form[f]} onChange={e => setForm(p => ({...p, [f]: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
            </div>
          ))}
        </div>
        <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">Enregistrer</button>
      </form>

      <form onSubmit={handlePassword} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-slate-700">Changer mon mot de passe</h3>
        {pwdMsg && <div className={`px-3 py-2 rounded-lg text-sm ${pwdMsg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{pwdMsg}</div>}
        <div className="space-y-3 max-w-sm">
          <input type="password" placeholder="Ancien mot de passe" value={pwd.oldPassword} onChange={e => setPwd(p => ({...p, oldPassword: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
          <input type="password" placeholder="Nouveau mot de passe" value={pwd.newPassword} onChange={e => setPwd(p => ({...p, newPassword: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
          <input type="password" placeholder="Confirmer le nouveau mot de passe" value={pwd.confirm} onChange={e => setPwd(p => ({...p, confirm: e.target.value}))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
        </div>
        <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">Changer mon mot de passe</button>
      </form>
    </div>
  );
}
