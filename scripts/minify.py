#!/usr/bin/env python3
"""Zero-dependency CSS and safe JS minifier for Personal Archive Studio."""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
DIST = PUBLIC / "dist"

CSS_FILES = ["home.css", "books.css", "records.css", "auth.css", "dashboard.css", "annotate.css", "mobile.css"]
JS_FILES = ["device-scanner.js", "auth.js", "dashboard.js", "ink-ridges.js", "home.js", "books.js", "records.js", "mobile.js", "app.js", "annotate.js"]


def minify_css(css: str) -> str:
    css = re.sub(r"/\*[\s\S]*?\*/", "", css)
    css = re.sub(r"\s+", " ", css)
    css = re.sub(r"\s*([{}:;,>+~])\s*", r"\1", css)
    css = css.replace(";}", "}")
    return css.strip()


def minify_js_safe(code: str) -> str:
    """Strip comments and redundant whitespace while preserving strings, template literals, and regexes."""
    out = []
    i = 0
    n = len(code)
    prev_sig = ""

    def last_significant_char():
        return prev_sig

    while i < n:
        ch = code[i]

        # String or template literal
        if ch in ("'", '"', "`"):
            quote = ch
            start = i
            i += 1
            while i < n:
                c = code[i]
                if c == "\\":
                    i += 2
                    continue
                if c == quote:
                    i += 1
                    break
                i += 1
            seg = code[start:i]
            out.append(seg)
            prev_sig = quote
            continue

        # Comments
        if ch == "/" and i + 1 < n:
            nxt = code[i + 1]
            if nxt == "/":
                i += 2
                while i < n and code[i] != "\n":
                    i += 1
                continue
            if nxt == "*":
                i += 2
                while i + 1 < n and not (code[i] == "*" and code[i + 1] == "/"):
                    i += 1
                i += 2
                continue
            # Potential regex literal
            if prev_sig in ("", "(", "[", "{", ",", ";", "=", ":", "!", "&", "|", "?", "+", "-", "*", "%", "<", ">", "~", "^", "\n"):
                start = i
                i += 1
                in_class = False
                while i < n:
                    c = code[i]
                    if c == "\\":
                        i += 2
                        continue
                    if c == "[":
                        in_class = True
                    elif c == "]" and in_class:
                        in_class = False
                    elif c == "/" and not in_class:
                        i += 1
                        while i < n and code[i].isalpha():
                            i += 1
                        break
                    elif c == "\n":
                        break
                    i += 1
                out.append(code[start:i])
                prev_sig = "/"
                continue

        # Collapse horizontal whitespace
        if ch in (" ", "\t", "\r"):
            i += 1
            while i < n and code[i] in (" ", "\t", "\r"):
                i += 1
            if out and out[-1] and out[-1][-1] not in ("\n", " "):
                # Only keep a single space if adjacent chars are identifier/number/quote-like
                next_ch = code[i] if i < n else ""
                prev_ch = out[-1][-1]
                if (prev_ch.isalnum() or prev_ch in "_$") and (next_ch.isalnum() or next_ch in "_$"):
                    out.append(" ")
            continue

        # Collapse multiple newlines
        if ch == "\n":
            i += 1
            while i < n and code[i] in (" ", "\t", "\r", "\n"):
                i += 1
            if out and out[-1] not in ("\n", ";", "{", "}", ",", "("):
                out.append("\n")
                prev_sig = "\n"
            continue

        out.append(ch)
        prev_sig = ch
        i += 1

    return "".join(out).strip()


def main():
    DIST.mkdir(parents=True, exist_ok=True)
    before_total = 0
    after_total = 0

    for name in CSS_FILES:
        src = PUBLIC / name
        if not src.exists():
            continue
        raw = src.read_text(encoding="utf-8")
        minified = minify_css(raw)
        dst = DIST / name.replace(".css", ".min.css")
        dst.write_text(minified, encoding="utf-8")
        before_total += len(raw.encode("utf-8"))
        after_total += len(minified.encode("utf-8"))
        print(f"{name}: {len(raw)/1024:.1f} KB -> {len(minified)/1024:.1f} KB")

    for name in JS_FILES:
        src = PUBLIC / name
        if not src.exists():
            continue
        raw = src.read_text(encoding="utf-8")
        minified = minify_js_safe(raw)
        dst = DIST / name.replace(".js", ".min.js")
        dst.write_text(minified, encoding="utf-8")
        before_total += len(raw.encode("utf-8"))
        after_total += len(minified.encode("utf-8"))
        print(f"{name}: {len(raw)/1024:.1f} KB -> {len(minified)/1024:.1f} KB")

    print(f"CSS+JS TOTAL: {before_total/1024:.1f} KB -> {after_total/1024:.1f} KB")


if __name__ == "__main__":
    main()
