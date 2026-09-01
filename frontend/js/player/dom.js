export const $ = (id) => document.getElementById(id);

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatTime(sec) {
  if (!sec || !isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function isAbortError(err) {
  if (!err) return false;
  const msg = String(err.message || err);
  return (
    err.name === "AbortError" ||
    err.code === 20 ||
    /aborted by the user agent/i.test(msg) ||
    /interrupted by a (call to pause|new load)/i.test(msg)
  );
}

export async function readHttpError(res) {
  try {
    const data = await res.json();
    const detail = data.detail;
    if (Array.isArray(detail)) return detail.map((d) => d.msg || d).join(" ");
    return String(detail || res.statusText || `HTTP ${res.status}`);
  } catch {
    return res.statusText || `HTTP ${res.status}`;
  }
}
