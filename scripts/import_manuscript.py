#!/usr/bin/env python3
"""Parse the-twelve-windows-complete-merged-manuscript.txt and populate all 12 books."""

import json
import re
from pathlib import Path

MANUSCRIPT_PATH = Path(r"c:\Users\ajays\Downloads\the-twelve-windows-complete-merged-manuscript.txt")
ROOT = Path(__file__).resolve().parent.parent
POSTS_DIR = ROOT / "posts"
BOOKS_JS = ROOT / "public" / "books.js"
SCHEMA_SQL = ROOT / "supabase" / "schema.sql"
UPDATE_SQL = ROOT / "supabase" / "update_stories.sql"

BOOK_MAP = [
    (1, "happiness", "The Sunlit Almanac", 1958),
    (2, "sorrow", "Letters to the Rain", 1962),
    (3, "lessons", "Notes on Walking Alone", 1964),
    (4, "courage", "The Iron Crossing", 1966),
    (5, "solitude", "Winter Conservatory", 1969),
    (6, "wonder", "Atlas of Small Miracles", 1971),
    (7, "memory", "Salt & Aperture", 1973),
    (8, "patience", "The Slow Meridian", 1975),
    (9, "forgiveness", "Open Windows", 1978),
    (10, "ambition", "Climbing Glass", 1981),
    (11, "silence", "Noon in Ashes", 1985),
    (12, "gratitude", "Golden Hour Tapes", 1989),
]


def parse_manuscript(text: str):
    # Split on the 60-equals divider headers:
    # ============================================================
    # 1. THE SUNLIT ALMANAC — HAPPINESS (1958)
    # ============================================================
    pattern = re.compile(
        r"={20,}\r?\n(\d+)\.\s+([^\r\n]+)\r?\n={20,}\r?\n",
        re.MULTILINE,
    )
    matches = list(pattern.finditer(text))
    if len(matches) != 12:
        raise RuntimeError(f"Expected 12 book sections, found {len(matches)}")

    books = {}
    for idx, m in enumerate(matches):
        num = int(m.group(1))
        header = m.group(2).strip()
        start = m.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(text)
        body = text[start:end].strip()

        # Extract Central idea for synopsis
        ci_match = re.search(r"^Central idea:\s*(.+)$", body, re.MULTILINE)
        synopsis = ci_match.group(1).strip() if ci_match else body.split("\n\n")[0].strip()

        books[num] = {
            "num": num,
            "header": header,
            "synopsis": synopsis,
            "body": body,
        }
    return books


def sql_escape(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


def update_posts_json(books):
    updated = []
    for num, book_id, title, year in BOOK_MAP:
        p = POSTS_DIR / f"{book_id}.json"
        data = json.loads(p.read_text(encoding="utf-8"))
        assert data["id"] == book_id, f"ID mismatch in {p}"
        data["synopsis"] = books[num]["synopsis"]
        data["body"] = books[num]["body"]
        p.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        updated.append((book_id, len(data["body"])))
    return updated


def update_books_js(books):
    content = BOOKS_JS.read_text(encoding="utf-8")
    for num, book_id, title, year in BOOK_MAP:
        synopsis_js = json.dumps(books[num]["synopsis"], ensure_ascii=False)
        body_js = json.dumps(books[num]["body"], ensure_ascii=False)

        # Replace synopsis and body inside the matching id block in DEFAULT_POSTS
        block_pat = re.compile(
            r"(id:\s*'" + re.escape(book_id) + r"'[\s\S]*?)"
            r"(synopsis:\s*['\"`][\s\S]*?['\"`],\s*\r?\n\s*)"
            r"(body:\s*['\"`][\s\S]*?['\"`],)",
            re.MULTILINE,
        )
        m = block_pat.search(content)
        if not m:
            raise RuntimeError(f"Could not find DEFAULT_POSTS block for {book_id} in public/books.js")
        replacement = f"{m.group(1)}synopsis: {synopsis_js},\n      body: {body_js},"
        content = content[: m.start()] + replacement + content[m.end() :]

    BOOKS_JS.write_text(content, encoding="utf-8")


def write_update_sql(books):
    lines = [
        "-- ============================================================================",
        "-- Update all 12 stories with the complete Twelve Windows manuscript",
        "-- Run this in Supabase Dashboard -> SQL Editor",
        "-- ============================================================================",
        "",
    ]
    for num, book_id, title, year in BOOK_MAP:
        syn = sql_escape(books[num]["synopsis"])
        bod = sql_escape(books[num]["body"])
        lines.append(
            f"update public.stories\n"
            f"set synopsis = {syn},\n"
            f"    body = {bod},\n"
            f"    updated_at = now()\n"
            f"where id = '{book_id}';\n"
        )
    UPDATE_SQL.write_text("\n".join(lines), encoding="utf-8")


def update_schema_sql(books):
    content = SCHEMA_SQL.read_text(encoding="utf-8")
    # Update on conflict (id) do nothing -> do update so re-running schema.sql updates content too
    old_conflict = "on conflict (id) do nothing;"
    new_conflict = (
        "on conflict (id) do update set\n"
        "  synopsis = excluded.synopsis,\n"
        "  body = excluded.body,\n"
        "  updated_at = now();"
    )
    if old_conflict in content:
        content = content.replace(old_conflict, new_conflict)

    # Also update each book's synopsis and body in the VALUES list of schema.sql
    for num, book_id, title, year in BOOK_MAP:
        syn_sql = sql_escape(books[num]["synopsis"])
        bod_sql = sql_escape(books[num]["body"])
        # Match tuple starting with ('<book_id>',
        pat = re.compile(
            r"(\(\s*'" + re.escape(book_id) + r"',[\s\S]*?,\s*\r?\n\s*)"
            r"('(?:[^']|'')*'),\s*\r?\n\s*"
            r"(E?'(?:[^'\\]|\\.|'')*'),\s*\r?\n\s*"
            r"('\[)",
            re.MULTILINE,
        )
        m = pat.search(content)
        if not m:
            raise RuntimeError(f"Could not find seed tuple for {book_id} in supabase/schema.sql")
        replacement = f"{m.group(1)}{syn_sql},\n  {bod_sql},\n  {m.group(4)}"
        content = content[: m.start()] + replacement + content[m.end() :]

    SCHEMA_SQL.write_text(content, encoding="utf-8")


def main():
    raw = MANUSCRIPT_PATH.read_text(encoding="utf-8")
    books = parse_manuscript(raw)
    updated_json = update_posts_json(books)
    update_books_js(books)
    write_update_sql(books)
    update_schema_sql(books)

    print("Successfully updated all 12 books:")
    for book_id, length in updated_json:
        print(f"  - {book_id}: {length} chars")


if __name__ == "__main__":
    main()
