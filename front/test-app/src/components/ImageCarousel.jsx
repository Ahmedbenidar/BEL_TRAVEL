import React from 'react'

export default function ImageCarousel({ images = [] }) {
  if (!images || images.length === 0) return null;
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(120px,1fr))',gap:8,marginTop:12}}>
      {images.map(img => (
        <img key={img.id} src={img.url || img} alt={img.nom || ''} style={{width:'100%',height:120,objectFit:'cover',borderRadius:6}} />
      ))}
    </div>
  )
}
