# Example music

Sample tracker modules live in a **GitHub Release**, not in git.

```bash
make samples
```

That downloads [`samples-v1`](https://github.com/pixelead0/beat-sense/releases/tag/samples-v1) into `examples/audio/` (`Group/track.mod` layout expected by `/library`).

- Direct zip: https://github.com/pixelead0/beat-sense/releases/download/samples-v1/beat-sense-samples.zip
- Override with a larger local archive: `make dev MUSIC_DIR=/path/to/chiptunes`
