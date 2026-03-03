# Contributing to BeatSenseAI

Thank you for your interest in contributing. This document explains how to set up the project and submit changes.

## Code of Conduct

Be respectful and constructive. This project aims to help developers build rhythm game tools and hackathon MVPs quickly.

## How to Contribute

- **Bug reports**: Open an issue describing the problem, steps to reproduce, and your environment (OS, Python version).
- **Feature ideas**: Open an issue with a clear description and use case.
- **Code**: Fork the repo, create a branch, make your changes, and open a pull request.

## Development Setup

1. **Clone and install**
   ```bash
   git clone https://github.com/pixelead0/beat-sense.git
   cd beat-sense
   ./setup.sh
   ```

2. **Backend** (Python/FastAPI)
   - Requires Python 3.8+
   - Dependencies: `pip install -r backend/requirements.txt`
   - Run: `./start_server.sh` or `cd backend && uvicorn main:app --reload`

3. **Frontend**
   - **Simple (static)**: Serve `frontend/index.html` or run `cd frontend && python3 -m http.server 8080`
   - **Vue (optional)**: `cd frontend && npm install && npm run dev`
   - See [docs/INSTALL.md](docs/INSTALL.md) and [frontend/README.md](frontend/README.md) for details.

## Project Guidelines

- **MIR / audio**: Prefer existing algorithms (librosa, scipy). No custom ML training in this repo.
- **Output format**: Keep the standard JSON shape (`bpm`, `beats`, `onsets`, `peaks`, `duration`) for compatibility.
- **Docs**: Update [README.md](README.md), [docs/](docs/), or [CLAUDE.md](CLAUDE.md) when adding features.
- **Style**: Use clear names and minimal dependencies; the project targets fast prototyping.

## Pull Request Process

1. Create a branch from `main` (e.g. `fix/audio-error`, `feature/export-fnf`).
2. Ensure existing behavior still works (run backend, try the API or frontend).
3. Keep commits focused; reference any related issues.
4. Open a PR with a short description. Maintainers will review when possible.

## Documentation

- [README.md](README.md) – Overview and quick start
- [docs/](docs/) – API, architecture, install, visualizers
- [CLAUDE.md](CLAUDE.md) – Guidelines for AI-assisted development

Thank you for contributing.
