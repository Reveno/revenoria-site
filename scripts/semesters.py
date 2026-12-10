#!/usr/bin/env python3
"""Розподіл матеріалів курсів за семестрами.

Джерело: РНП 2026 (поле «Семестр», години лекцій за темами) та «Навантаження 26-27».
- Комп'ютерна схемотехніка та архітектура комп'ютерів: 3-й і 4-й семестри.
  Лекції тем 1.1–1.15 (36 год) — 3-й семестр, решта (38 год) — 4-й.
- Комп'ютерні системи та мережі: 5-й і 6-й семестри.
  Розділи 1–2 (лекції 1–12, ЛР 1–9, ПР 1–9) — 5-й семестр, розділи 3–4 — 6-й.
- Операційні системи — 5-й семестр, Web-програмування та нейромережі — 7-й.

Скрипт ідемпотентний: можна запускати повторно.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "content" / "courses"

# (тека, номер) -> семестр. Номер береться з префікса імені файлу.
SPLIT = {
    "computer-architecture": {
        "lectures": (15, 3, 4),
        "labs": (5, 3, 4),
        "practicals": (3, 3, 4),
        "assignments": (999, 3, 4),
    },
    "computer-networks": {
        "lectures": (12, 5, 6),
        "labs": (9, 5, 6),
        "practicals": (9, 5, 6),
        "classwork": (999, 5, 6),
    },
}
SINGLE = {"operating-systems": 5, "web-programming": 7, "neural-networks": 7}
YEAR = {3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4}


def semester_for(course: str, rel: str) -> int | None:
    if course in SINGLE:
        return SINGLE[course]
    parts = rel.split("/")
    if len(parts) < 2 or parts[0] not in SPLIT[course]:
        return None  # глосарій, індекс — для обох семестрів
    limit, first, second = SPLIT[course][parts[0]]
    m = re.match(r"(\d+)", parts[1])
    num = int(m.group(1)) if m else 1
    return first if num <= limit else second


def set_frontmatter(path: Path, sem: int) -> None:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        return
    end = text.index("\n---", 4)
    fm, body = text[4:end], text[end:]
    fm = re.sub(r"^semester:.*\n?", "", fm, flags=re.M).rstrip("\n")
    fm += f"\nsemester: {sem}"
    path.write_text("---\n" + fm + body, encoding="utf-8")


def split_index(course: str) -> None:
    idx = ROOT / course / "index.md"
    text = idx.read_text(encoding="utf-8")
    if "<!-- semesters -->" in text:
        return
    head, *sections = re.split(r"^## ", text, flags=re.M)
    first, second = next(iter(SPLIT[course].values()))[1:]
    buckets = {first: [], second: []}
    shared = []
    for sec in sections:
        title, _, rest = sec.partition("\n")
        items = [l for l in rest.splitlines() if l.startswith("- [[")]
        by = {first: [], second: []}
        for it in items:
            rel = re.search(r"\[\[courses/[^/]+/([^|\]]+)", it).group(1)
            s = semester_for(course, rel)
            if s is None:
                shared.append((title, items))
                break
            by[s].append(it)
        else:
            for s in by:
                if by[s]:
                    buckets[s].append((title, by[s]))
    out = [head.rstrip() + "\n\n<!-- semesters -->\n"]
    for s, secs in buckets.items():
        out.append(f"\n## {s}-й семестр · {YEAR[s]} курс\n")
        for title, items in secs:
            out.append(f"\n### {title.strip()}\n\n" + "\n".join(items) + "\n")
    for title, items in shared:
        out.append(f"\n## {title.strip()}\n\n" + "\n".join(items) + "\n")
    idx.write_text("".join(out), encoding="utf-8")


def main() -> None:
    for course_dir in sorted(ROOT.iterdir()):
        course = course_dir.name
        for md in course_dir.rglob("*.md"):
            rel = md.relative_to(course_dir).as_posix()
            if rel.endswith("index.md"):
                continue
            sem = semester_for(course, rel)
            if sem:
                set_frontmatter(md, sem)
        if course in SPLIT:
            split_index(course)
    print("ok", file=sys.stderr)


if __name__ == "__main__":
    main()
