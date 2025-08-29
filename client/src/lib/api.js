const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function createFisher(payload) {
  const res = await fetch(`${API_BASE}/api/fishers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await res.json();
  return res.json();
}

export async function uploadPhoto(fisherId, file) {
  const form = new FormData();
  form.append('photo', file);
  const res = await fetch(`${API_BASE}/api/fishers/${fisherId}/photo`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw await res.json();
  return res.json();
}

export async function getFisherByPublicId(publicId) {
  const res = await fetch(`${API_BASE}/api/fishers/verify/public/${publicId}`);
  if (!res.ok) throw await res.json();
  return res.json();
}
