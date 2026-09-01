"""Local chiptune library served to the BeatSense player."""
import os
from pathlib import Path
from urllib.parse import unquote

from fastapi import HTTPException

from formats import AUDIO_EXTS, playback_mode

REPO_ROOT = Path(__file__).resolve().parent.parent
SAMPLES_DIR = REPO_ROOT / "examples" / "audio"
LOCAL_LIBRARY = Path(
    "/home/kubrick/www/no-repo/music/"
    "descarga_chiptunes_duckdns_org/chiptunes.duckdns.org/music"
)


def music_root() -> Path:
    raw = os.environ.get("BEATSENSE_MUSIC_DIR")
    if raw:
        return Path(raw).expanduser().resolve()
    if LOCAL_LIBRARY.is_dir():
        return LOCAL_LIBRARY.resolve()
    return SAMPLES_DIR.resolve()


def list_library() -> dict:
    root = music_root()
    if not root.is_dir():
        return {
            "root": str(root),
            "available": False,
            "groups": [],
            "track_count": 0,
            "message": f"No hay biblioteca en {root}. Ejecuta make samples o configura BEATSENSE_MUSIC_DIR.",
        }

    groups = []
    total = 0
    for group_dir in sorted(root.iterdir(), key=lambda p: p.name.lower()):
        if not group_dir.is_dir():
            continue
        tracks = []
        for track in sorted(group_dir.iterdir(), key=lambda p: p.name.lower()):
            if not track.is_file():
                continue
            ext = track.suffix.lower()
            if ext not in AUDIO_EXTS:
                continue
            tracks.append({
                "name": track.name,
                "size": track.stat().st_size,
                "ext": ext,
                "playback": playback_mode(ext),
            })
        if tracks:
            groups.append({"name": group_dir.name, "tracks": tracks})
            total += len(tracks)

    return {
        "root": str(root),
        "available": total > 0,
        "groups": groups,
        "track_count": total,
        "message": None if total else f"Biblioteca vacía en {root}. Ejecuta make samples.",
    }


def resolve_track(group: str, name: str) -> Path:
    root = music_root()
    if not root.is_dir():
        raise HTTPException(status_code=404, detail="Biblioteca de música no encontrada")

    group = unquote(group or "")
    name = unquote(name or "")
    if not group or not name or "/" in group or "/" in name or "\\" in group or "\\" in name:
        raise HTTPException(status_code=400, detail="Ruta de pista inválida")

    path = (root / group / name).resolve()
    try:
        path.relative_to(root)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Ruta fuera de la biblioteca") from exc

    if not path.is_file():
        raise HTTPException(status_code=404, detail="Pista no encontrada")

    ext = path.suffix.lower()
    if ext not in AUDIO_EXTS:
        raise HTTPException(status_code=400, detail=f"Extensión no soportada: {ext}")

    return path
