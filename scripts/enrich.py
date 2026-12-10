#!/usr/bin/env python3
"""Додає до лекцій блок «Відео · Практикум · Джерела».

Специфікації лежать у scripts/enrich/*.json (один файл — одна лекція):
{
  "file": "courses/.../lectures/01-....md",
  "videos": [{"id": "YouTubeID", "title": "...", "author": "...", "lang": "англ.", "note": "..."}],
  "practice": ["завдання 1", "..."],
  "sources": [{"title": "...", "url": "https://...", "note": "..."}]
}
Кожен ID відео перевіряється через YouTube oEmbed — неіснуючі ролики не потрапляють на сайт.
Блок обгорнутий маркерами <!-- rv:extra --> ... <!-- /rv:extra -->, тож скрипт можна запускати повторно.
"""
import json
import re
import sys
import urllib.request
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
SPECS = Path(__file__).resolve().parent / "enrich"
ANCHORS = ["## Контрольні питання", "## Питання для самоконтролю", "## Перевірте себе",
           "## Назад", "## Далі", "## Література"]
_cache: dict[str, dict | None] = {}


def oembed(vid: str) -> dict | None:
    if vid not in _cache:
        url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={vid}&format=json"
        try:
            with urllib.request.urlopen(url, timeout=15) as r:
                _cache[vid] = json.load(r)
        except Exception:
            _cache[vid] = None
    return _cache[vid]


def block(spec: dict) -> str:
    out = ["<!-- rv:extra -->", ""]
    vids = []
    for v in spec.get("videos", []):
        meta = oembed(v["id"])
        if not meta:
            print(f"  ! відео {v['id']} не знайдено — пропущено", file=sys.stderr)
            continue
        vids.append((v, meta))
    if vids:
        out += ["## Відео до лекції", ""]
        for v, meta in vids:
            title = v.get("title") or meta["title"]
            author = v.get("author") or meta["author_name"]
            lang = f" · {v['lang']}" if v.get("lang") else ""
            note = f" — {escape(v['note'])}" if v.get("note") else ""
            out += [
                '<figure class="rv-video">',
                f'<iframe src="https://www.youtube-nocookie.com/embed/{v["id"]}" title="{escape(title)}" '
                'loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" '
                "allowfullscreen></iframe>",
                f"<figcaption><b>{escape(title)}</b> · {escape(author)}{lang}{note} · "
                f'<a href="https://www.youtube.com/watch?v={v["id"]}">YouTube</a></figcaption>',
                "</figure>",
                "",
            ]
    if spec.get("practice"):
        out += ["## Практикум", "", "> [!practice] Спробуйте самі"]
        for i, p in enumerate(spec["practice"], 1):
            out.append(f"> {i}. {p}")
        out.append("")
    if spec.get("sources"):
        out += ["> [!sources] Джерела й що почитати далі"]
        for s in spec["sources"]:
            note = f" — {s['note']}" if s.get("note") else ""
            out.append(f"> - [{s['title']}]({s['url']}){note}")
        out.append("")
    out.append("<!-- /rv:extra -->")
    return "\n".join(out) + "\n\n"


def apply(spec: dict) -> None:
    path = CONTENT / spec["file"]
    text = path.read_text(encoding="utf-8")
    text = re.sub(r"<!-- rv:extra -->.*?<!-- /rv:extra -->\n*", "", text, flags=re.S)
    pos = len(text)
    for a in ANCHORS:
        m = re.search("^" + re.escape(a), text, flags=re.M)
        if m and m.start() < pos:
            pos = m.start()
    text = text[:pos].rstrip("\n") + "\n\n" + block(spec) + text[pos:].lstrip("\n")
    path.write_text(text.rstrip("\n") + "\n", encoding="utf-8")
    print("ok", spec["file"])


def main() -> None:
    files = sys.argv[1:] or sorted(SPECS.glob("*.json"))
    for f in files:
        apply(json.loads(Path(f).read_text(encoding="utf-8")))


if __name__ == "__main__":
    main()
