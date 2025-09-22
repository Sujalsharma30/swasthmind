const API_BASE = 'http://localhost:5000';

window.api = function(path, opts = {}) {
  return fetch(API_BASE + path, { credentials: 'include', ...opts });
};

window.restoreSession = async function() {
  try {
    const res = await window.api('/auth/me');
    if (!res.ok) { window.__user = null; return null; }
    const { user } = await res.json();
    window.__user = user;
    return user;
  } catch (_e) {
    window.__user = null;
    return null;
  }
}

