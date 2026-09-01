import { $, escapeHtml } from "./dom.js";
import { state } from "./state.js";

export function flatTracks() {
  const list = [];
  for (const g of state.library?.groups || []) {
    for (const t of g.tracks) list.push({ group: g.name, track: t });
  }
  return list;
}

export function currentIndex() {
  if (!state.current) return -1;
  return flatTracks().findIndex(
    (x) => x.group === state.current.group && x.track.name === state.current.name
  );
}

export function filteredGroups() {
  const groups = state.library?.groups || [];
  const q = state.filter.trim().toLowerCase();
  if (!q) return groups;
  return groups
    .map((g) => {
      const tracks = g.tracks.filter(
        (t) => t.name.toLowerCase().includes(q) || g.name.toLowerCase().includes(q)
      );
      return tracks.length ? { ...g, tracks } : null;
    })
    .filter(Boolean);
}

export function renderLibrary() {
  const msg = $("libMsg");
  const list = $("groupList");
  if (!state.library) return;
  $("trackCount").textContent = `${state.library.track_count || 0} pistas`;
  if (!state.library.available) {
    msg.className = "lib-error";
    msg.textContent = state.library.message || "Biblioteca no disponible";
    list.innerHTML = "";
    return;
  }
  msg.hidden = true;
  const q = state.filter.trim();
  list.innerHTML = filteredGroups()
    .map((g) => {
      const open = q.length > 0 || state.openGroups.has(g.name);
      const tracks = open
        ? g.tracks
            .map((t) => {
              const active =
                state.current?.group === g.name && state.current?.name === t.name
                  ? " active"
                  : "";
              return `<button type="button" class="track${active}" data-group="${encodeURIComponent(g.name)}" data-name="${encodeURIComponent(t.name)}"><span class="track-name">${escapeHtml(t.name)}</span><span class="track-ext">${escapeHtml(t.ext)}</span></button>`;
            })
            .join("")
        : "";
      return `<div class="group"><button type="button" class="group-toggle" data-open="${encodeURIComponent(g.name)}">${escapeHtml(g.name)} <em>(${g.tracks.length})</em></button>${tracks}</div>`;
    })
    .join("");
}

export async function loadLibrary() {
  const msg = $("libMsg");
  try {
    const data = await fetch("/library").then((r) => r.json());
    state.library = data;
    renderLibrary();
  } catch {
    msg.className = "lib-error";
    msg.textContent = "No se pudo cargar la biblioteca.";
  }
}
