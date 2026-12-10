#!/usr/bin/env python3
"""Build the Gods in Hiding reading site from the chapter markdown files.

Usage:  python3 site/build.py
Output: dist/  (plain static files; open dist/index.html via any static server)

The chapter files stay the source of truth. Re-run this after any revision.
Invisible markers the build understands inside a chapter:
  *Hermes*          on its own line: this section is in Hermes's voice (shows a label)
  <!-- hermes -->   this section is in Hermes's voice (no label)
  <!-- break -->    the next paragraph is where the halls fall (chapter 14)
"""
import html
import json
import math
import random
import re
import shutil
from pathlib import Path

import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from illustrations import vignette  # noqa: E402
from map import map_svg  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "part-one"
SITE = ROOT / "site"
OUT = ROOT / "dist"

BOOK_TITLE = "Gods in Hiding"
PART_TITLE = "Part One · Christmas"

# Which world each chapter belongs to. Drives the look of the page.
STRANDS = {
    1: "olympus", 2: "gospel", 3: "athens", 4: "alexandria", 5: "olympus",
    6: "gospel", 7: "athens", 8: "gospel", 9: "alexandria", 10: "olympus",
    11: "athens", 12: "alexandria", 13: "gospel", 14: "olympus", 15: "gospel",
}
PLACES = {
    "olympus": "Olympus", "gospel": "", "athens": "Athens", "alexandria": "Alexandria",
}


# ---------------------------------------------------------------- text

def smart_quotes(s: str) -> str:
    out = []
    for i, ch in enumerate(s):
        prev = s[i - 1] if i else " "
        if ch == '"':
            out.append("“" if (prev.isspace() or prev in "([—–-*/") else "”")
        elif ch == "'":
            out.append("‘" if (prev.isspace() or prev in "([—–-*“") else "’")
        else:
            out.append(ch)
    return "".join(out)


def inline(s: str) -> str:
    s = html.escape(smart_quotes(s), quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)
    return s


def parse_chapter(path: Path):
    lines = path.read_text(encoding="utf-8").splitlines()
    label = title = ""
    body = []
    for ln in lines:
        if ln.startswith("# ") and not label:
            label = ln[2:].strip()
        elif ln.startswith("## ") and not title:
            title = ln[3:].strip()
        else:
            body.append(ln)

    sections, cur = [], []
    for ln in body:
        if ln.strip() == "---":
            sections.append(cur)
            cur = []
        else:
            cur.append(ln)
    sections.append(cur)

    parsed = []
    for sec in sections:
        paras, buf = [], []
        for ln in sec + [""]:
            if ln.strip():
                buf.append(ln.strip())
            elif buf:
                paras.append(" ".join(buf))
                buf = []
        if paras:
            parsed.append(paras)
    return label, title, parsed


def render_body(num: int, sections) -> str:
    strand = STRANDS[num]
    out, p_index, break_next = [], 0, False
    for paras in sections:
        voice = "olympus" if strand == "olympus" else ""
        show_label = False
        if paras[0] == "*Hermes*":
            voice, show_label, paras = "olympus", True, paras[1:]
        elif paras[0] == "<!-- hermes -->":
            voice, paras = "olympus", paras[1:]
        if not paras:
            continue

        inset = voice == "olympus" and strand != "olympus"
        cls = "section" + (" voice-hermes" if voice else "") + (" inset" if inset else "")
        out.append(f'<section class="{cls}">')
        if show_label:
            out.append('<p class="voice-label" aria-label="Narrated by Hermes">Hermes</p>')
        for para in paras:
            if para == "<!-- break -->":
                break_next = True
                continue
            classes = []
            if re.fullmatch(r"\*[^*]+\*", para):
                classes.append("whole-italic")
            if voice and re.search(r"[Ww]rite (that|it) down", para):
                classes.append("dictation")
            if break_next:
                classes.append("break-point")
                break_next = False
            if num == 15 and para.strip() == '"Jesus."':
                classes.append("the-name")
            if para.strip() == "*End of Part One*":
                classes.append("end-mark")
            if "the-name" in classes:
                para = para.strip().strip('"')
            c = f' class="{" ".join(classes)}"' if classes else ""
            out.append(f'<p data-p="{p_index}"{c}>{inline(para)}</p>')
            p_index += 1
        out.append("</section>")
        out.append('<div class="section-break" aria-hidden="true">· · ·</div>')
    if out and out[-1].startswith('<div class="section-break"'):
        out.pop()
    return "\n".join(out)


# ---------------------------------------------------------------- ornaments

