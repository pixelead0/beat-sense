"""BeatSense: local chiptune library and static player."""

import os
import tempfile
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles

from convert import convert_path_to_wav
from library import list_library, resolve_track

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

app = FastAPI(
    title="BeatSense",
    version="2.0.0",
    description="Biblioteca local de chiptune y reproductor en el navegador.",
    docs_url=None,
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/library")
async def library_index():
    return list_library()


@app.get("/library/file")
async def library_file(
    group: str = Query(...),
    name: str = Query(...),
):
    path = resolve_track(group, name)
    return FileResponse(
        path,
        media_type="application/octet-stream",
        filename=path.name,
    )


@app.get("/library/wav")
async def library_wav(
    group: str = Query(...),
    name: str = Query(...),
):
    path = resolve_track(group, name)
    tmp_wav = tempfile.NamedTemporaryFile(delete=False, suffix=".wav")
    tmp_wav.close()
    try:
        convert_path_to_wav(str(path), tmp_wav.name)
    except RuntimeError as e:
        if os.path.exists(tmp_wav.name):
            os.unlink(tmp_wav.name)
        raise HTTPException(status_code=415, detail=str(e)) from e

    def iterfile():
        try:
            with open(tmp_wav.name, "rb") as handle:
                yield from handle
        finally:
            if os.path.exists(tmp_wav.name):
                os.unlink(tmp_wav.name)

    return StreamingResponse(iterfile(), media_type="audio/wav")


if FRONTEND_DIR.is_dir():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
