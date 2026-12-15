# Personal Archive Studio

Local zero-dependency HTTP server and media/blog archive for Leon Vasari's 3D VHS/Book Shelf and Record Wall.

## Requirements

- Python 3.12+ (no external packages required)

## Quick Start

```bash
python server.py
```

By default the server listens on `http://127.0.0.1:3456`. You can override the port or host:

```bash
python server.py --port 3456 --host 127.0.0.1
```

## Directory Layout

- `server.py` — Zero-dependency HTTP server (`ThreadingHTTPServer`) with Range support and JSON/media APIs.
- `public/` — Frontend static assets (`index.html`, `app.js`, `books.*`, `records.*`).
- `posts/` — Individual JSON files per blog/film entry (auto-seeded with 12 Leon Vasari entries if empty).
- `media/audio/` — Local audio files (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.flac`).
- `media/video/` — Local video files (`.mp4`, `.webm`, `.mov`).
- `media/manifest.json` — Persisted record-to-media assignments.

## API Contract

- `GET /` — Serves `public/index.html` (and static files under `public/`).
- `GET /media/audio/<file>` & `GET /media/video/<file>` — Streams media with `Accept-Ranges: bytes` and `206 Partial Content` support.
- `GET /api/posts` — Returns all posts from `posts/*.json` (seeds 12 default entries if `posts/` is empty).
- `POST /api/posts` — Creates a new post JSON file in `posts/` and returns `201 Created`.
- `PUT /api/posts/<id>` — Updates an existing post (`title`, `romaji`, `kanji`, `year`, `genre`, `minutes`, `synopsis`, `body`, `tags`, `mediaFile`).
- `DELETE /api/posts/<id>` — Deletes a user-created post (`403` for default seed entries).
- `GET /api/media` — Scans `media/audio/` and `media/video/`, returning `{ audio, video, assignments }`.
- `POST /api/media/assign` — Saves `{ recordId, mediaUrl, mediaType }` into `media/manifest.json`.
- `POST /api/media/upload` — Accepts `multipart/form-data`, JSON base64 (`{ filename, data }`), or raw binary (`X-Filename` header / `?filename=` query) to save audio/video files.
