import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../contexts/LanguageContext';

export default function Footer() {
  const navigate = useNavigate();
  const { t } = useLang();
  const agence = (() => { try { return JSON.parse(localStorage.getItem('agc_agence')) || {}; } catch { return {}; } })();

  return (
    <footer className="bg-slate-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <img src="/logo.png" alt="BEL Voyage" className="h-8" />
          </div>
          <p className="text-sm text-slate-400">{t('navbar.tagline')}. {t('footerTagline')}</p>
        </div>
        <div>
          <h6 className="font-bold mb-4 text-sm uppercase tracking-wider">{t('footer.quickLinks')}</h6>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><button onClick={() => navigate('/sejours')} className="hover:text-white transition-colors">{t('navbar.circuits')}</button></li>
            <li><button onClick={() => navigate('/sejours')} className="hover:text-white transition-colors">{t('navbar.excursions')}</button></li>
          </ul>
        </div>
        <div>
          <h6 className="font-bold mb-4 text-sm uppercase tracking-wider">{t('footer.support')}</h6>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><button className="hover:text-white transition-colors">{t('footer.contact')}</button></li>
            <li><button className="hover:text-white transition-colors">{t('footer.faq')}</button></li>
            <li><button className="hover:text-white transition-colors">{t('footer.terms')}</button></li>
            <li><button className="hover:text-white transition-colors">{t('footer.privacy')}</button></li>
          </ul>
        </div>
        <div>
          <h6 className="font-bold mb-4 text-sm uppercase tracking-wider">{t('footer.contact')}</h6>
          <ul className="space-y-2 text-sm text-slate-400">
            <li className="flex items-center gap-2"><span className="material-symbols-outlined text-sm">location_on</span> {agence.adresse || t('footer.location')}</li>
            <li className="flex items-center gap-2"><span className="material-symbols-outlined text-sm">call</span> {agence.telephone || '+212 5 24 XX XX XX'}</li>
            <li className="flex items-center gap-2"><span className="material-symbols-outlined text-sm">mail</span> {agence.email || 'contact@belvoyage.ma'}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        © 2026 BEL Voyage. {t('footer.copyright')} {t('navbar.topBar')}
      </div>
    </footer>
  );
}
