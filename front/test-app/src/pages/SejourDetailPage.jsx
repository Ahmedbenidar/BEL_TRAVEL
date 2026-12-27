import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchSejour, fetchItineraires, fetchImages } from '../api';
import ItineraireList from '../components/ItineraireList';
import ImageCarousel from '../components/ImageCarousel';

const SejourDetailPage = () => {
  const { id } = useParams();
  const [sejour, setSejour] = useState(null);
  const [itineraires, setItineraires] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([fetchSejour(id), fetchItineraires(id), fetchImages(id)])
      .then(([s, its, imgs]) => {
        setSejour(s);
        setItineraires(its || []);
        setImages(imgs || []);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{padding:20}}>Chargement...</div>;
  if (!sejour) return <div style={{padding:20}}>Séjour introuvable.</div>;

  return (
    <div style={{maxWidth:900,margin:'0 auto',padding:20}}>
      <div style={{marginBottom:12}}>
        <Link to="/sejours">← Retour aux séjours</Link>
      </div>
      <h1>{sejour.titre}</h1>
      <p style={{color:'#666'}}>{sejour.destination} — {sejour.nbJours} jours</p>
      <div style={{marginTop:12}}>
        <strong>Prix:</strong> {sejour.prixBase ? `${sejour.prixBase}` : '—'}
      </div>

      <ImageCarousel images={images} />

      <div style={{marginTop:12}}>
        <p style={{color:'#444'}}>{sejour.description}</p>
      </div>

      <ItineraireList itineraires={itineraires} />
    </div>
  );
};

export default SejourDetailPage;
