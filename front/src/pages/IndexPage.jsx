import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchSejours, fetchDeparts } from '../api';
import { useLang } from '../contexts/LanguageContext';

const ALL_DESTINATIONS = [
  'Le Caire','Tanzanie','Le Cap','Zanzibar','Hurghada','Égypte','Afrique du Sud','Kenya',
  'Istanbul','Bali','Tokyo','Bangkok','Kuala Lumpur','Vietnam','Dubaï','Thaïlande','Indonésie','Japon','Malaisie',
  'Paris','Rome','Barcelone','Londres','France','Italie','Espagne','Royaume-Uni','Turquie','Grèce',
  'New York','Rio de Janeiro','Cancún','USA','Brésil','Mexique','Canada',
];

function getImg(sejour) {
  if (sejour.images?.[0]?.url) return sejour.images[0].url.startsWith('http') ? sejour.images[0].url : `http://localhost:8081${sejour.images[0].url}`;
  const dest = encodeURIComponent(sejour.destination || 'travel');
  return `https://source.unsplash.com/600x400/?${dest},landmark,travel`;
}

export const IndexPage = () => {
  const navigate = useNavigate();
  const { t, tv } = useLang();
  const [sejours, setSejours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTab, setSearchTab] = useState('circuit');
  const [searchDest, setSearchDest] = useState('');
  const [nextDeparts, setNextDeparts] = useState({});

  useEffect(() => {
    fetchSejours().then(async d => {
      const list = Array.isArray(d) ? d : [];
      setSejours(list);
      // Récupère le prochain départ disponible pour chaque séjour
      const map = {};
      await Promise.all(list.slice(0, 6).map(async s => {
        try {
          const departs = await fetchDeparts(s.id);
          const slots = Array.isArray(departs) ? departs : [];
          const today = new Date();
          const next = slots.find(slot => {
            const d = new Date(slot.dateDepart);
            const cloture = new Date(slot.dateCloture);
            return d >= today && cloture >= today && (slot.placesRestantes ?? 1) > 0;
          });
          if (next) map[s.id] = next.dateDepart;
        } catch (e) { /* ignore */ }
      }));
      setNextDeparts(map);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const displaySejours = sejours.slice(0, 6);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/sejours${searchDest ? `?destination=${encodeURIComponent(searchDest)}` : ''}`);
  };

  const STATS = [
    { value: '50k+', label: t('home.statsVoyages'), icon: 'flight_takeoff' },
    { value: '300k+', label: t('home.statsVols'), icon: 'connecting_airports' },
    { value: '100k+', label: t('home.statsClients'), icon: 'groups' },
    { value: '30+', label: t('home.statsYears'), icon: 'verified' },
  ];

  const TRUST_ITEMS = [
    { icon: 'verified_user', title: t('home.trust1Title'), desc: t('home.trust1Desc') },
    { icon: 'description', title: t('home.trust2Title'), desc: t('home.trust2Desc') },
    { icon: 'hotel_class', title: t('home.trust3Title'), desc: t('home.trust3Desc') },
    { icon: 'payments', title: t('home.trust4Title'), desc: t('home.trust4Desc') },
  ];

  const FEATURED_DESTINATIONS = [
    { name: 'Istanbul', color: 'from-blue-500 to-cyan-400', icon: 'tour', region: t('regions.Turquie') },
    { name: 'Bali', color: 'from-emerald-500 to-teal-400', icon: 'nature_people', region: t('regions.Indonésie') },
    { name: 'Tokyo', color: 'from-red-500 to-pink-400', icon: 'landscape_2', region: t('regions.Japon') },
    { name: 'Paris', color: 'from-indigo-500 to-purple-400', icon: 'castle', region: t('regions.France') },
    { name: 'New York', color: 'from-slate-700 to-slate-500', icon: 'location_city', region: t('regions.USA') },
    { name: 'Dubaï', color: 'from-yellow-500 to-amber-400', icon: 'apartment', region: t('regions.Émirats') },
    { name: 'Le Caire', color: 'from-stone-600 to-stone-500', icon: 'account_balance', region: t('regions.Égypte') },
    { name: 'Rio', color: 'from-green-500 to-lime-400', icon: 'forest', region: t('regions.Brésil') },
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-slate-400">{t('home.loading')}</div></div>;

  return (
    <>
      {/* HERO */}
      <section className="relative bg-gradient-to-b from-travel-light via-white to-white pt-8 pb-16" dir={t('direction')}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8">
            <p className="text-travel-gold font-semibold text-sm uppercase tracking-widest mb-2">{t('home.heroBadge')}</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-800 leading-tight">{t('home.heroTitle')} <br/><span className="text-travel-blue">{t('home.heroTitleHighlight')}</span></h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">{t('home.heroSubtitle')}</p>
          </div>
          <form onSubmit={handleSearch} className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl shadow-slate-200/50 p-3 sm:p-4">
            <div className="flex gap-2 mb-3 border-b border-gray-100 pb-3">
              {[{id:'circuit',icon:'tour',label:t('home.searchTabCircuit')},{id:'hotel',icon:'hotel',label:'Excursion'}].map(tab => (
                <button key={tab.id} type="button" onClick={()=>setSearchTab(tab.id)} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${searchTab===tab.id?'bg-travel-blue text-white':'text-slate-500 hover:bg-gray-100'}`}>
                  <span className="material-symbols-outlined text-lg">{tab.icon}</span> {tab.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">location_on</span>
                <select value={searchDest} onChange={e=>setSearchDest(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-travel-blue/20 focus:border-travel-blue appearance-none cursor-pointer">
                  <option value="">{t('home.searchPlaceholder')}</option>
                  <optgroup label={`🌍 ${t('home.africa')}`}>{[...new Set(ALL_DESTINATIONS.filter(d=>['Le Caire','Tanzanie','Le Cap','Zanzibar','Hurghada','Égypte','Afrique du Sud','Kenya'].includes(d)))].map(d=><option key={d} value={d}>{d}</option>)}</optgroup>
                  <optgroup label={`🌸 ${t('home.asia')}`}>{[...new Set(ALL_DESTINATIONS.filter(d=>['Istanbul','Bali','Tokyo','Bangkok','Kuala Lumpur','Vietnam','Dubaï','Thaïlande','Indonésie','Japon','Malaisie'].includes(d)))].map(d=><option key={d} value={d}>{d}</option>)}</optgroup>
                  <optgroup label={`🏰 ${t('home.europe')}`}>{[...new Set(ALL_DESTINATIONS.filter(d=>['Paris','Rome','Barcelone','Londres','France','Italie','Espagne','Royaume-Uni','Turquie','Grèce'].includes(d)))].map(d=><option key={d} value={d}>{d}</option>)}</optgroup>
                  <optgroup label={`🗽 ${t('home.america')}`}>{[...new Set(ALL_DESTINATIONS.filter(d=>['New York','Rio de Janeiro','Cancún','USA','Brésil','Mexique','Canada'].includes(d)))].map(d=><option key={d} value={d}>{d}</option>)}</optgroup>
                </select>
              </div>
              <button type="submit" className="px-8 py-3 bg-travel-gold hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition-colors shadow-lg shadow-amber-200 flex items-center justify-center gap-2">
                <span className="material-symbols-outlined">search</span> {t('home.searchBtn')}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map(s=>(<div key={s.label} className="flex items-center gap-4"><span className="material-symbols-outlined text-3xl text-travel-blue">{s.icon}</span><div><p className="text-2xl font-extrabold text-slate-800">{s.value}</p><p className="text-sm text-slate-500">{s.label}</p></div></div>))}
        </div>
      </section>

      {/* MEILLEURES OFFRES */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10"><p className="text-travel-gold font-semibold text-sm uppercase tracking-widest mb-2">{t('home.bestOffers')}</p><h2 className="text-3xl font-extrabold text-slate-800">{t('home.bestOffersTitle')}</h2><p className="text-slate-500 mt-2 max-w-xl mx-auto">{t('home.bestOffersSub')}</p></div>
          {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{[1,2,3].map(i=><div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse"><div className="h-48 bg-gray-200"/><div className="p-5 space-y-3"><div className="h-5 bg-gray-200 rounded w-3/4"/><div className="h-4 bg-gray-100 rounded w-1/2"/></div></div>)}</div> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displaySejours.map(sOrig => {
                const s = tv(sOrig);
                return (<div key={s.id} onClick={()=>navigate(`/sejours/${s.id}`)} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-100">
                <div className="relative h-52 overflow-hidden bg-gray-100">
                  <img src={getImg(s)} alt={s.titre} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                  <div className="w-full h-full items-center justify-center bg-gradient-to-br from-travel-light to-blue-100" style={{ display: 'none' }}>
                    <span className="material-symbols-outlined text-6xl text-travel-blue/30">travel_explore</span>
                  </div>
                  <div className="absolute top-3 left-3 flex gap-2"><span className="bg-travel-gold text-white text-[10px] font-bold px-2.5 py-1 rounded-full">{s.categorie||t('home.circuit')}</span></div>
                  <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-bold text-travel-blue">{s.prixBase} MAD</div>
                  <div className="absolute bottom-3 left-3">
                    {nextDeparts[s.id] ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm">
                        <span className="material-symbols-outlined text-sm">flight_takeoff</span>
                        {t('home.nextDepart')} : {new Date(nextDeparts[s.id]).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm">
                        <span className="material-symbols-outlined text-sm">event_available</span>
                        {t('home.noVoyages')}
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-1 text-sm text-slate-400 mb-2"><span className="material-symbols-outlined text-sm">location_on</span> {s.destination}</div>
                  <h3 className="font-bold text-slate-800 group-hover:text-travel-blue transition-colors line-clamp-2 mb-2">{s.titre}</h3>
                  <div className="flex items-center justify-between"><div className="flex items-center gap-1 text-amber-400 text-sm">★★★★★</div><span className="text-xs text-slate-400">{s.nbJours} {t('home.days')}</span></div>
                  <button className="mt-4 w-full py-2.5 bg-travel-blue text-white rounded-xl text-sm font-semibold hover:bg-blue-800 transition-colors flex items-center justify-center gap-1">{t('home.reserve')} <span className="material-symbols-outlined text-base">arrow_forward</span></button>
                </div>
              </div>);
              })}
            </div>
          )}
          {!loading && displaySejours.length===0 && <div className="text-center py-12 text-slate-400">{t('home.noVoyages')}</div>}
          <div className="text-center mt-8"><button onClick={()=>navigate('/sejours')} className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-travel-blue text-travel-blue rounded-full font-bold text-sm hover:bg-travel-light transition-colors">{t('home.viewAll')} <span className="material-symbols-outlined">arrow_forward</span></button></div>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4"><div className="text-center mb-10"><p className="text-travel-gold font-semibold text-sm uppercase tracking-widest mb-2">{t('home.destinations')}</p><h2 className="text-3xl font-extrabold text-slate-800">{t('home.featuredDest')}</h2></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{FEATURED_DESTINATIONS.map(d=>(<div key={d.name} onClick={()=>navigate(`/sejours?destination=${d.name}`)} className={`group relative rounded-2xl overflow-hidden h-44 cursor-pointer shadow-sm bg-gradient-to-br ${d.color}`}><span className="material-symbols-outlined absolute -right-4 -top-4 text-7xl text-white/20">{d.icon}</span><div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"/><div className="absolute bottom-3 left-4 text-white"><p className="font-bold text-base">{d.name}</p><p className="text-[10px] text-white/60">{d.region}</p></div></div>))}</div>
        </div>
      </section>

      {/* TRUST */}
      <section className="py-16 bg-gray-50"><div className="max-w-7xl mx-auto px-4"><div className="text-center mb-10"><p className="text-travel-gold font-semibold text-sm uppercase tracking-widest mb-2">{t('home.trustBadge')}</p><h2 className="text-3xl font-extrabold text-slate-800">{t('home.trustTitle')}</h2></div><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{TRUST_ITEMS.map(item=>(<div key={item.title} className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100 hover:shadow-md transition-shadow"><span className="material-symbols-outlined text-4xl text-travel-blue mb-4">{item.icon}</span><h4 className="font-bold text-slate-800 mb-2">{item.title}</h4><p className="text-sm text-slate-500">{item.desc}</p></div>))}</div></div></section>

      {/* CTA */}
      <section className="py-20 bg-travel-blue text-white text-center"><div className="max-w-3xl mx-auto px-4"><h2 className="text-3xl font-extrabold mb-4">{t('home.ctaTitle')}</h2><p className="text-blue-200 mb-8">{t('home.ctaSub')}</p><div className="flex flex-col sm:flex-row gap-4 justify-center"><button onClick={()=>navigate('/sejours')} className="px-8 py-3.5 bg-travel-gold hover:bg-amber-600 text-white rounded-full font-bold transition-colors shadow-lg shadow-amber-500/30">{t('home.ctaExplore')}</button></div></div></section>
    </>
  );
};

export default IndexPage;
