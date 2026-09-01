"""Audio extensions and which engine plays them."""

JS_PLAYER_EXTS = {".mod", ".s3m", ".xm"}
AHX_PLAYER_EXTS = {".ahx"}
HTML_PLAYER_EXTS = {".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac"}
# Formats FFmpeg can actually render here (libopenmpt / libgme).
CONVERT_EXTS = {".it", ".mo3", ".mtm", ".spc"}

AUDIO_EXTS = JS_PLAYER_EXTS | AHX_PLAYER_EXTS | HTML_PLAYER_EXTS | CONVERT_EXTS

CONVERT_HINTS = {
    ".sid": "SID necesita un emulador (sidplay); FFmpeg no lo decodifica aquí.",
    ".sc68": "sc68 no está soportado por FFmpeg en este servidor.",
    ".v2m": "V2M no está soportado por FFmpeg en este servidor.",
    ".ym": "YM no está soportado por FFmpeg en este servidor.",
    ".hvl": "HVL (Hively) no está soportado. Usa .ahx con el player JS.",
    ".nsf": "NSF no está soportado por FFmpeg en este servidor.",
    ".sap": "SAP no está soportado por FFmpeg en este servidor.",
    ".mid": "MIDI no está soportado por FFmpeg en este servidor.",
}


def playback_mode(ext: str) -> str:
    ext = ext.lower()
    if ext in JS_PLAYER_EXTS:
        return "modplayer"
    if ext in AHX_PLAYER_EXTS:
        return "ahxplayer"
    if ext in HTML_PLAYER_EXTS:
        return "html"
    if ext in CONVERT_EXTS:
        return "convert"
    return "unsupported"
