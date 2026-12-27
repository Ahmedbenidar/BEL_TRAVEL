import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LanguageContext';
import GoogleLoginButton from '../components/GoogleLoginButton';

export default function RegisterPage() {
  const { t } = useLang();
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmMotDePasse, setConfirmMotDePasse] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (motDePasse !== confirmMotDePasse) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    if (motDePasse.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    setLoading(true);
    try {
      const user = await auth.register({ nom, prenom, email, motDePasse });
      if (user) {
        if (user.role === 'ADMIN') navigate('/admin');
        else navigate('/');
      } else {
        setError(t('auth.registerFailed'));
      }
    } catch (err) {
      setError(t('auth.registerError'));
    } finally {
      setLoading(false);
    }
  };

  const bgUrl = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=80";

  return (
    <main className="flex flex-col md:flex-row min-h-screen w-full bg-white">
      {/* Left: image */}
      <section className="relative w-full md:w-1/2 lg:w-3/5 min-h-[30vh] md:min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgUrl})` }}>
          <div className="absolute inset-0 bg-travel-blue/30 backdrop-blur-[1px]"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20"></div>
        </div>
        <div className="relative z-10 px-6 md:px-10 text-white max-w-xl text-center md:text-left">
          <span className="inline-block px-4 py-1 mb-6 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-xs tracking-wider uppercase">
            {t('auth.registerTitle')}
          </span>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-lg leading-tight">
            {t('auth.registerSubtitle') || 'Rejoignez l\'aventure BEL Voyage'}
          </h1>
          <p className="text-white/80 text-sm md:text-base max-w-lg">
            Créez votre compte et commencez à explorer nos circuits, à réserver vos voyages et à cumuler des points fidélité.
          </p>
        </div>
      </section>

      {/* Right: form */}
      <section className="w-full md:w-1/2 lg:w-2/5 flex items-center justify-center bg-white p-6 md:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center md:items-start">
            <img alt="BEL Voyage Logo" className="h-12 mb-6" src="/logo.png" />
            <h2 className="text-2xl font-bold text-slate-800">{t('auth.registerTitle')}</h2>
            <p className="text-slate-500 text-sm mt-1">{t('auth.registerSubtitle') || 'Créez votre compte en quelques secondes'}</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider" htmlFor="nom">{t('auth.lastName')}</label>
                <input
                  id="nom" type="text" required value={nom}
                  onChange={e => setNom(e.target.value)}
                  placeholder="Dupont"
                  className="w-full px-4 py-3 bg-white border-[1.5px] border-gray-200 rounded-xl focus:outline-none focus:border-travel-blue focus:ring-4 focus:ring-travel-blue/5 transition-all text-slate-700 placeholder:text-slate-300 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider" htmlFor="prenom">{t('auth.firstName')}</label>
                <input
                  id="prenom" type="text" required value={prenom}
                  onChange={e => setPrenom(e.target.value)}
                  placeholder="Jean"
                  className="w-full px-4 py-3 bg-white border-[1.5px] border-gray-200 rounded-xl focus:outline-none focus:border-travel-blue focus:ring-4 focus:ring-travel-blue/5 transition-all text-slate-700 placeholder:text-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider" htmlFor="email">{t('auth.email')}</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-travel-blue transition-colors text-lg">mail</span>
                <input
                  id="email" type="email" required value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="voyageur@email.com"
                  className="w-full pl-10 pr-4 py-3 bg-white border-[1.5px] border-gray-200 rounded-xl focus:outline-none focus:border-travel-blue focus:ring-4 focus:ring-travel-blue/5 transition-all text-slate-700 placeholder:text-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider" htmlFor="password">{t('auth.password')}</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-travel-blue transition-colors text-lg">lock</span>
                <input
                  id="password" type={showPassword ? 'text' : 'password'} required
                  value={motDePasse} onChange={e => setMotDePasse(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 bg-white border-[1.5px] border-gray-200 rounded-xl focus:outline-none focus:border-travel-blue focus:ring-4 focus:ring-travel-blue/5 transition-all text-slate-700 placeholder:text-slate-300 text-sm"
                />
                <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider" htmlFor="confirm">{t('auth.confirmPassword')}</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-travel-blue transition-colors text-lg">lock_reset</span>
                <input
                  id="confirm" type={showPassword ? 'text' : 'password'} required
                  value={confirmMotDePasse} onChange={e => setConfirmMotDePasse(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-white border-[1.5px] border-gray-200 rounded-xl focus:outline-none focus:border-travel-blue focus:ring-4 focus:ring-travel-blue/5 transition-all text-slate-700 placeholder:text-slate-300 text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                <span className="material-symbols-outlined text-lg">error</span>
                {error}
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full py-3.5 bg-travel-blue text-white font-semibold rounded-xl shadow-md hover:bg-blue-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
              ) : (
                <>
                  {t('auth.registerBtn')}
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-white text-slate-400 text-xs uppercase tracking-widest">Ou avec</span>
            </div>
          </div>

          <div className="mb-6">
            <GoogleLoginButton redirectOnNew />
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-white text-slate-400 text-xs uppercase tracking-widest">{t('auth.hasAccount')}</span>
            </div>
          </div>

          <div className="text-center">
            <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-travel-gold text-white font-semibold rounded-xl hover:bg-amber-500 transition-colors text-sm shadow-sm">
              <span className="material-symbols-outlined text-lg">login</span>
              {t('auth.goToLogin')}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
