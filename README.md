# BeatSense

Reproductor local de **chiptune**: biblioteca, módulos en el navegador y visualizadores. Sin análisis de IA ni mapas de ritmo.

- **`.mod` / `.xm` / `.s3m`** — motor JS (ProTracker / ScreamTracker / FastTracker)
- **`.ahx`** — motor JS (Abyss AHX)
- **MP3 / WAV / OGG / FLAC** — audio HTML5
- **`.it` / `.mo3` / `.mtm` / `.spc`** — WAV vía FFmpeg (libopenmpt / libgme)

## Arranque

Python 3.8+ y, para formatos convertidos, FFmpeg (con libopenmpt / libgme si puedes).

```bash
make setup            # venv + dependencias Python
make samples          # pack pequeño de ejemplo (GitHub Release), o usa tu archivo
make dev              # http://localhost:8000
```

Biblioteca grande local:

```bash
make dev MUSIC_DIR=/ruta/a/chiptunes
```

Por defecto, si existe, usa  
`/home/kubrick/www/no-repo/music/descarga_chiptunes_duckdns_org/chiptunes.duckdns.org/music`.

## API

| Ruta | Qué hace |
|---|---|
| `GET /` | Player |
| `GET /health` | `{ "status": "ok" }` |
| `GET /library` | Grupos y pistas |
| `GET /library/file?group=&name=` | Archivo original |
| `GET /library/wav?group=&name=` | Conversión a WAV |

## Layout

```
backend/     FastAPI + library.py
frontend/    HTML/CSS/JS del player
examples/    samples (make samples; no van en git)
```
