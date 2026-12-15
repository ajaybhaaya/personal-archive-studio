#!/usr/bin/env python3
"""Zero-dependency local HTTP server for Personal Archive Studio."""

import argparse
import base64
import json
import mimetypes
import os
import re
import sys
import uuid
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
POSTS_DIR = BASE_DIR / "posts"
MEDIA_DIR = BASE_DIR / "media"
AUDIO_DIR = MEDIA_DIR / "audio"
VIDEO_DIR = MEDIA_DIR / "video"
MANIFEST_PATH = MEDIA_DIR / "manifest.json"

AUDIO_EXTS = {".mp3", ".wav", ".ogg", ".m4a", ".flac"}
VIDEO_EXTS = {".mp4", ".webm", ".mov"}

MEDIA_MIME_TYPES = {
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".m4a": "audio/mp4",
    ".flac": "audio/flac",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
}

STATIC_MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
}

DEFAULT_POSTS = [
    {
        "id": "happiness",
        "order": 1,
        "cropKey": "happiness",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/happiness.jpg",
        "palette": ["#F2B705", "#17181C", "#1F3FB0"],
        "title": "The Sunlit Almanac",
        "romaji": "CHAPTER 01 / HAPPINESS",
        "kanji": "",
        "year": 1958,
        "decade": "1950s",
        "genre": "Happiness",
        "minutes": 104,
        "synopsis": "A field guide to ordinary joy: citrus mornings, open windows, and the unhurried warmth of shared tables.",
        "body": "Happiness rarely arrives as a grand announcement; it gathers in small, repeated rituals—sunlight across a kitchen floor, a kettle whistling, an afternoon with nowhere to rush.\n\nThis volume collects notes on cultivating lightness without ignoring the weight of the world.",
        "tags": ["Happiness", "Joy", "Light"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "sorrow",
        "order": 2,
        "cropKey": "sorrow",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/sorrow.jpg",
        "palette": ["#2E4A62", "#EDEBE6", "#9BAEC8"],
        "title": "Letters to the Rain",
        "romaji": "CHAPTER 02 / SORROW",
        "kanji": "",
        "year": 1962,
        "decade": "1960s",
        "genre": "Sorrow",
        "minutes": 97,
        "synopsis": "Quiet correspondence written beside coastal windows during long seasons of grief and remembrance.",
        "body": "Sorrow asks for patience rather than solutions. When the tide pulls back, it leaves behind the true outline of what mattered.\n\nThese pages hold space for loss, tenderness, and the slow work of learning to breathe through rain.",
        "tags": ["Sorrow", "Grief", "Elegy"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "lessons",
        "order": 3,
        "cropKey": "lessons",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/lessons.jpg",
        "palette": ["#2D5A3C", "#F4F2ED", "#D9A441"],
        "title": "Notes on Walking Alone",
        "romaji": "CHAPTER 03 / LIFE LESSONS",
        "kanji": "",
        "year": 1964,
        "decade": "1960s",
        "genre": "Life Lessons",
        "minutes": 121,
        "synopsis": "Hard-earned reflections on self-reliance, false turns, and reading the terrain of one's own life.",
        "body": "Every mountain trail teaches the same humility: pack lighter than you think you need, watch the weather rather than your watch, and trust the cairns left by those who walked before.\n\nA compendium of practical wisdom gathered over decades of detours.",
        "tags": ["Life Lessons", "Wisdom", "Growth"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "courage",
        "order": 4,
        "cropKey": "courage",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/courage.jpg",
        "palette": ["#C83E2B", "#F4F2ED", "#2A3B4C"],
        "title": "The Iron Crossing",
        "romaji": "CHAPTER 04 / COURAGE",
        "kanji": "",
        "year": 1966,
        "decade": "1960s",
        "genre": "Courage",
        "minutes": 109,
        "synopsis": "Stories of stepping onto narrow bridges at dawn when certainty is nowhere in sight.",
        "body": "Courage is not the absence of hesitation; it is taking the first step across the canyon while the mist still hides the far side.\n\nHere are essays on conviction, resilience, and choosing the harder, truer path.",
        "tags": ["Courage", "Resolve", "Grit"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "solitude",
        "order": 5,
        "cropKey": "solitude",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/solitude.jpg",
        "palette": ["#6B7D75", "#141414", "#D8DDD9"],
        "title": "Winter Conservatory",
        "romaji": "CHAPTER 05 / SOLITUDE",
        "kanji": "",
        "year": 1969,
        "decade": "1960s",
        "genre": "Solitude",
        "minutes": 101,
        "synopsis": "Meditations from a quiet glasshouse where stillness becomes a shelter rather than an absence.",
        "body": "Unlike loneliness, solitude is chosen space—a clear pane of glass between the noise of the street and the quiet growth of thought.\n\nWritten during a snowbound winter, this book explores how silence restores our attention.",
        "tags": ["Solitude", "Stillness", "Reflection"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "wonder",
        "order": 6,
        "cropKey": "wonder",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/wonder.jpg",
        "palette": ["#17224D", "#F4F2ED", "#E5B84B"],
        "title": "Atlas of Small Miracles",
        "romaji": "CHAPTER 06 / WONDER",
        "kanji": "",
        "year": 1971,
        "decade": "1970s",
        "genre": "Wonder",
        "minutes": 112,
        "synopsis": "An illustrated inventory of constellations, refracted prism light, and overlooked marvels.",
        "body": "To look closely at a fern frond or a winter sky is to realize the world is endlessly deeper than our routines.\n\nThis volume celebrates curiosity, awe, and the art of noticing what hides in plain sight.",
        "tags": ["Wonder", "Curiosity", "Awe"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "memory",
        "order": 7,
        "cropKey": "memory",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/memory.jpg",
        "palette": ["#7D5A44", "#F4F2ED", "#4E7B7F"],
        "title": "Salt & Aperture",
        "romaji": "CHAPTER 07 / MEMORY",
        "kanji": "",
        "year": 1973,
        "decade": "1970s",
        "genre": "Memory",
        "minutes": 96,
        "synopsis": "How photographs, sea air, and half-remembered summers shape the archive we carry inside us.",
        "body": "Memory works like silver-gelatin film: every time we revisit a moment, we develop it slightly differently in the light of who we have become.\n\nEssays on nostalgia, keepsakes, and what endures.",
        "tags": ["Memory", "Nostalgia", "Time"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "patience",
        "order": 8,
        "cropKey": "patience",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/patience.jpg",
        "palette": ["#B85D3B", "#F4F2ED", "#6E7348"],
        "title": "The Slow Meridian",
        "romaji": "CHAPTER 08 / PATIENCE",
        "kanji": "",
        "year": 1975,
        "decade": "1970s",
        "genre": "Patience",
        "minutes": 118,
        "synopsis": "Lessons from sundials, desert stone, and craft that refuses to be hurried.",
        "body": "Some things only reveal their shape at the speed of shadows moving across stone.\n\nThe Slow Meridian reflects on long horizons, steady effort, and trusting processes that take years to bloom.",
        "tags": ["Patience", "Endurance", "Calm"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "forgiveness",
        "order": 9,
        "cropKey": "forgiveness",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/forgiveness.jpg",
        "palette": ["#5B9BD5", "#141414", "#8FA88B"],
        "title": "Open Windows",
        "romaji": "CHAPTER 09 / FORGIVENESS",
        "kanji": "",
        "year": 1978,
        "decade": "1970s",
        "genre": "Forgiveness",
        "minutes": 127,
        "synopsis": "On unlatching old shutters, letting stale air out, and making room for grace.",
        "body": "Forgiveness is not forgetting what happened; it is refusing to let yesterday lock every window in the house.\n\nA gentle exploration of release, reconciliation, and beginning again.",
        "tags": ["Forgiveness", "Grace", "Release"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "ambition",
        "order": 10,
        "cropKey": "ambition",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/ambition.jpg",
        "palette": ["#1F3FB0", "#F4F2ED", "#C93B3B"],
        "title": "Climbing Glass",
        "romaji": "CHAPTER 10 / AMBITION",
        "kanji": "",
        "year": 1981,
        "decade": "1980s",
        "genre": "Ambition",
        "minutes": 99,
        "synopsis": "Building toward high horizons without losing sight of the ground beneath your feet.",
        "body": "Ambition at its best is a form of craftsmanship—the desire to see how far your hands and mind can reach when tested against real resistance.\n\nNotes on discipline, craft, and purposeful striving.",
        "tags": ["Ambition", "Drive", "Horizon"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "silence",
        "order": 11,
        "cropKey": "silence",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/silence.jpg",
        "palette": ["#5A5854", "#F4F2ED", "#B5653B"],
        "title": "Noon in Ashes",
        "romaji": "CHAPTER 11 / SILENCE",
        "kanji": "",
        "year": 1985,
        "decade": "1980s",
        "genre": "Silence",
        "minutes": 103,
        "synopsis": "Listening to the vast quiet between words in an age of constant noise.",
        "body": "When everything around us competes to be heard, silence becomes an act of clarity.\n\nThis book studies pauses, empty rooms, and the quiet presence that makes real listening possible.",
        "tags": ["Silence", "Presence", "Clarity"],
        "mediaFile": "",
        "isDefault": True,
    },
    {
        "id": "gratitude",
        "order": 12,
        "cropKey": "gratitude",
        "coverUrl": "https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/gratitude.jpg",
        "palette": ["#D98A2B", "#F4F2ED", "#6E2535"],
        "title": "Golden Hour Tapes",
        "romaji": "CHAPTER 12 / GRATITUDE",
        "kanji": "",
        "year": 1989,
        "decade": "1980s",
        "genre": "Gratitude",
        "minutes": 114,
        "synopsis": "Evening recordings of thankfulness—honoring the friends, teachers, and ordinary days that carried us here.",
        "body": "Gratitude turns what we already have into enough. Recorded at dusk over autumn leaves and warm tea, these closing pages gather the threads of every earlier volume.\n\nA final note of thanks for the journey.",
        "tags": ["Gratitude", "Warmth", "Archive"],
        "mediaFile": "",
        "isDefault": True,
    },
]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def ensure_directories() -> None:
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    POSTS_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    VIDEO_DIR.mkdir(parents=True, exist_ok=True)
    if not MANIFEST_PATH.exists():
        MANIFEST_PATH.write_text(json.dumps({"assignments": {}}, indent=2) + "\n", encoding="utf-8")


def seed_default_posts_if_empty() -> None:
    ensure_directories()
    existing = list(POSTS_DIR.glob("*.json"))
    if existing:
        return
    now = utc_now_iso()
    for item in DEFAULT_POSTS:
        post = dict(item)
        post.setdefault("createdAt", now)
        post.setdefault("updatedAt", now)
        post_path = POSTS_DIR / f"{post['id']}.json"
        post_path.write_text(json.dumps(post, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def sanitize_id(raw_id: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "-", (raw_id or "").strip().lower()).strip("-_")
    return cleaned[:80]


def sanitize_filename(raw_name: str) -> str:
    base = Path(unquote(raw_name or "")).name
    base = re.sub(r'[<>:"/\\|?*\x00-\x1f]+', "_", base).strip()
    return base


def compute_decade(year_val) -> str:
    try:
        y = int(year_val)
        return f"{(y // 10) * 10}s"
    except (TypeError, ValueError):
        return "1980s"


def read_all_posts() -> list:
    seed_default_posts_if_empty()
    posts = []
    for path in POSTS_DIR.glob("*.json"):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                data.setdefault("id", path.stem)
                posts.append(data)
        except (OSError, json.JSONDecodeError):
            continue
    posts.sort(key=lambda p: (int(p.get("order", 9999)), int(p.get("year", 9999)), str(p.get("createdAt", "")), str(p.get("id", ""))))
    return posts


def load_manifest() -> dict:
    ensure_directories()
    try:
        data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        if isinstance(data, dict) and isinstance(data.get("assignments"), dict):
            return data
    except (OSError, json.JSONDecodeError):
        pass
    return {"assignments": {}}


def save_manifest(data: dict) -> None:
    ensure_directories()
    MANIFEST_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def scan_media() -> dict:
    ensure_directories()
    audio_files = []
    for p in sorted(AUDIO_DIR.iterdir(), key=lambda x: x.name.lower()):
        if p.is_file() and p.suffix.lower() in AUDIO_EXTS:
            stat = p.stat()
            audio_files.append({
                "name": p.stem,
                "filename": p.name,
                "url": f"/media/audio/{p.name}",
                "size": stat.st_size,
                "ext": p.suffix.lower(),
                "type": "audio",
                "modifiedAt": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
            })

    video_files = []
    for p in sorted(VIDEO_DIR.iterdir(), key=lambda x: x.name.lower()):
        if p.is_file() and p.suffix.lower() in VIDEO_EXTS:
            stat = p.stat()
            video_files.append({
                "name": p.stem,
                "filename": p.name,
                "url": f"/media/video/{p.name}",
                "size": stat.st_size,
                "ext": p.suffix.lower(),
                "type": "video",
                "modifiedAt": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
            })

    manifest = load_manifest()
    return {
        "audio": audio_files,
        "video": video_files,
        "assignments": manifest.get("assignments", {}),
    }


def parse_multipart_form(body: bytes, content_type: str):
    """Parse multipart/form-data without deprecated cgi module."""
    m = re.search(r'boundary=(?:"([^"]+)"|([^;\s]+))', content_type, re.IGNORECASE)
    if not m:
        return None, None
    boundary = (m.group(1) or m.group(2)).encode("utf-8")
    delimiter = b"--" + boundary
    parts = body.split(delimiter)
    for part in parts[1:]:
        if part.startswith(b"--"):
            break
        if part.startswith(b"\r\n"):
            part = part[2:]
        header_end = part.find(b"\r\n\r\n")
        if header_end == -1:
            continue
        raw_headers = part[:header_end].decode("utf-8", errors="replace")
        payload = part[header_end + 4 :]
        if payload.endswith(b"\r\n"):
            payload = payload[:-2]
        disp_match = re.search(r'filename="([^"]+)"', raw_headers, re.IGNORECASE)
        if disp_match:
            return disp_match.group(1), payload
    return None, None


class ArchiveHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args) -> None:
        sys.stdout.write(f"[{self.log_date_time_string()}] {format % args}\n")
        sys.stdout.flush()

    def _send_cors_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, HEAD")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Range, X-Filename, X-Media-Type")

    def _send_json(self, status: int, payload) -> None:
        raw = (json.dumps(payload, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(raw)

    def _read_body(self) -> bytes:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return b""
        return self.rfile.read(length)

    def _read_json_body(self):
        raw = self._read_body()
        if not raw:
            return {}
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self._send_cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_HEAD(self) -> None:
        self.do_GET()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path == "/api/posts":
            self._send_json(HTTPStatus.OK, read_all_posts())
            return

        if path == "/api/media":
            self._send_json(HTTPStatus.OK, scan_media())
            return

        if path.startswith("/media/audio/"):
            rel = path[len("/media/audio/") :]
            self._serve_media_file(AUDIO_DIR, rel)
            return

        if path.startswith("/media/video/"):
            rel = path[len("/media/video/") :]
            self._serve_media_file(VIDEO_DIR, rel)
            return

        # Static files under public/
        if path == "/" or path == "":
            target = PUBLIC_DIR / "index.html"
        else:
            rel_path = path.lstrip("/")
            if rel_path.startswith("public/"):
                rel_path = rel_path[len("public/") :]
            target = (PUBLIC_DIR / rel_path).resolve()
            if PUBLIC_DIR.resolve() not in target.parents and target != PUBLIC_DIR.resolve():
                self._send_json(HTTPStatus.FORBIDDEN, {"error": "Forbidden"})
                return
            if target.is_dir():
                target = target / "index.html"

        self._serve_static_file(target)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path == "/api/posts":
            self._handle_create_post()
            return

        if path == "/api/media/assign":
            self._handle_media_assign()
            return

        if path == "/api/media/upload":
            self._handle_media_upload(parsed.query)
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found"})

    def do_PUT(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path.startswith("/api/posts/"):
            post_id = sanitize_id(path[len("/api/posts/") :])
            self._handle_update_post(post_id)
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found"})

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path.startswith("/api/posts/"):
            post_id = sanitize_id(path[len("/api/posts/") :])
            self._handle_delete_post(post_id)
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found"})

    def _serve_static_file(self, target: Path) -> None:
        if not target.exists() or not target.is_file():
            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"File not found: {target.name}"})
            return

        ext = target.suffix.lower()
        mime = STATIC_MIME_TYPES.get(ext) or mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        data = target.read_bytes()
        self.send_response(HTTPStatus.OK)
        self._send_cors_headers()
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def _serve_media_file(self, base_dir: Path, rel_name: str) -> None:
        filename = sanitize_filename(rel_name)
        if not filename:
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Media file not found"})
            return

        target = (base_dir / filename).resolve()
        if base_dir.resolve() not in target.parents or not target.exists() or not target.is_file():
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Media file not found"})
            return

        file_size = target.stat().st_size
        ext = target.suffix.lower()
        mime = MEDIA_MIME_TYPES.get(ext) or mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        range_header = self.headers.get("Range")

        if range_header:
            match = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
            if not match:
                self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                self._send_cors_headers()
                self.send_header("Content-Range", f"bytes */{file_size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return

            start_str, end_str = match.groups()
            if start_str == "" and end_str == "":
                start, end = 0, file_size - 1
            elif start_str == "":
                suffix_len = int(end_str)
                start = max(0, file_size - suffix_len)
                end = file_size - 1
            else:
                start = int(start_str)
                end = int(end_str) if end_str else file_size - 1

            if start >= file_size or end < start or start < 0:
                self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                self._send_cors_headers()
                self.send_header("Content-Range", f"bytes */{file_size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return

            end = min(end, file_size - 1)
            chunk_len = (end - start) + 1

            self.send_response(HTTPStatus.PARTIAL_CONTENT)
            self._send_cors_headers()
            self.send_header("Content-Type", mime)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
            self.send_header("Content-Length", str(chunk_len))
            self.end_headers()

            if self.command != "HEAD":
                with target.open("rb") as f:
                    f.seek(start)
                    remaining = chunk_len
                    while remaining > 0:
                        buf = f.read(min(65536, remaining))
                        if not buf:
                            break
                        self.wfile.write(buf)
                        remaining -= len(buf)
            return

        # Full response
        self.send_response(HTTPStatus.OK)
        self._send_cors_headers()
        self.send_header("Content-Type", mime)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(file_size))
        self.end_headers()
        if self.command != "HEAD":
            with target.open("rb") as f:
                while True:
                    buf = f.read(65536)
                    if not buf:
                        break
                    self.wfile.write(buf)

    def _handle_create_post(self) -> None:
        try:
            body = self._read_json_body()
        except (ValueError, json.JSONDecodeError):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body"})
            return

        title = str(body.get("title") or "Untitled Entry").strip()
        raw_id = body.get("id") or f"{sanitize_id(title) or 'entry'}-{uuid.uuid4().hex[:6]}"
        post_id = sanitize_id(raw_id) or f"entry-{uuid.uuid4().hex[:6]}"
        post_path = POSTS_DIR / f"{post_id}.json"
        if post_path.exists():
            post_id = f"{post_id}-{uuid.uuid4().hex[:4]}"
            post_path = POSTS_DIR / f"{post_id}.json"

        year = body.get("year", 1989)
        try:
            year = int(year)
        except (TypeError, ValueError):
            year = 1989

        now = utc_now_iso()
        tags = body.get("tags", [])
        if isinstance(tags, str):
            tags = [t.strip() for t in tags.split(",") if t.strip()]

        post = {
            "id": post_id,
            "order": int(body.get("order", 1000)),
            "title": title,
            "romaji": str(body.get("romaji") or "").strip(),
            "kanji": str(body.get("kanji") or "").strip(),
            "year": year,
            "decade": str(body.get("decade") or compute_decade(year)),
            "genre": str(body.get("genre") or "Archive Note").strip(),
            "minutes": int(body.get("minutes") or 0) if str(body.get("minutes", "")).isdigit() else body.get("minutes", 0),
            "synopsis": str(body.get("synopsis") or "").strip(),
            "body": str(body.get("body") or "").strip(),
            "tags": tags if isinstance(tags, list) else [],
            "mediaFile": str(body.get("mediaFile") or "").strip(),
            "isDefault": False,
            "createdAt": now,
            "updatedAt": now,
        }
        post_path.write_text(json.dumps(post, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        self._send_json(HTTPStatus.CREATED, post)

    def _handle_update_post(self, post_id: str) -> None:
        if not post_id:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Missing post id"})
            return

        post_path = POSTS_DIR / f"{post_id}.json"
        if not post_path.exists():
            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Post '{post_id}' not found"})
            return

        try:
            updates = self._read_json_body()
            existing = json.loads(post_path.read_text(encoding="utf-8"))
        except (ValueError, json.JSONDecodeError, OSError):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body"})
            return

        editable_fields = ("title", "romaji", "kanji", "year", "genre", "minutes", "synopsis", "body", "tags", "mediaFile")
        for field in editable_fields:
            if field in updates:
                val = updates[field]
                if field == "tags" and isinstance(val, str):
                    val = [t.strip() for t in val.split(",") if t.strip()]
                elif field == "year":
                    try:
                        val = int(val)
                        existing["decade"] = compute_decade(val)
                    except (TypeError, ValueError):
                        pass
                existing[field] = val

        if "decade" in updates and updates["decade"]:
            existing["decade"] = str(updates["decade"])
        existing["updatedAt"] = utc_now_iso()

        post_path.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        self._send_json(HTTPStatus.OK, existing)

    def _handle_delete_post(self, post_id: str) -> None:
        if not post_id:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Missing post id"})
            return

        post_path = POSTS_DIR / f"{post_id}.json"
        if not post_path.exists():
            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Post '{post_id}' not found"})
            return

        try:
            existing = json.loads(post_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            existing = {}

        if existing.get("isDefault") is True:
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "Cannot delete default seed post"})
            return

        post_path.unlink()
        self._send_json(HTTPStatus.OK, {"deleted": True, "id": post_id})

    def _handle_media_assign(self) -> None:
        try:
            body = self._read_json_body()
        except (ValueError, json.JSONDecodeError):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body"})
            return

        record_id = str(body.get("recordId") or "").strip()
        if not record_id:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "recordId is required"})
            return

        media_url = str(body.get("mediaUrl") or "").strip()
        media_type = str(body.get("mediaType") or "").strip().lower()

        manifest = load_manifest()
        assignments = manifest.setdefault("assignments", {})
        if not media_url:
            assignments.pop(record_id, None)
        else:
            if not media_type:
                media_type = "video" if "/media/video/" in media_url else "audio"
            assignments[record_id] = {
                "recordId": record_id,
                "mediaUrl": media_url,
                "mediaType": media_type,
                "updatedAt": utc_now_iso(),
            }

        save_manifest(manifest)
        self._send_json(HTTPStatus.OK, {"ok": True, "assignments": assignments})

    def _handle_media_upload(self, query_string: str) -> None:
        content_type = self.headers.get("Content-Type", "")
        raw_body = self._read_body()
        if not raw_body:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Empty upload body"})
            return

        qs = parse_qs(query_string)
        filename = ""
        file_bytes = b""

        if "multipart/form-data" in content_type.lower():
            parsed_name, parsed_bytes = parse_multipart_form(raw_body, content_type)
            if not parsed_name or parsed_bytes is None:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Could not parse multipart file"})
                return
            filename = sanitize_filename(parsed_name)
            file_bytes = parsed_bytes
        elif "application/json" in content_type.lower():
            try:
                data = json.loads(raw_body.decode("utf-8"))
            except (ValueError, json.JSONDecodeError):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON upload payload"})
                return
            filename = sanitize_filename(data.get("filename") or data.get("name") or "")
            b64_str = str(data.get("data") or data.get("content") or "")
            if "," in b64_str and b64_str.startswith("data:"):
                b64_str = b64_str.split(",", 1)[1]
            try:
                file_bytes = base64.b64decode(b64_str)
            except Exception:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid base64 payload"})
                return
        else:
            # Raw binary upload
            raw_name = self.headers.get("X-Filename") or (qs.get("filename", [""])[0])
            filename = sanitize_filename(raw_name)
            file_bytes = raw_body

        if not filename:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Filename is required"})
            return

        ext = Path(filename).suffix.lower()
        if ext in AUDIO_EXTS:
            dest_dir = AUDIO_DIR
            media_type = "audio"
        elif ext in VIDEO_EXTS:
            dest_dir = VIDEO_DIR
            media_type = "video"
        else:
            allowed = sorted(AUDIO_EXTS | VIDEO_EXTS)
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": f"Unsupported file type '{ext}'. Allowed: {', '.join(allowed)}"})
            return

        dest_path = dest_dir / filename
        dest_path.write_bytes(file_bytes)
        stat = dest_path.stat()
        file_info = {
            "name": dest_path.stem,
            "filename": dest_path.name,
            "url": f"/media/{media_type}/{dest_path.name}",
            "size": stat.st_size,
            "ext": ext,
            "type": media_type,
            "modifiedAt": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        }
        self._send_json(HTTPStatus.CREATED, {"ok": True, "file": file_info})


def main() -> None:
    parser = argparse.ArgumentParser(description="Personal Archive Studio local server")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "3456")), help="Port to listen on (default: 3456)")
    parser.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"), help="Host to bind (default: 127.0.0.1)")
    args = parser.parse_args()

    seed_default_posts_if_empty()
    server = ThreadingHTTPServer((args.host, args.port), ArchiveHandler)
    print(f"Personal Archive Studio running at http://{args.host}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        server.server_close()


if __name__ == "__main__":
    main()
