"""The map: the world as the Olympians saw it, drawn by Hermes for the scribe.

The coast is real geography, roughly. Everything else is the gods' view:
Olympus far too large, lines of sight running out to the places they watch,
and over the hills of Judea a fog where their looking goes thin.

Anything with data-ch appears once the reader has reached that chapter;
data-until hides it again from that chapter on (for notes that change).
"""

import html

W, H = 1000, 760


def P(lon, lat):
    """Project longitude/latitude into the drawing."""
    return round((lon - 11.5) * 38, 1), round((42.6 - lat) * 62, 1)


def poly(points):
    pts = [P(*p) for p in points]
    return "M" + " L".join(f"{x} {y}" for x, y in pts) + " Z"


# ---------------------------------------------------------------- coastlines
EUROPE = [
    (8, 47), (8, 44.2), (10, 43.9), (10.5, 43.2), (11.2, 42.4), (12.5, 41.5), (14, 40.8), (14.9, 40.2),
    (15.7, 40.0), (15.8, 38.9), (15.6, 38.0), (16.1, 38.0), (16.6, 38.8), (17.2, 39.1), (16.6, 39.8),
    (17.2, 40.4), (18.5, 40.1), (18.0, 40.7), (16.0, 41.5), (15.0, 42.0), (14.3, 42.5), (13.5, 43.6),
    (12.3, 44.6), (12.4, 45.5), (13.6, 45.7), (13.7, 44.9), (15.0, 44.0), (16.2, 43.4), (17.5, 43.0),
    (18.6, 42.4), (19.5, 41.8), (19.4, 40.4), (20.1, 39.6), (20.7, 38.9), (21.1, 38.4), (21.8, 38.3),
    (22.5, 38.1), (21.6, 37.9), (21.3, 37.6), (21.7, 36.8), (22.4, 36.4), (22.8, 36.8), (23.2, 36.4),
    (23.0, 37.3), (23.4, 37.5), (22.9, 37.9), (23.6, 37.9), (24.0, 37.7), (24.1, 38.2), (23.6, 38.4),
    (22.9, 38.9), (22.9, 39.3), (23.3, 39.2), (22.8, 39.8), (22.6, 40.3), (22.9, 40.6), (23.6, 40.2),
    (23.9, 40.0), (24.0, 40.4), (24.4, 40.9), (25.2, 40.9), (26.0, 40.8), (26.6, 40.6), (26.2, 40.1),
    (27.3, 40.5), (29.0, 41.0), (28.9, 41.3), (28.0, 41.6), (27.8, 42.5), (28.2, 44), (29, 47),
]
ASIA_AFRICA = [
    (8, 26), (8, 37.0), (9.8, 37.3), (11.0, 36.9), (10.5, 36.0), (11.1, 35.2), (10.4, 34.3),
    (10.2, 33.8), (11.2, 33.2), (13.0, 32.9), (15.3, 32.3), (16.5, 31.2), (18.0, 30.6), (19.2, 30.3),
    (20.1, 30.9), (20.0, 31.9), (21.0, 32.8), (22.0, 32.95), (23.1, 32.6), (24.0, 32.0), (25.2, 31.6),
    (27.2, 31.4), (29.0, 30.9), (29.9, 31.2), (30.3, 31.5), (31.0, 31.6), (31.4, 31.5), (32.3, 31.2),
    (33.0, 31.1), (34.2, 31.3), (34.5, 31.6), (34.9, 32.4), (35.1, 33.0), (35.5, 33.9), (35.9, 34.6),
    (35.8, 35.3), (36.0, 35.9), (36.2, 36.6), (35.5, 36.6), (34.7, 36.8), (34.0, 36.3), (32.8, 36.05),
    (31.5, 36.6), (30.6, 36.8), (30.4, 36.3), (29.6, 36.2), (28.3, 36.8), (27.5, 36.7), (27.3, 37.1),
    (27.2, 37.9), (26.3, 38.6), (26.8, 39.0), (26.1, 39.5), (26.4, 40.2), (27.5, 40.4), (29.0, 40.6),
    (29.2, 41.1), (31.0, 41.2), (33.0, 41.9), (35.0, 42.0), (36.5, 41.3), (39, 41), (39, 26),
]
SICILY = [(12.4, 38.0), (13.4, 38.2), (15.6, 38.3), (15.1, 37.2), (15.2, 36.7), (14.3, 36.8), (12.5, 37.6)]
CRETE = [(23.5, 35.6), (24.3, 35.4), (25.5, 35.35), (26.3, 35.3), (26.1, 35.0), (24.8, 34.9), (23.6, 35.2)]
CYPRUS = [(32.3, 35.0), (33.0, 35.35), (34.6, 35.7), (34.0, 35.1), (33.0, 34.6), (32.4, 34.7)]
EUBOEA = [(22.9, 38.9), (23.6, 38.7), (24.6, 38.1), (24.4, 38.0), (23.6, 38.4), (23.1, 38.8)]
SMALL_ISLES = [(28.0, 36.2, 7), (25.4, 37.1, 3), (25.0, 37.6, 2.5), (24.9, 36.8, 2.5), (25.6, 36.6, 2.5),
               (24.4, 37.4, 2.5), (26.0, 38.4, 5), (25.9, 39.9, 4), (20.6, 38.3, 4), (19.9, 39.6, 3.5)]

