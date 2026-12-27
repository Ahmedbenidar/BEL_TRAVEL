import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchSejours } from '../api';
import { useLang } from '../contexts/LanguageContext';
import SejourCard from '../components/SejourCard';

const SejourListPage = () => {
  const navigate = useNavigate();
  const { t } = useLang();
  const [sejours, setSejours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchSejours()
      .then(data => setSejours(Array.isArray(data) ? data : []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = search
    ? sejours.filter(s => s.titre?.toLowerCase().includes(search.toLowerCase()) || s.destination?.toLowerCase().includes(search.toLowerCase()))
    : sejours;

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-slate-400">{t('detail.loading')}</div></div>;

  return (
    <div className="py-10 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-travel-gold font-semibold text-sm uppercase tracking-widest mb-2">{t('home.viewAll')}</p>
          <h1 className="text-3xl font-extrabold text-slate-800">{t('sejours.title')}</h1>
          <p className="text-slate-500 mt-2">{t('home.heroSubtitle')}</p>
        </div>

        <div className="max-w-md mx-auto mb-10">
          <input
            type="text" placeholder={t('sejours.searchPlaceholder')}
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-travel-blue/20 focus:border-travel-blue"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <span className="material-symbols-outlined text-5xl mb-3">travel_explore</span>
            <p>{t('sejours.noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(s => <SejourCard key={s.id} sejour={s} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default SejourListPage;
