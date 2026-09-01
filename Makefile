# ── CONFIGURACIÓN DEL ENTORNO & PYTHON ─────────────────────────────────────────
ROOT      := $(CURDIR)
VENV_DIR  := venv
PYTHON    := $(ROOT)/$(VENV_DIR)/bin/python3
PIP       := $(ROOT)/$(VENV_DIR)/bin/pip
PORT      := 8000
HOST      := 0.0.0.0
REQ       := backend/requirements.txt
SAMPLES_TAG   := samples-v1
SAMPLES_ASSET := beat-sense-samples.zip
SAMPLES_URL   := https://github.com/pixelead0/beat-sense/releases/download/$(SAMPLES_TAG)/$(SAMPLES_ASSET)
SAMPLES_DIR   := $(ROOT)/examples/audio
LOCAL_LIBRARY := /home/kubrick/www/no-repo/music/descarga_chiptunes_duckdns_org/chiptunes.duckdns.org/music
MUSIC_DIR     ?= $(if $(wildcard $(LOCAL_LIBRARY)/.),$(LOCAL_LIBRARY),$(SAMPLES_DIR))

# ── ESTILOS & COLORES ANSI ───────────────────────────────────────────────────
BOLD      := \033[1m
DIM       := \033[2m
RESET     := \033[0m
BLUE      := \033[38;5;33m
EMERALD   := \033[38;5;42m
AMBER     := \033[38;5;214m
CYAN      := \033[38;5;51m
RED       := \033[38;5;196m
GRAY      := \033[38;5;244m

.DEFAULT_GOAL := help

.PHONY: all help doctor setup venv install dev run serve stop health samples samples-clean clean

all: help

## ── AYUDA & COMANDOS ──────────────────────────────────────────────────────────
help:
	@printf "\n"
	@printf "  $(BOLD)$(EMERALD)Beat$(RESET)$(BOLD)Sense$(RESET) $(DIM)• Biblioteca chiptune + visualizador$(RESET)\n"
	@printf "  $(GRAY)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(RESET)\n"
	@printf "  Reproductor local: módulos MOD/XM/S3M en el navegador y efectos\n"
	@printf "  sincronizados. Un solo proceso FastAPI sirve API y frontend.\n"
	@printf "  $(GRAY)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(RESET)\n"
	@printf "  $(BOLD)Uso:$(RESET) make $(CYAN)<comando>$(RESET)\n\n"
	@printf "  $(BOLD)Comandos principales:$(RESET)\n"
	@printf "    $(CYAN)make setup$(RESET)     $(GRAY)→$(RESET) Crea venv e instala dependencias Python\n"
	@printf "    $(CYAN)make samples$(RESET)   $(GRAY)→$(RESET) Baja la música de ejemplo (GitHub Release $(SAMPLES_TAG))\n"
	@printf "    $(CYAN)make dev$(RESET)       $(GRAY)→$(RESET) Libera el puerto y levanta http://localhost:$(PORT)\n"
	@printf "    $(CYAN)make serve$(RESET)     $(GRAY)→$(RESET) Alias de $(BOLD)dev$(RESET) (uvicorn --reload)\n"
	@printf "    $(CYAN)make stop$(RESET)      $(GRAY)→$(RESET) Detiene el proceso en el puerto $(PORT)\n\n"
	@printf "  $(BOLD)Diagnóstico:$(RESET)\n"
	@printf "    $(CYAN)make doctor$(RESET)    $(GRAY)→$(RESET) Comprueba Python, FFmpeg, venv y biblioteca\n"
	@printf "    $(CYAN)make health$(RESET)    $(GRAY)→$(RESET) GET /health del servidor en marcha\n\n"
	@printf "  $(BOLD)Mantenimiento:$(RESET)\n"
	@printf "    $(CYAN)make samples-clean$(RESET) $(GRAY)→$(RESET) Borra examples/audio (no el release remoto)\n"
	@printf "    $(CYAN)make clean$(RESET)     $(GRAY)→$(RESET) Borra cachés Python (__pycache__, *.pyc)\n"
	@printf "  $(GRAY)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(RESET)\n"
	@printf "  $(DIM)Biblioteca:$(RESET) $(MUSIC_DIR)\n"
	@printf "  $(DIM)Override:$(RESET)   make dev MUSIC_DIR=/ruta/chiptunes\n"
	@printf "  $(DIM)Samples:$(RESET)    $(SAMPLES_URL)\n\n"

## ── DIAGNÓSTICO ───────────────────────────────────────────────────────────────
doctor:
	@printf "\n  $(BOLD)Entorno$(RESET)\n"
	@command -v python3 >/dev/null 2>&1 && printf "    Python    %s\n" "$$(python3 --version 2>&1)" || printf "    Python    $(AMBER)falta python3$(RESET)\n"
	@command -v ffmpeg >/dev/null 2>&1 && printf "    FFmpeg    %s\n" "$$(ffmpeg -version 2>/dev/null | head -n1)" || printf "    FFmpeg    $(AMBER)falta ffmpeg$(RESET)\n"
	@if [ -x "$(PYTHON)" ]; then \
		printf "    venv      $(EMERALD)%s$(RESET)\n" "$(VENV_DIR)"; \
		$(PYTHON) -c "import fastapi" 2>/dev/null \
			&& printf "    deps      $(EMERALD)fastapi$(RESET)\n" \
			|| printf "    deps      $(AMBER)ejecuta make setup$(RESET)\n"; \
	else \
		printf "    venv      $(AMBER)no existe — make setup$(RESET)\n"; \
	fi
	@if [ -d "$(MUSIC_DIR)" ]; then \
		printf "    music     $(EMERALD)%s$(RESET)\n" "$(MUSIC_DIR)"; \
	else \
		printf "    music     $(AMBER)no encontrada — make samples$(RESET)\n"; \
	fi
	@printf "\n"

## ── SETUP & ENTORNO VIRTUAL ──────────────────────────────────────────────────
venv:
	@if [ ! -d "$(VENV_DIR)" ]; then \
		printf "  $(BLUE)⚙️  Creando entorno virtual en $(VENV_DIR)...$(RESET)\n"; \
		python3.11 -m venv $(VENV_DIR) 2>/dev/null || python3 -m venv $(VENV_DIR); \
	fi

setup: venv
	@printf "  $(BLUE)📦 Instalando dependencias desde $(REQ)...$(RESET)\n"
	@$(PYTHON) -m pip install --upgrade pip
	@$(PYTHON) -m pip install -r "$(ROOT)/$(REQ)"
	@printf "  $(EMERALD)✔ Entorno listo en $(VENV_DIR).$(RESET)\n"

install: setup

## ── SERVIDOR ─────────────────────────────────────────────────────────────────
stop:
	@printf "  $(AMBER)⏹  Liberando puerto $(PORT)...$(RESET)\n"
	@lsof -ti:$(PORT) | xargs kill -9 2>/dev/null || true

dev: venv stop
	@printf "\n  $(BOLD)$(EMERALD)🚀 BeatSense:$(RESET) $(CYAN)http://localhost:$(PORT)$(RESET)\n"
	@printf "  $(DIM)   Ctrl+C para detener$(RESET)\n\n"
	@cd "$(ROOT)/backend" && BEATSENSE_MUSIC_DIR="$(MUSIC_DIR)" "$(PYTHON)" -m uvicorn main:app --reload --host $(HOST) --port $(PORT)

run: dev
serve: dev

health:
	@printf "  $(BLUE)🩺 GET http://localhost:$(PORT)/health$(RESET)\n"
	@curl -sf "http://localhost:$(PORT)/health" && printf "\n" || printf "  $(RED)✘ servidor no responde — make dev$(RESET)\n"

## ── SAMPLES (GitHub Release, no git) ─────────────────────────────────────────
samples:
	@mkdir -p "$(SAMPLES_DIR)"
	@printf "  $(BLUE)⬇ Descargando $(SAMPLES_ASSET) ($(SAMPLES_TAG))...$(RESET)\n"
	@curl -fsSL -o "/tmp/$(SAMPLES_ASSET)" "$(SAMPLES_URL)"
	@unzip -o "/tmp/$(SAMPLES_ASSET)" -d "$(SAMPLES_DIR)"
	@printf "  $(EMERALD)✔ examples/audio/ listo.  make dev MUSIC_DIR=$(SAMPLES_DIR)$(RESET)\n"

samples-clean:
	@rm -rf "$(SAMPLES_DIR)"/*/
	@printf "  $(EMERALD)🧹 examples/audio/ vacío (el release en GitHub no se toca).$(RESET)\n"

## ── LIMPIEZA ─────────────────────────────────────────────────────────────────
clean:
	@find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	@find . -type f -name "*.pyc" -delete
	@printf "  $(EMERALD)🧹 Cachés Python eliminados.$(RESET)\n"
