import React from 'react'

export default function ItineraireList({ itineraires = [] }) {
  if (!itineraires || itineraires.length === 0) return null;
  return (
    <div style={{marginTop:16}}>
      <h3>Itinéraire</h3>
      <ul style={{paddingLeft:16}}>
        {itineraires.map(it => (
          <li key={it.id} style={{marginBottom:8}}>
            <strong>Jour {it.jour} - {it.titre}</strong>
            <div style={{color:'#666'}}>{it.description}</div>
            <div style={{fontSize:12,color:'#999'}}>{it.date}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}
