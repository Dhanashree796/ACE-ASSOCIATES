export function getImageUrl(pathOrUrl) {
  if (!pathOrUrl) return '';

  const value = String(pathOrUrl).trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value) || /^data:/i.test(value) || /^blob:/i.test(value)) {
    return value;
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api/v1';
  // Derive backend origin/base from API base (e.g. http://localhost:5000/api/v1 -> http://localhost:5000)
  const backendBase = apiBase.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
  const normalized = value.replace(/\\/g, '/').replace(/^\/+/, '');

  return backendBase ? `${backendBase}/${normalized}` : `/${normalized}`;
}

export default getImageUrl;
