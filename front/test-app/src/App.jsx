import React from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import SejourListPage from './pages/SejourListPage'
import SejourDetailPage from './pages/SejourDetailPage'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<div style={{padding:20}}><h1>AGC Test</h1><Link to="/sejours">Voir les séjours</Link></div>} />
        <Route path="/sejours" element={<SejourListPage />} />
        <Route path="/sejours/:id" element={<SejourDetailPage />} />
      </Routes>
    </Router>
  )
}
