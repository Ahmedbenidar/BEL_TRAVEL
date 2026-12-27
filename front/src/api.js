const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8081/api';

async function safeJson(res) {
  const txt = await res.text();
  try {
    return JSON.parse(txt);
  } catch (e) {
    return txt;
  }
}

export async function fetchSejours(all = false) {
  const qs = all ? '?all=true' : '';
  const res = await fetch(`${API_BASE}/sejours${qs}`, { headers: { 'Accept': 'application/json' } });
  const data = await safeJson(res);
  return Array.isArray(data) ? data : (data && data.value) ? data.value : [];
}

export async function fetchSejour(id) {
  const res = await fetch(`${API_BASE}/sejours/${id}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchDeparts(sejourId) {
  const res = await fetch(`${API_BASE}/sejours/${sejourId}/departs`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchItineraires(sejourId) {
  const res = await fetch(`${API_BASE}/itineraires/sejour/${sejourId}`, { headers: { 'Accept': 'application/json' } });
  const data = await safeJson(res);
  return Array.isArray(data) ? data : (data && data.value) ? data.value : [];
}

export async function saveItineraires(sejourId, items) {
  const res = await fetch(`${API_BASE}/itineraires/batch/${sejourId}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(items),
  });
  return await safeJson(res);
}

export async function fetchImages(sejourId) {
  const res = await fetch(`${API_BASE}/images/sejour/${sejourId}`, { headers: { 'Accept': 'application/json' } });
  const data = await safeJson(res);
  return Array.isArray(data) ? data : (data && data.value) ? data.value : [];
}

export async function registerUtilisateur(utilisateur) {
  const res = await fetch(`${API_BASE}/utilisateurs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(utilisateur),
  });
  return await safeJson(res);
}

export async function loginUtilisateur(email, motDePasse) {
  const res = await fetch(`${API_BASE}/utilisateurs/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, motDePasse }),
  });
  return res.ok;
}

export async function fetchUtilisateurByEmail(email) {
  const res = await fetch(`${API_BASE}/utilisateurs/email/${encodeURIComponent(email)}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function googleAuth(credential) {
  const res = await fetch(`${API_BASE}/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });
  return await safeJson(res);
}

export async function fetchGoogleClientId() {
  const res = await fetch(`${API_BASE}/auth/google-client-id`);
  const data = await safeJson(res);
  return data.clientId || '';
}

export async function fetchUtilisateurs() {
  const res = await fetch(`${API_BASE}/utilisateurs`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

// ─── ADMIN ────────────────────────────────────────────────

export async function fetchAdminStats() {
  const res = await fetch(`${API_BASE}/admin/stats`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchAdminRecentDevis() {
  const res = await fetch(`${API_BASE}/admin/devis/recent`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchAdminTopDestinations() {
  const res = await fetch(`${API_BASE}/admin/stats/destinations`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchAdminBudgetDistribution() {
  const res = await fetch(`${API_BASE}/admin/stats/budgets`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchAdminDevis(params = {}) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/admin/devis${qs ? '?' + qs : ''}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchAdminDevisDetail(id) {
  const res = await fetch(`${API_BASE}/admin/devis/${id}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function updateAdminDevisEtat(id, etat) {
  const res = await fetch(`${API_BASE}/admin/devis/${id}/etat`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ etat }),
  });
  return await safeJson(res);
}

export async function fetchAdminClients(search = '') {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  const res = await fetch(`${API_BASE}/admin/clients${qs}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchAdminClientDetail(id) {
  const res = await fetch(`${API_BASE}/admin/clients/${id}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function updateAdminClient(id, data) {
  const res = await fetch(`${API_BASE}/admin/clients/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return await safeJson(res);
}

export async function deleteAdminClient(id) {
  const res = await fetch(`${API_BASE}/admin/clients/${id}`, { method: 'DELETE' });
  return res.ok;
}

export async function createSejour(sejour) {
  const res = await fetch(`${API_BASE}/sejours`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sejour),
  });
  return await safeJson(res);
}

export async function updateSejour(id, sejour) {
  const res = await fetch(`${API_BASE}/sejours/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sejour),
  });
  return await safeJson(res);
}

export async function deleteSejour(id) {
  const res = await fetch(`${API_BASE}/sejours/${id}`, { method: 'DELETE' });
  return res.ok;
}

export async function uploadImage(file, sejourId, principale = false) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('sejourId', sejourId);
  formData.append('principale', principale);
  const res = await fetch(`${API_BASE}/images`, {
    method: 'POST',
    body: formData,
  });
  return await safeJson(res);
}

export async function deleteImage(id) {
  const res = await fetch(`${API_BASE}/images/${id}`, { method: 'DELETE' });
  return res.ok;
}

// ─── CLIENT ────────────────────────────────────────────────

export async function fetchClientDashboard(userId) {
  const res = await fetch(`${API_BASE}/client/dashboard/${userId}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function updateClientProfile(userId, data) {
  const res = await fetch(`${API_BASE}/client/profile/${userId}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  return await safeJson(res);
}

export async function changeClientPassword(userId, oldPassword, newPassword) {
  const res = await fetch(`${API_BASE}/client/password/${userId}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ oldPassword, newPassword }),
  });
  return await safeJson(res);
}

export async function fetchClientFavoris(userId) {
  const res = await fetch(`${API_BASE}/client/favoris/${userId}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function toggleFavori(userId, sejourId) {
  const res = await fetch(`${API_BASE}/client/favoris/${userId}/${sejourId}`, { method: 'POST' });
  return await safeJson(res);
}

export async function checkIsFavori(userId, sejourId) {
  const res = await fetch(`${API_BASE}/client/favoris/${userId}/check/${sejourId}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchClientDevis(userId) {
  const res = await fetch(`${API_BASE}/client/devis/${userId}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function convertPointsToCoupon(userId) {
  const res = await fetch(`${API_BASE}/client/coupon/convert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });
  return await safeJson(res);
}

export async function fetchClientCoupons(userId) {
  const res = await fetch(`${API_BASE}/client/coupons/${userId}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function validateCouponCode(code) {
  const res = await fetch(`${API_BASE}/reservations/coupon/validate?code=${encodeURIComponent(code)}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function fetchClientAvis(userId) {
  const res = await fetch(`${API_BASE}/client/avis/${userId}`, { headers: { 'Accept': 'application/json' } });
  return await safeJson(res);
}

export async function postAvis(userId, sejourId, data) {
  const res = await fetch(`${API_BASE}/client/avis/${userId}/${sejourId}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  return await safeJson(res);
}

export async function updateAvis(avisId, data) {
  const res = await fetch(`${API_BASE}/client/avis/${avisId}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  return await safeJson(res);
}

export async function deleteAvis(avisId) {
  const res = await fetch(`${API_BASE}/client/avis/${avisId}`, { method: 'DELETE' });
  return res.ok;
}

export default {
  fetchSejours,
  fetchSejour,
  fetchItineraires,
  fetchImages,
};