# ---------------------------------------------------------------- places
# (key, lon, lat, label, label dx, dy, anchor, first chapter)
OLYMPUS = P(22.35, 40.08)

PLACES = [
    ("rome", 12.5, 41.9, "Rome", 10, -8, "start", 0),
    ("crete", 24.9, 35.2, "Crete", -96, 4, "end", 0),
    ("cyprus", 33.0, 35.0, "Cyprus", 0, 30, "middle", 1),
    ("athens", 23.73, 37.98, "Athens", 12, 6, "start", 3),
    ("corinth", 22.9, 37.9, "Corinth", -10, 10, "end", 3),
    ("alexandria", 29.9, 31.2, "Alexandria", 0, -12, "middle", 4),
    ("rhodes", 28.0, 36.2, "Rhodes", 12, -4, "start", 9),
    ("cyrene", 21.9, 32.8, "Cyrene", 0, 22, "middle", 9),
    ("jerusalem", 35.22, 31.78, "Jerusalem", -10, -4, "end", 9),
    ("delphi", 22.5, 38.48, "Delphi", -10, -4, "end", 10),
]

# Hermes's notes. (key, x, y, lines, from chapter, until chapter or None)
NOTES = [
    ("olympus", 556, 104, ["Home. Higher than it looks", "from down there."], 0, 14),
    ("olympus", 556, 104, ["Home. Under repair."], 14, None),
    ("rome", 28, 82, ["The new masters. They call", "my father Jupiter."], 0, None),
    ("crete", 470, 520, ["My father was hidden here as a baby.", "We know something about hidden children."], 0, None),
    ("cyprus", 760, 530, ["Copper hills, smoking."], 1, None),
    ("athens", 560, 268, ["Her city. A house with", "a sick child in it."], 3, 7),
    ("athens", 560, 268, ["Her city. The fever broke.", "A debt was paid honestly."], 7, 11),
    ("athens", 560, 268, ["Her city. A boy called", "Beloved, who looked at us."], 11, None),
    ("corinth", 300, 330, ["Where the money is, and", "the man it is owed to."], 3, None),
    ("alexandria", 520, 732, ["Too many gods to count. And one", "quarter that keeps only one."], 4, 12),
    ("alexandria", 520, 732, ["Too many gods to count. And a girl", "born under a roof of branches."], 12, None),
    ("rhodes", 650, 360, ["A ship's master who", "knows everyone."], 9, None),
    ("cyrene", 300, 650, ["A letter went here.", "Ask at the fullers' yards."], 9, 12),
    ("cyrene", 300, 650, ["A letter went here.", "Someone took it."], 12, None),
    ("delphi", 260, 222, ["Asked. Got smoke."], 10, None),
    ("galilee", 760, 586, ["Galilee. Every village", "the same village."], 1, 5),
    ("galilee", 740, 576, ["A beekeeper. A wall.", "Something on the hill that", "looked at me like a sparrow."], 5, None),
    ("fog", 838, 742, ["Here the looking goes thin."], 1, 14),
    ("fog", 838, 742, ["Here the looking stopped."], 14, None),
]

# Lines of sight from the summit. The ones toward Judea fade before they arrive.
SIGHTS = [("rome", 0), ("crete", 0), ("athens", 3), ("corinth", 3), ("alexandria", 4), ("rhodes", 9),
          ("cyrene", 9), ("delphi", 10)]


def esc(s):
    return html.escape(s, quote=True)


def gate(ch, until=None):
    a = f' data-ch="{ch}"' if ch else ""
    if until:
        a += f' data-until="{until}"'
    return a


def note_svg(x, y, lines, ch, until):
    spans = "".join(
        f'<tspan x="{x}" dy="{0 if i == 0 else 15}">{esc(t)}</tspan>' for i, t in enumerate(lines))
    return f'<text class="note"{gate(ch, until)} x="{x}" y="{y}">{spans}</text>'


