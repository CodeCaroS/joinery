# Builds the joinery logo files in this folder (run from brand/: python3 build.py).
# Needs Archivo ExtraBold as Archivo-800.ttf next to it (not committed; OFL font from Google Fonts):
#   curl -L -o Archivo.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/archivo/Archivo%5Bwdth%2Cwght%5D.ttf"
#   fonttools varLib.instancer Archivo.ttf wght=800 wdth=100 -o Archivo-800.ttf
# The letters become outlines, so nobody needs the font to show the logo.
# joinery logo: Archivo ExtraBold outlines, with the j built from two boards and the joint between them.
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import os
f = TTFont("Archivo-800.ttf"); gs = f.getGlyphSet(); cmap = f.getBestCmap(); hmtx = f["hmtx"]
NAVY, ORANGE, GREY, WHITE, BLACK = "#14213D", "#FCA311", "#E5E5E5", "#FFFFFF", "#000000"
S0, S1 = 62.28, 226.13          # stem of i / j (font units)
XH, DOT0, DOT1, DESC = 527.09, 597.76, 724.09, -197.22
W = S1 - S0                      # board width
FOOT = 1.5 * W                   # foot board length, left of the joint
SEAM = 0.15 * W                  # gap around the joint in one-color versions, so it still reads

def j_rects(dx, seam=0):
    # (x, y, w, h, role) in SVG space (y down, baseline 0)
    return [
        (dx + S0, -DOT1, W, DOT1 - DOT0, "ink"),                 # dot
        (dx + S0, -XH, W, XH - DESC - W - seam, "ink"),         # stem board
        (dx + S0 - FOOT, -DESC - W, FOOT - seam, W, "ink"),      # foot board
        (dx + S0, -DESC - W, W, W, "joint"),                     # the joint
    ]

def text_path(s, x0, tracking=-20):
    pen = SVGPathPen(gs); x = x0
    for ch in s:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (1, 0, 0, -1, x, 0))); x += hmtx[g][0] + tracking
    return pen.getCommands(), x

def rects_svg(rects, ink, joint):
    return "".join(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{ink if r == "ink" else joint}"/>' for x, y, w, h, r in rects)

def write(name, vb, body, title="joinery"):
    open(name, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n')

# Wordmark: custom j, then "oinery".
JX = FOOT - S0 + 0              # shift so the foot starts at x=0
jr = j_rects(JX)
d, end = text_path("oinery", JX + hmtx["j"][0] - 4)
top, bottom = -DOT1, -DESC
pad = 0
def lockup(ink, joint, bg=None):
    rects = jr if ink != joint else j_rects(JX, SEAM)
    body = (f'<rect x="-120" y="{top-120:.1f}" width="{end+240:.1f}" height="{bottom-top+240:.1f}" fill="{bg}"/>' if bg else "")
    return body + rects_svg(rects, ink, joint) + f'<path fill="{ink}" d="{d}"/>'
vb_word = f"0 {top:.1f} {end:.1f} {bottom-top:.1f}"
write("joinery-logo.svg", vb_word, lockup(NAVY, ORANGE))
write("joinery-logo-dark.svg", vb_word, lockup(WHITE, ORANGE))
write("joinery-logo-black.svg", vb_word, lockup(BLACK, BLACK))
write("joinery-logo-white.svg", vb_word, lockup(WHITE, WHITE))

# Mark: the j alone, centered in a square.
mw, mh = FOOT + W, bottom - top
side = mh * 1.0
ox = (side - mw) / 2 - (JX + S0 - FOOT)
mr = j_rects(JX + ox)
vb_mark = f"0 {top:.1f} {side:.1f} {side:.1f}"
write("joinery-mark.svg", vb_mark, rects_svg(mr, NAVY, ORANGE))
write("joinery-mark-dark.svg", vb_mark, rects_svg(mr, WHITE, ORANGE))
# App icon and favicon: its own grid (16 units, one unit = one pixel at 16 px), so the boards stay 3 px wide.
def icon_rects(ink, joint):
    R = [(9, 2, 3, 3, ink), (9, 7, 3, 4, ink), (4, 11, 5, 3, ink), (9, 11, 3, 3, joint)]  # 3 px boards, 2 px above the stem
    return "".join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>' for x, y, w, h, c in R)
write("joinery-icon.svg", "0 0 16 16", f'<rect width="16" height="16" fill="{NAVY}"/>' + icon_rects(WHITE, ORANGE))
write("favicon.svg", "0 0 16 16", f'<rect width="16" height="16" fill="{NAVY}"/>' + icon_rects(WHITE, ORANGE))
write("joinery-icon-light.svg", "0 0 16 16", f'<rect width="16" height="16" fill="{WHITE}"/>' + icon_rects(NAVY, ORANGE))
print("bounds", vb_word, vb_mark)
