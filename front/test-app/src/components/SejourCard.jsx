import React from 'react'
import { Link } from 'react-router-dom'

export default function SejourCard({ sejour }) {
  const price = sejour.prixBase ? (typeof sejour.prixBase === 'object' ? sejour.prixBase.value || sejour.prixBase : sejour.prixBase) : null;
  return (
    <div style={{border:'1px solid #ddd',borderRadius:8,padding:12}}>
      <h3 style={{margin:0}}>{sejour.titre}</h3>
      <div style={{color:'#666'}}>{sejour.destination}</div>
      <div style={{marginTop:8,fontWeight:600}}>{price ? `${price} €` : '—'}</div>
      <div style={{marginTop:10}}><Link to={`/sejours/${sejour.id}`}>Voir</Link></div>
    </div>
  )
}