def crack_svg(levels: int = 14, seed: int = 7) -> str:
    """Hairline cracks across the stone ceiling, one group per level of damage."""
    rnd = random.Random(seed)
    groups = []
    for lvl in range(1, levels + 1):
        paths = []
        for _ in range(1 + lvl // 4):
            x = rnd.uniform(20, 980)
            y = rnd.choice([0, 200]) if rnd.random() < 0.6 else rnd.uniform(0, 200)
            pts = [(x, y)]
            ang = rnd.uniform(0, 3.14159 * 2)
            for _ in range(rnd.randint(4, 6 + lvl // 2)):
                ang += rnd.uniform(-0.9, 0.9)
                step = rnd.uniform(12, 34)
                x += step * math.cos(ang)
                y += step * math.sin(ang)
                pts.append((x, y))
                if rnd.random() < 0.25:  # small branch
                    bx, by = x + rnd.uniform(-18, 18), y + rnd.uniform(-18, 18)
                    paths.append(f"M{x:.0f} {y:.0f}L{bx:.0f} {by:.0f}")
            d = "M" + "L".join(f"{px:.0f} {py:.0f}" for px, py in pts)
            paths.append(d)
        groups.append(
            f'<g class="crack" data-level="{lvl}">'
            + "".join(f'<path d="{p}"/>' for p in paths)
            + "</g>"
        )
    return (
        '<svg class="cracks" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">'
        + "".join(groups)
        + "</svg>"
    )


def star_shadows(n: int, seed: int) -> str:
    rnd = random.Random(seed)
    stars = []
    for _ in range(n):
        x, y = rnd.randint(0, 2400), rnd.randint(0, 1400)
        a = rnd.choice([0.35, 0.5, 0.7, 0.9])
        stars.append(f"{x}px {y}px rgba(255,248,230,{a})")
    return ", ".join(stars)


def ceiling(strand: str) -> str:
    if strand != "olympus":
        return f'<div class="rule rule-{strand}" aria-hidden="true"></div>'
    return f"""
<div class="ceiling" aria-hidden="true">
  <div class="sky"><div class="stars"></div><div class="stars stars-2"></div></div>
  <div class="stone stone-left">{crack_svg()}</div>
  <div class="stone stone-right">{crack_svg()}</div>
  <div class="frieze"></div>
</div>"""


# ---------------------------------------------------------------- pages

def page(title: str, body: str, body_class: str, depth: int, extra_head: str = "") -> str:
    up = "../" * depth
    night = ('<div class="night-sky" aria-hidden="true"><div class="stars"></div><div class="stars stars-2"></div></div>\n'
             if "strand-olympus" in body_class else "")
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="color-scheme" content="light dark">
<link rel="stylesheet" href="{up}assets/style.css">
<script>try{{var s=JSON.parse(localStorage.getItem('gih.v1')||'{{}}').settings||{{}};document.documentElement.dataset.theme=s.theme||'auto';document.documentElement.dataset.size=s.size||'m';if(JSON.parse(localStorage.getItem('gih.v1')||'{{}}').broken)document.documentElement.classList.add('broken');}}catch(e){{}}</script>
{extra_head}
</head>
<body class="{body_class}">
{night}{body}
<script src="{up}assets/reader.js"></script>
</body>
</html>
"""


SETTINGS = """
<div class="controls">
  <a class="ctl home" href="{up}index.html" aria-label="Contents">Contents</a>
  <a class="ctl map-link" href="{up}map.html">Map</a>
  <button class="ctl" id="settings-toggle" aria-expanded="false" aria-controls="settings">Aa</button>
  <div class="settings" id="settings" hidden>
    <div class="row"><span>Text</span>
      <button data-size="s" aria-label="Smaller text">A</button>
      <button data-size="m" aria-label="Medium text">A</button>
      <button data-size="l" aria-label="Larger text">A</button>
    </div>
    <div class="row"><span>Light</span>
      <button data-theme="auto">Auto</button>
      <button data-theme="day">Day</button>
      <button data-theme="lamp">Lamp</button>
    </div>
  </div>
</div>"""


def chapter_page(ch, chapters) -> str:
    num, strand = ch["num"], ch["strand"]
    prev_ch = chapters[num - 2] if num > 1 else None
    next_ch = chapters[num] if num < len(chapters) else None
    place = PLACES[strand]
    nav = ['<nav class="chapter-nav" aria-label="Chapters">']
    nav.append(f'<a href="{prev_ch["file"]}" rel="prev">← Previous</a>' if prev_ch else "<span></span>")
    if next_ch:
        nav.append(f'<a href="{next_ch["file"]}" rel="next" class="next">Next chapter →</a>')
    nav.append("</nav>")
    if num == len(chapters):
        nav = ['<nav class="chapter-nav final" aria-label="Chapters"><a href="../index.html">Return to the contents</a></nav>']

    body = f"""
{SETTINGS.format(up="../")}
<header class="chapter-head">
  {ceiling(strand)}
  <div class="titles">
    <p class="chapter-label">{html.escape(ch["label"])}</p>
    <h1>{html.escape(ch["title"])}</h1>
    {f'<p class="place">{place}</p>' if place else ''}
  </div>
  {vignette(num)}
</header>
<main class="text" id="text" data-chapter="{num}">
{ch["html"]}
</main>
{"".join(nav)}
<div class="resume-note" id="resume-note" hidden>
  Picking up where you left off. <button id="from-start">Start the chapter from the beginning</button>
</div>
"""
    return page(f'{ch["title"]} · {BOOK_TITLE}', body, f"chapter strand-{strand}", 1,
                '<script defer src="../assets/listen.js"></script>')


def index_page(chapters) -> str:
    meta = [{"num": c["num"], "label": c["label"], "title": c["title"],
             "file": "chapters/" + c["file"], "strand": c["strand"]} for c in chapters]
    items = "\n".join(
        f'<li data-num="{c["num"]}" class="toc-item locked">'
        f'<a href="chapters/{c["file"]}"><span class="num">{c["num"]}</span>'
        f'<span class="t" data-title="{html.escape(c["title"])}">· · ·</span></a></li>'
        for c in chapters
    )
    body = f"""
{SETTINGS.format(up="")}
<header class="cover">
  {ceiling("olympus")}
  <div class="cover-titles">
    <h1>{BOOK_TITLE}</h1>
    <p class="part">{PART_TITLE}</p>
  </div>
</header>
<main class="cover-main">
  <p class="epigraph">“You were told we were stories.<br>That was only partly true.”</p>
  <div class="begin">
    <a class="button primary" id="continue" href="chapters/{chapters[0]["file"]}">Begin</a>
    <p class="continue-detail" id="continue-detail"></p>
  </div>
  <p class="map-invite"><a href="map.html">The world, as the gods saw it</a></p>
  <section class="toc" aria-labelledby="toc-h">
    <h2 id="toc-h">Contents</h2>
    <ol>
{items}
    </ol>
    <p class="toc-note">Chapter titles appear as you reach them. Your place is kept in this browser on this device.</p>
  </section>
</main>
<script>window.GIH_CHAPTERS = {json.dumps(meta)};</script>
"""
    return page(BOOK_TITLE, body, "index strand-olympus", 0)


def map_page() -> str:
    body = f"""
{SETTINGS.format(up="")}
<header class="map-head">
  <p class="chapter-label">Hermes’s map</p>
  <h1>The World, as We Saw It</h1>
</header>
<main class="map-main">
  <div class="map-scroll" id="map-scroll">
{map_svg()}
  </div>
  <p class="map-note" id="map-note">Places and notes appear on the map as you reach them in the story.</p>
</main>
"""
    return page(f"The Map · {BOOK_TITLE}", body, "map-page strand-olympus", 0)


def build():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "chapters").mkdir(parents=True)
    (OUT / "assets").mkdir()

    chapters = []
    for path in sorted(SRC.glob("[0-9][0-9]-*.md")):
        num = int(path.name[:2])
        label, title, sections = parse_chapter(path)
        chapters.append({
            "num": num, "label": label, "title": title, "strand": STRANDS[num],
            "file": f"{num:02d}.html", "html": render_body(num, sections),
        })

    for ch in chapters:
        (OUT / "chapters" / ch["file"]).write_text(chapter_page(ch, chapters), encoding="utf-8")
    (OUT / "index.html").write_text(index_page(chapters), encoding="utf-8")
    (OUT / "map.html").write_text(map_page(), encoding="utf-8")

    css = (SITE / "style.css").read_text(encoding="utf-8")
    css = css.replace("/*STARS1*/", star_shadows(160, 1)).replace("/*STARS2*/", star_shadows(60, 2))
    (OUT / "assets" / "style.css").write_text(css, encoding="utf-8")
    shutil.copy(SITE / "reader.js", OUT / "assets" / "reader.js")
    shutil.copy(SITE / "listen.js", OUT / "assets" / "listen.js")
    print(f"Built {len(chapters)} chapters into {OUT}")


if __name__ == "__main__":
    build()
