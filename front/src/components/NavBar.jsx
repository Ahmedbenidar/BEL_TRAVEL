import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLang, LANGS } from '../contexts/LanguageContext';

export default function NavBar({ hideNav = false }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e) => { if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const currentLang = LANGS.find(l => l.code === lang) || LANGS[0];
  const agence = (() => { try { return JSON.parse(localStorage.getItem('agc_agence')) || {}; } catch { return {}; } })();

  return (
    <>
      {/* Top bar */}
      <div className="bg-travel-blue text-white text-xs py-1.5 px-4 text-center">
        <span className="material-symbols-outlined text-sm align-middle mr-1">call</span>
        {agence.telephone || '+212 5 24 XX XX XX'} &nbsp;|&nbsp;
        <span className="material-symbols-outlined text-sm align-middle mr-1">mail</span>
        {agence.email || 'contact@belvoyage.ma'} &nbsp;|&nbsp; {t('navbar.topBar')}
      </div>

      {/* Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg py-2' : 'bg-white/95 py-3'}`}>
        <div className="px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <img src="/logo.png" alt="BEL Voyage" className="h-10" />
          </div>

          {!hideNav ? <nav className="hidden lg:flex items-center gap-6">
            <button onClick={() => navigate('/')} className="text-sm font-medium text-slate-600 hover:text-travel-blue transition-colors">{t('navbar.home')}</button>
            <button onClick={() => navigate('/sejours')} className="text-sm font-medium text-slate-600 hover:text-travel-blue transition-colors">{t('navbar.circuits')}</button>
            <button onClick={() => navigate('/sejours')} className="text-sm font-medium text-slate-600 hover:text-travel-blue transition-colors">{t('navbar.excursions')}</button>
          </nav> : null}

          <div className="flex items-center gap-3">
            {/* Language switcher */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangOpen(o => !o)}
                className="flex items-center gap-1 text-sm text-slate-500 hover:text-travel-blue transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-50"
                title={t('chatbot.title')}
              >
                <img src={currentLang.flag} alt={currentLang.label} className="w-5 h-3.5 rounded-sm object-cover shadow-sm" />
                <span className="hidden sm:inline font-medium">{currentLang.code.toUpperCase()}</span>
                <span className="material-symbols-outlined text-sm">{langOpen ? 'expand_less' : 'expand_more'}</span>
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 min-w-[160px] z-50">
                  {LANGS.map(l => (
                    <button
                      key={l.code}
                      onClick={() => { setLang(l.code); setLangOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 hover:bg-gray-50 transition-colors ${l.code === lang ? 'bg-travel-light text-travel-blue font-semibold' : 'text-slate-600'}`}
                    >
                      <img src={l.flag} alt={l.label} className="w-6 h-4 rounded-sm object-cover shadow-sm" />
                      <span>{l.label}</span>
                      {l.code === lang && <span className="material-symbols-outlined text-travel-blue text-base ml-auto">check</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <>
                <button onClick={() => navigate(user?.role === 'ADMIN' ? '/admin' : '/account')} className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-travel-blue font-medium">
                  <span className="material-symbols-outlined text-lg">account_circle</span> {user?.prenom}
                </button>
                {user?.role === 'ADMIN' && (
                  <button onClick={() => navigate('/admin')} className="text-xs bg-travel-blue text-white px-3 py-1.5 rounded-full font-medium">{t('navbar.admin')}</button>
                )}
                <button onClick={logout} className="text-xs text-slate-400 hover:text-red-500">{t('navbar.logout')}</button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/login')} className="text-sm text-slate-600 hover:text-travel-blue font-medium">{t('navbar.login')}</button>
                <button onClick={() => navigate('/register')} className="text-sm bg-travel-blue text-white px-4 py-2 rounded-full font-medium hover:bg-blue-800 transition-colors">{t('navbar.register')}</button>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
