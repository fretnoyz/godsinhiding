"""Chapter vignettes: one line drawing per chapter, drawn as inline SVG.

Lines use currentColor (the page's ink); anything with class "a" uses the
strand's accent colour, and "f" marks a soft accent fill. Every drawing sits in
the same 240 x 140 box so they line up under the chapter titles.
"""

VIGNETTES = {
    # 1 · Quiet in the Wrong Places — the council's spilled cup
    1: """
<g transform="rotate(-24 120 78)">
  <path d="M66 66 H174"/>
  <path d="M66 66 Q120 104 174 66"/>
  <path d="M68 68 Q52 58 47 69 Q48 79 62 76"/>
  <path d="M172 68 Q188 58 193 69 Q192 79 178 76"/>
  <path d="M120 91 V103"/>
  <path d="M102 108 Q120 100 138 108 Z"/>
  <path class="a" d="M88 72 Q120 88 152 72"/>
</g>
<path class="f" d="M150 112 Q176 106 204 112 Q214 116 200 120 Q176 125 150 119 Q140 116 150 112 Z"/>
<circle class="a" cx="160" cy="100" r="1.8"/><circle class="a" cx="170" cy="94" r="1.3"/><circle class="a" cx="181" cy="101" r="1.6"/>
<path d="M30 124 H210" opacity=".35"/>
""",
    # 2 · The Hour Before Bread — a water jar at the spring, light from above
    2: """
<g class="a" opacity=".8">
  <path d="M120 8 V30"/><path d="M104 12 L112 32"/><path d="M136 12 L128 32"/>
  <path d="M90 20 L104 36"/><path d="M150 20 L136 36"/>
</g>
<path d="M112 48 Q108 56 112 58 Q96 66 96 88 Q96 112 120 116 Q144 112 144 88 Q144 66 128 58 Q132 56 128 48 Z"/>
<path d="M110 48 H130"/>
<path d="M128 60 Q146 58 146 72"/>
<path d="M102 82 Q120 88 138 82" opacity=".5"/>
<path d="M40 124 Q70 118 96 122 M144 122 Q170 118 200 124"/>
<path class="a" d="M60 130 Q80 126 100 130 M140 130 Q160 126 180 130"/>
""",
    # 3 · The Owl's City — an owl on an olive branch
    3: """
<path d="M40 104 Q110 96 200 106"/>
<g class="a">
  <path d="M70 101 Q62 88 74 82 Q78 94 70 101 Z"/>
  <path d="M96 99 Q100 86 112 88 Q106 98 96 99 Z"/>
  <path d="M150 101 Q146 114 134 112 Q140 103 150 101 Z"/>
  <path d="M176 103 Q186 92 194 98 Q186 106 176 103 Z"/>
</g>
<circle class="f" cx="160" cy="112" r="3.2"/><circle class="f" cx="84" cy="108" r="3"/>
<path d="M104 98 Q98 74 106 58 Q110 48 120 46 Q130 48 134 58 Q142 74 136 98"/>
<path d="M106 58 L102 44 L112 52 M134 58 L138 44 L128 52"/>
<circle cx="112" cy="62" r="6"/><circle cx="128" cy="62" r="6"/>
<circle class="a" cx="112" cy="62" r="1.8"/><circle class="a" cx="128" cy="62" r="1.8"/>
<path d="M118 70 L120 74 L122 70"/>
<path d="M110 82 Q120 88 130 82 M112 90 Q120 95 128 90" opacity=".55"/>
<path d="M112 98 V104 M128 98 V104"/>
""",
    # 4 · The Fourth Quarter — the Pharos over the harbour
    4: """
<path d="M108 120 L112 78 H128 L132 120"/>
<path d="M112 78 L114 54 H126 L128 78"/>
<path d="M114 54 L116 40 H124 L126 54"/>
<path d="M104 120 H136 M110 78 H130 M112 54 H128"/>
<path d="M120 40 V30"/>
<circle class="f" cx="120" cy="26" r="5"/>
<g class="a"><path d="M128 24 L160 16 M128 28 L162 30 M112 24 L80 16 M112 28 L78 30"/></g>
<path d="M118 96 h4 M118 66 h4" opacity=".6"/>
<g class="a">
  <path d="M30 124 Q40 118 50 124 T70 124 T90 124 M150 124 Q160 118 170 124 T190 124 T210 124"/>
  <path d="M50 132 Q60 126 70 132 T90 132 T110 132 T130 132 T150 132 T170 132 T190 132"/>
</g>
""",
    # 5 · The Wrong Village — hill country, bee skeps, a sparrow on a wall
    5: """
<path d="M20 92 Q60 56 104 82 Q140 50 182 74 Q204 64 222 76" opacity=".55"/>
<path d="M30 126 H210"/>
<path d="M120 126 V104 H206 V126 M120 115 H206 M148 104 V115 M176 104 V115 M134 115 V126 M162 115 V126 M190 115 V126"/>
<g>
  <path d="M168 104 Q164 96 172 93 Q180 92 182 98 L190 99 L182 102 Q178 106 170 105 Z"/>
  <circle class="a" cx="176" cy="97" r="1.1"/>
  <path d="M168 100 L160 104" />
</g>
<g class="a">
  <path d="M46 126 Q44 102 60 98 Q76 102 74 126 Z"/>
  <path d="M47 118 H73 M48 110 H72 M52 103 H68"/>
  <path d="M80 126 Q78 108 92 104 Q106 108 104 126 Z"/>
  <path d="M81 119 H103 M83 112 H101"/>
</g>
<path d="M58 122 h4 M90 123 h4"/>
<circle cx="66" cy="88" r="1"/><circle cx="72" cy="84" r="1"/><circle cx="96" cy="92" r="1"/>
""",
    # 6 · A Song in the Hill Country — Zechariah's tablet: "The Lord remembers"
    6: """
<path d="M64 38 H116 V114 H64 Z"/><path d="M70 44 H110 V108 H70 Z" opacity=".5"/>
<path d="M124 38 H176 V114 H124 Z"/><path d="M130 44 H170 V108 H130 Z" opacity=".5"/>
<path d="M116 52 Q120 50 124 52 M116 100 Q120 98 124 100"/>
<g class="a">
  <path d="M136 58 q4 -6 8 0 t8 0 t8 0"/>
  <path d="M134 70 q3 -5 6 0 t6 0 t6 0 t6 0 t6 0"/>
  <path d="M138 82 q4 -6 8 0 t8 0"/>
</g>
<path d="M150 124 L196 78" /><path d="M196 78 L200 74" stroke-width="3"/>
<path d="M30 128 H210" opacity=".35"/>
""",
    # 7 · Surety — a merchant's balance: an amphora against coins
    7: """
<path d="M120 26 V112"/><path d="M100 116 H140 M108 112 H132"/>
<circle cx="120" cy="24" r="3"/>
<path d="M60 38 H180"/>
<path d="M60 38 L46 74 M60 38 L74 74 M180 38 L166 74 M180 38 L194 74"/>
<path d="M42 74 Q60 84 78 74 Z"/><path d="M162 74 Q180 84 198 74 Z"/>
<g class="a">
  <path d="M56 72 Q52 66 56 58 Q52 52 56 46 H64 Q68 52 64 58 Q68 66 64 72 Z" transform="translate(0 -8)"/>
  <path d="M55 42 Q50 46 54 52 M65 42 Q70 46 66 52" transform="translate(0 -8)"/>
</g>
<g class="a">
  <ellipse cx="174" cy="72" rx="7" ry="2.4"/><ellipse cx="186" cy="72" rx="7" ry="2.4"/>
  <ellipse cx="180" cy="68" rx="7" ry="2.4"/>
</g>
<path d="M30 128 H210" opacity=".35"/>
""",
    # 8 · The Builder — square, adze and a beam, a star over them
    8: """
<path d="M40 112 L200 100 L202 110 L42 122 Z"/>
<path d="M60 114 L60 120 M100 111 L100 117 M150 107 L150 113" opacity=".45"/>
<path d="M70 98 V58 H112 V64 H76 V98 Z"/>
<g class="a"><path d="M76 70 h4 M76 78 h4 M76 86 h4 M86 58 v4 M96 58 v4"/></g>
<path d="M140 98 L170 50"/>
<path d="M162 52 Q174 40 190 48 L184 56 Q176 52 170 58"/>
<g class="a">
  <path d="M120 14 V34 M110 24 H130 M113 17 L127 31 M127 17 L113 31" opacity=".9"/>
</g>
""",
    # 9 · The Day of Covering — the shofar
    9: """
<ellipse cx="52" cy="92" rx="10" ry="20" transform="rotate(-12 52 92)"/>
<path d="M48 72 Q96 66 136 56 Q168 48 182 30 Q188 20 196 22"/>
<path d="M58 112 Q104 100 144 76 Q172 60 190 34 Q194 26 198 28"/>
<path d="M196 22 Q200 24 198 28"/>
<g class="a" opacity=".85">
  <path d="M80 70 Q86 86 92 104 M108 64 Q114 78 120 90 M136 56 Q140 68 146 74 M160 46 Q164 54 170 58"/>
</g>
<g class="a"><path d="M34 96 Q26 90 30 80 M26 106 Q14 94 20 76 M18 116 Q2 98 12 72"/></g>
<path d="M30 128 H210" opacity=".35"/>
""",
    # 10 · The Inquiry — the tripod at Delphi, smoke that says nothing
    10: """
<path d="M86 64 Q120 82 154 64"/><path d="M86 64 H154"/>
<path d="M92 70 L78 124 M148 70 L162 124"/>
<path d="M76 124 h6 M158 124 h6"/>
<path d="M85 98 Q120 108 155 98" opacity=".5"/>
<g class="a">
  <path d="M112 60 Q104 48 114 38 Q124 28 114 16"/>
  <path d="M126 60 Q136 50 128 40 Q120 30 132 18"/>
</g>
<path d="M30 128 H210" opacity=".35"/>
""",
    # 11 · Beloved — the bulla on its cord
    11: """
<path d="M70 26 Q120 114 170 26"/>
<path d="M120 70 V79"/>
<circle cx="120" cy="96" r="18"/>
<path d="M110 79 H130 V82 H110 Z"/>
<circle class="a" cx="120" cy="96" r="11"/>
<path class="a" d="M114 96 Q120 88 126 96 Q120 104 114 96 Z"/>
<g opacity=".5"><path d="M60 128 Q120 120 180 128"/></g>
""",
    # 12 · Booths — the sukkah, its palm roof open to the stars
    12: """
<path d="M70 124 V62 M170 124 V62 M60 124 H180"/>
<path d="M64 62 H176"/>
<g class="a">
  <path d="M68 60 Q84 46 100 58 M92 60 Q108 44 124 58 M116 60 Q132 46 148 58 M140 60 Q156 44 172 58"/>
  <path d="M76 56 l-2 -6 M86 50 l0 -6 M100 50 l2 -6 M110 50 l-2 -6 M124 50 l2 -6 M134 50 l0 -6 M148 50 l2 -6 M158 50 l0 -6"/>
</g>
<path d="M70 124 L170 124" opacity=".3"/>
<path d="M96 124 V96 Q104 88 112 96 V124" opacity=".55"/>
<g class="a">
  <path d="M90 20 v8 M86 24 h8"/><path d="M130 12 v6 M127 15 h6"/><path d="M158 26 v6 M155 29 h6"/>
</g>
<circle cx="110" cy="32" r="1.2"/><circle cx="146" cy="38" r="1"/><circle cx="76" cy="34" r="1"/>
""",
    # 13 · The Lower Room — a clay lamp
    13: """
<path d="M70 96 Q70 80 112 78 Q150 78 166 88 L190 84 Q196 88 190 92 L160 100 Q140 110 108 110 Q70 108 70 96 Z"/>
<path d="M110 80 Q118 74 128 80" />
<circle cx="118" cy="90" r="5"/>
<path d="M70 96 Q60 94 60 86 Q62 80 70 84"/>
<path class="f" d="M192 82 Q186 70 194 56 Q204 70 198 82 Q195 86 192 82 Z"/>
<g class="a" opacity=".6"><path d="M180 50 L170 40 M196 42 V30 M212 50 L222 40"/></g>
<path d="M50 120 H210" opacity=".35"/>
""",
    # 14 · The Night the Halls Fell — the broken column under stars
    14: """
<path d="M90 124 V70 L102 62 L110 70 L122 58 L130 68 L140 64 V124"/>
<path d="M98 124 V72 M110 124 V70 M120 124 V64 M130 124 V68" opacity=".45"/>
<path d="M84 124 H146"/>
<path d="M160 120 L196 112 L200 124 L164 128 Z"/>
<path d="M166 118 L194 112 M170 126 L198 120" opacity=".45"/>
<path d="M52 116 L66 108 L74 120 L60 126 Z"/>
<path d="M40 128 H210" opacity=".35"/>
<g class="a">
  <path d="M50 22 v8 M46 26 h8"/><path d="M180 16 v8 M176 20 h8"/><path d="M150 40 v6 M147 43 h6"/>
</g>
<circle cx="80" cy="36" r="1.2"/><circle cx="116" cy="20" r="1.4"/><circle cx="200" cy="48" r="1"/><circle cx="30" cy="54" r="1"/>
""",
    # 15 · The Name — the manger and one star
    15: """
<path d="M76 120 L88 82 M164 120 L152 82 M88 120 L76 82 M152 120 L164 82"/>
<path d="M72 82 H168"/>
<path d="M84 96 H156" opacity=".6"/>
<path class="a" d="M86 82 Q96 74 104 80 Q112 72 122 78 Q132 70 140 78 Q148 72 156 82"/>
<path d="M104 82 Q120 70 136 82" />
<g class="a">
  <path d="M120 10 V42 M106 26 H134 M110 16 L130 36 M130 16 L110 36" />
</g>
<circle class="f" cx="120" cy="26" r="3"/>
<path d="M40 124 H200" opacity=".35"/>
""",
}


def vignette(num: int) -> str:
    body = VIGNETTES.get(num)
    if not body:
        return ""
    return (
        '<figure class="vignette" aria-hidden="true">'
        '<svg viewBox="0 0 240 140" fill="none" stroke="currentColor" '
        'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'
        f"{body.strip()}</svg></figure>"
    )