def mountain(x, y):
    """Olympus, drawn the way the gods think of it: enormous."""
    return f"""
<g class="olympus" transform="translate({x} {y})">
  <path class="mt-fill" d="M-120 22 L-70 -38 L-48 -20 L-14 -96 L8 -70 L30 -112 L58 -52 L80 -66 L128 22 Z"/>
  <path class="mt-line" d="M-120 22 L-70 -38 L-48 -20 L-14 -96 L8 -70 L30 -112 L58 -52 L80 -66 L128 22"/>
  <path class="mt-snow" d="M14 -84 L30 -112 L44 -82 L36 -88 L28 -78 L22 -88 Z M-24 -74 L-14 -96 L-4 -78 L-12 -82 Z"/>
  <path class="mt-hatch" d="M-60 -10 L-76 18 M-40 -14 L-56 18 M-4 -60 L-30 18 M10 -56 L-6 18 M40 -70 L22 18 M66 -46 L58 18 M84 -50 L96 18"/>
  <g class="halls">
    <path d="M10 -128 H50 M12 -124 H48 M14 -124 V-114 M22 -124 V-114 M30 -124 V-114 M38 -124 V-114 M46 -124 V-114 M8 -114 H52"/>
    <path d="M10 -128 L30 -140 L50 -128"/>
  </g>
  <g class="halls-broken">
    <path d="M14 -116 V-122 L18 -126 M24 -116 V-120 M40 -116 V-124 L44 -120 M8 -114 H24 M34 -114 H52"/>
    <path d="M58 -108 l6 3 -4 4 z M2 -110 l-5 2 3 4 z"/>
  </g>
  <path class="cloud" d="M-150 12 q12 -14 28 -6 q10 -12 26 -4 q14 -8 24 4 q10 -2 14 6 M70 6 q14 -12 30 -4 q12 -10 26 0 q14 -4 20 8"/>
  <text class="place big" x="4" y="50" text-anchor="middle">Olympus</text>
</g>"""


