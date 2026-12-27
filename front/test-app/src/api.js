const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8081/api';

async function safeJson(res) {
  const txt = await res.text();
  try {
    return JSON.parse(txt);
  } catch (e) {
    return txt;
  }
}

export async function fetchSejours() {
  const res = await fetch(`${API_BASE}/sejours`, { headers: { 'Accept': 'application/json' } });
  const data = await safeJson(res);
  return Array.isArray(data) ? data : (data && data.value) ? data.value : [];
}

export async function fetchSejour(id) {
  const res = await fetch(`${API_BASE}/sejours/${id}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchItineraires(sejourId) {
  const res = await fetch(`${API_BASE}/itineraires/sejour/${sejourId}`, { headers: { 'Accept': 'application/json' } });
  const data = await safeJson(res);
  return Array.isArray(data) ? data : (data && data.value) ? data.value : [];
}

export async function fetchImages(sejourId) {
  const res = await fetch(`${API_BASE}/images/sejour/${sejourId}`, { headers: { 'Accept': 'application/json' } });
  const data = await safeJson(res);
  return Array.isArray(data) ? data : (data && data.value) ? data.value : [];
}

export default {
  fetchSejours,
  fetchSejour,
  fetchItineraires,
  fetchImages,
};
