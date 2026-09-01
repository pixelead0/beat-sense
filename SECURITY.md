# Security

- The server only reads files under `BEATSENSE_MUSIC_DIR` (see `backend/library.py`).
- Do not expose an open music directory on the public internet without access control.
- Keep FastAPI/uvicorn updated (`backend/requirements.txt`).