def map_svg() -> str:
    ox, oy = OLYMPUS
    summit = (ox + 30, oy - 112)
    out = [f'<svg class="world" viewBox="0 0 {W} {H}" role="img" '
           f'aria-label="A hand-drawn map of the Middle Sea as the gods saw it, with Olympus at the top">']
    out.append("""<defs>
  <filter id="fogblur" x="-50%%" y="-50%%" width="200%%" height="200%%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="inkbleed"><feGaussianBlur stdDeviation="2.2"/></filter>
  <linearGradient id="fadeEast" gradientUnits="userSpaceOnUse" x1="%s" y1="%s" x2="%s" y2="%s">
    <stop offset="0" stop-color="var(--gold)" stop-opacity=".55"/>
    <stop offset=".7" stop-color="var(--gold)" stop-opacity=".18"/>
    <stop offset="1" stop-color="var(--gold)" stop-opacity="0"/>
  </linearGradient>
  <pattern id="sea" width="46" height="26" patternUnits="userSpaceOnUse">
    <path d="M4 14 q5 -5 10 0 t10 0" fill="none" stroke="var(--gold)" stroke-opacity=".09" stroke-width="1"/>
  </pattern>
</defs>""" % (summit[0], summit[1], *P(35.0, 32.9)))
    out.append(f'<rect class="sea" width="{W}" height="{H}"/><rect width="{W}" height="{H}" fill="url(#sea)"/>')

    lands = [EUROPE, ASIA_AFRICA, SICILY, CRETE, CYPRUS, EUBOEA]
    d = " ".join(poly(l) for l in lands)
    out.append(f'<path class="coast-bleed" d="{d}" filter="url(#inkbleed)"/>')
    out.append(f'<path class="land" d="{d}"/>')
    for lon, lat, r in SMALL_ISLES:
        x, y = P(lon, lat)
        out.append(f'<circle class="land" cx="{x}" cy="{y}" r="{r}"/>')

    # names of waters and lands, in the gods' terms
    out.append('<text class="water" x="120" y="440" transform="rotate(-8 120 440)">My uncle’s water</text>')
    out.append('<text class="region" x="560" y="210">the Aegean</text>')
    out.append('<text class="region" x="240" y="740">Libya, mostly sand</text>')
    out.append('<text class="region" x="800" y="236">Asia, where the old ones were</text>')

    # lines of sight from the summit
    for key, ch in SIGHTS:
        pl = next(p for p in PLACES if p[0] == key)
        x, y = P(pl[1], pl[2])
        out.append(f'<path class="sight"{gate(ch)} d="M{summit[0]} {summit[1]} L{x} {y}"/>')
    gx, gy = P(35.0, 32.9)
    out.append(f'<path class="sight east"{gate(1)} d="M{summit[0]} {summit[1]} L{gx} {gy}" stroke="url(#fadeEast)"/>')

    # Hermes's road, the first time (chapter 1): past Crete, past Cyprus, to the coast, inland
    road = [P(22.6, 39.6), P(24.6, 37.2), P(26.2, 34.6), P(30.0, 34.2), P(32.8, 34.2), P(34.6, 33.1), P(35.3, 32.75)]
    rd = f"M{road[0][0]} {road[0][1]} " + " ".join(
        f"Q{(road[i][0] + road[i+1][0]) / 2 + 8} {(road[i][1] + road[i+1][1]) / 2 + 6} {road[i+1][0]} {road[i+1][1]}"
        for i in range(len(road) - 1))
    out.append(f'<path class="road"{gate(1)} d="{rd}"/>')
    out.append(f'<text class="road-label"{gate(1)} x="640" y="462" transform="rotate(4 640 462)">my road, the first time</text>')

    # the journey south (chapter 13), the roads Hermes watched
    n, b = P(35.3, 32.7), P(35.2, 31.7)
    out.append(f'<path class="road walked"{gate(13)} d="M{n[0]} {n[1]} Q{n[0] + 14} {(n[1] + b[1]) / 2} {b[0]} {b[1]}"/>')

    # the fog over Judea, where the looking goes thin
    fx, fy = P(35.2, 32.2)
    out.append(f'<g class="fog" filter="url(#fogblur)"><ellipse cx="{fx}" cy="{fy}" rx="78" ry="92"/>'
               f'<ellipse cx="{fx - 30}" cy="{fy + 40}" rx="50" ry="40"/><ellipse cx="{fx + 20}" cy="{fy - 50}" rx="46" ry="40"/></g>')

    # places
    for key, lon, lat, label, dx, dy, anchor, ch in PLACES:
        x, y = P(lon, lat)
        out.append(f'<g class="place-mark"{gate(ch)}><circle cx="{x}" cy="{y}" r="3.2"/>'
                   f'<text class="place" x="{x + dx}" y="{y + dy}" text-anchor="{anchor}">{label}</text></g>')

    gx, gy = P(35.3, 32.7)
    out.append(f'<g class="place-mark faint"{gate(1)}><circle cx="{gx}" cy="{gy}" r="2.6"/>'
               f'<text class="place" x="{gx + 10}" y="{gy - 6}">Galilee</text></g>')
    hx, hy = P(35.1, 31.85)
    out.append(f'<text class="region small"{gate(6)} x="{hx - 26}" y="{hy - 22}" text-anchor="end">the hill country</text>')
    bx, by = P(35.2, 31.7)
    out.append(f'<g class="place-mark faint"{gate(13, 14)}><circle cx="{bx}" cy="{by}" r="2.2"/>'
               f'<text class="place small" x="{bx + 10}" y="{by + 14}">the old king’s town</text></g>')
    out.append(f"""<g class="bethlehem"{gate(14)}>
  <path class="star" d="M{bx} {by - 34} V{by - 6} M{bx - 13} {by - 20} H{bx + 13} M{bx - 9} {by - 29} L{bx + 9} {by - 11} M{bx + 9} {by - 29} L{bx - 9} {by - 11}"/>
  <circle cx="{bx}" cy="{by}" r="3"/>
  <text class="place" x="{bx - 4}" y="{by + 24}" text-anchor="end">Bethlehem</text>
</g>""")

    # Epiphany: the strangers' road, in someone else's ink, from off the edge of his world into the fog
    out.append("""<g class="strangers" data-epiphany="1">
  <path class="road strangers-road" d="M1004 452 C994 480 990 520 992 560 S990 620 966 660"/>
  <path class="strangers-end" d="M958 660 L972 664"/>
  <text class="note strangers-note" x="992" y="404" text-anchor="end"><tspan x="992" dy="0">Not my road.</tspan><tspan x="992" dy="15">I did not draw this.</tspan></text>
  <text class="road-label strangers-label" x="996" y="440" text-anchor="end">from the east</text>
</g>""")

    out.append(mountain(ox, oy))

    for key, x, y, lines, ch, until in NOTES:
        out.append(note_svg(x, y, lines, ch, until))

    # the rose: up is not north, up is home
    cx, cy = 96, 600
    out.append(f"""<g class="rose" transform="translate({cx} {cy})">
  <circle r="30"/><circle r="22" class="thin"/>
  <path d="M0 -44 L6 -6 L0 0 L-6 -6 Z" class="needle"/><path d="M0 30 V8 M-30 0 H-8 M30 0 H8"/>
  <path d="M-8 -54 L-2 -62 L2 -58 L8 -66 L14 -54 Z" class="tiny-mt"/>
  <text y="56" text-anchor="middle" class="note">up is home</text>
</g>""")

    out.append("""<g class="cartouche" transform="translate(650 30)">
  <text class="title" x="150" y="28" text-anchor="middle">The World, as We Saw It</text>
  <text class="note" x="150" y="50" text-anchor="middle">drawn from the mountain, from memory, for the scribe</text>
  <path d="M30 62 H270" class="thin"/>
</g>""")
    out.append("</svg>")
    return "\n".join(out)
