import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchSejours } from '../api';
import SejourCard from '../components/SejourCard';

const SejourListPage = () => {
  const [sejours, setSejours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSejours()
      .then(data => setSejours(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{padding:20}}>Chargement des séjours...</div>;

  return (
    <div style={{maxWidth:900,margin:'0 auto',padding:20}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <h1>Nos séjours</h1>
        <Link to="/">Accueil</Link>
      </div>

      {sejours.length === 0 ? (
        <p>Aucun séjour trouvé.</p>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:12}}>
          {sejours.map(s => (
            <SejourCard key={s.id} sejour={s} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SejourListPage;
