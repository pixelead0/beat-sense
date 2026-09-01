"""FFmpeg WAV render for formats the browser engines cannot play."""

import os
import subprocess
from pathlib import Path

from formats import CONVERT_HINTS


def convert_path_to_wav(src_path: str, dest_wav: str) -> None:
    """Render a library file to 44.1 kHz stereo WAV for HTML5 audio."""
    ext = Path(src_path).suffix.lower()
    ffmpeg = ["ffmpeg", "-nostdin", "-hide_banner", "-y"]
    tail = ["-ar", "44100", "-ac", "2", "-f", "wav", dest_wav]
    attempts = [
        ffmpeg + ["-i", src_path] + tail,
        ffmpeg + ["-f", "libopenmpt", "-i", src_path] + tail,
        ffmpeg + ["-f", "libgme", "-i", src_path] + tail,
    ]
    for cmd in attempts:
        try:
            subprocess.run(cmd, check=True, capture_output=True, timeout=60)
            if os.path.exists(dest_wav) and os.path.getsize(dest_wav) > 64:
                return
        except (subprocess.TimeoutExpired, subprocess.CalledProcessError):
            pass
        if os.path.exists(dest_wav):
            os.unlink(dest_wav)
    hint = CONVERT_HINTS.get(ext, f"No hay decodificador para {ext} en este servidor.")
    raise RuntimeError(hint)
