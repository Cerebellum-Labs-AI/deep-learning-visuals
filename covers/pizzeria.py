"""Cover: a pizza kitchen. Tickets come in on the rail, a line of cooks each builds one pizza, the ovens bake in between.
   python3 covers/pizzeria.py <width> <height> <out.svg>"""
import math, random, sys

W, H = int(sys.argv[1]), int(sys.argv[2])
R = random.Random(3)
u = H / 900
WALL, TILE, WOOD, WOOD2, BRICK, BRICK2, DARK = "#1f4d38", "#2a5f47", "#b9793f", "#a3662f", "#c8553d", "#a9432f", "#1a120c"
DOUGH, CRUST, SAUCE, CHEESE, PEP, OLIVE, BASIL, SHROOM = "#f1dfb4", "#dba85a", "#c53b2a", "#f4c84a", "#a8281d", "#2b2b2b", "#2f8a4a", "#e9dcc6"
SKIN = ["#f0c39b", "#c98d5e", "#8d5a3b", "#e6b08a", "#a9714a"]
SHIRT = ["#e0a43a", "#2f5d8a", "#c8553d", "#7fb98f", "#efe6cf"]
o = []
add = o.append
j = lambda a: R.uniform(-a, a)

# wall of tiles
add(f'<rect width="{W}" height="{H}" fill="{WALL}"/>')
tw, th = 80 * u, 40 * u
for r in range(int(H / th) + 1):
    for c in range(-1, int(W / tw) + 2):
        add(f'<rect x="{c * tw + (r % 2) * tw / 2 + 2:.1f}" y="{r * th + 2:.1f}" width="{tw - 4:.1f}" height="{th - 4:.1f}" rx="{4 * u:.1f}" fill="{TILE}" opacity="0.55"/>')

slot = 200 * u
n = int(W // slot)
n -= 1 - n % 2  # odd, so it starts and ends with an oven
left = (W - n * slot) / 2
cx = lambda k: left + (k + 0.5) * slot
counter = 590 * u

def pizza(x, y, r, stage, squash=1.0):
    g = [f'<g transform="translate({x:.1f},{y:.1f}) scale(1,{squash})">']
    g.append(f'<circle r="{r:.1f}" fill="{CRUST if stage >= 5 else DOUGH}" stroke="{CRUST}" stroke-width="{r * 0.06:.1f}"/>')
    if stage >= 1:
        g.append(f'<circle r="{r * 0.84:.1f}" fill="{SAUCE}"/>')
    if stage >= 2:
        pts = [(r * (0.76 + j(0.05)) * math.cos(a / 14 * 6.283), r * (0.76 + j(0.05)) * math.sin(a / 14 * 6.283)) for a in range(14)]
        g.append('<path d="M' + " L".join(f"{px:.1f},{py:.1f}" for px, py in pts) + f'Z" fill="{CHEESE}" stroke="{CHEESE}" stroke-width="{r * 0.08:.1f}" stroke-linejoin="round"/>')
    def scatter(count, draw, reach=0.62):
        placed = []
        for _ in range(200):
            a, d = R.uniform(0, 6.283), reach * r * math.sqrt(R.random())
            p = (d * math.cos(a), d * math.sin(a))
            if all(math.hypot(p[0] - q[0], p[1] - q[1]) > r * 0.3 for q in placed):
                placed.append(p); g.append(draw(*p))
            if len(placed) == count: break
    if stage >= 3:
        scatter(7, lambda px, py: f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{r * 0.13:.1f}" fill="{PEP}"/><circle cx="{px - r * 0.04:.1f}" cy="{py - r * 0.04:.1f}" r="{r * 0.03:.1f}" fill="#d9584a"/>')
    if stage >= 4:
        scatter(6, lambda px, py: f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{r * 0.11:.1f}" ry="{r * 0.055:.1f}" fill="{BASIL}" transform="rotate({R.uniform(0, 180):.0f} {px:.1f} {py:.1f})"/>', 0.7)
        scatter(5, lambda px, py: f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{r * 0.055:.1f}" fill="none" stroke="{OLIVE}" stroke-width="{r * 0.04:.1f}"/>', 0.7)
    if stage >= 5:
        for a in range(4):
            g.append(f'<path d="M{-r * math.cos(a * 0.785):.1f},{-r * math.sin(a * 0.785):.1f} L{r * math.cos(a * 0.785):.1f},{r * math.sin(a * 0.785):.1f}" stroke="{CRUST}" stroke-width="{r * 0.035:.1f}" opacity="0.9"/>')
    add("".join(g) + "</g>")

def oven(x):
    w, h, base = 172 * u, 250 * u, counter
    add(f'<path d="M{x - w / 2:.1f},{base:.1f} V{base - h + w / 2:.1f} A{w / 2:.1f},{w / 2:.1f} 0 0 1 {x + w / 2:.1f},{base - h + w / 2:.1f} V{base:.1f}Z" fill="{BRICK}"/>')
    for r in range(9):  # brick courses
        y = base - h + 22 * u + r * 26 * u
        for c in range(-3, 4):
            bx = x + c * 52 * u + (r % 2) * 26 * u
            if abs(bx - x) < w / 2 - 20 * u and (y > base - h + w / 2 or math.hypot(bx - x, y - (base - h + w / 2)) < w / 2 - 22 * u):
                add(f'<rect x="{bx - 22 * u:.1f}" y="{y:.1f}" width="{44 * u:.1f}" height="{18 * u:.1f}" rx="{3 * u:.1f}" fill="{BRICK2}" opacity="0.55"/>')
    mw, mh = 124 * u, 96 * u
    my = base - 34 * u
    add(f'<path d="M{x - mw / 2:.1f},{my:.1f} V{my - mh + mw / 2:.1f} A{mw / 2:.1f},{mw / 2:.1f} 0 0 1 {x + mw / 2:.1f},{my - mh + mw / 2:.1f} V{my:.1f}Z" fill="{DARK}"/>')
    add(f'<ellipse cx="{x:.1f}" cy="{my - 4 * u:.1f}" rx="{mw * 0.44:.1f}" ry="{mh * 0.55:.1f}" fill="#f08a2b" opacity="0.55"/>')
    for fx, fh in ((-34, 60), (-12, 84), (12, 70), (34, 52)):
        add(f'<path d="M{x + (fx - 13) * u:.1f},{my:.1f} Q{x + (fx - 15) * u:.1f},{my - fh * 0.6 * u:.1f} {x + fx * u:.1f},{my - fh * u:.1f} Q{x + (fx + 15) * u:.1f},{my - fh * 0.5 * u:.1f} {x + (fx + 13) * u:.1f},{my:.1f}Z" fill="#f6c443" opacity="0.9"/>')
    pizza(x, my - 6 * u, 44 * u, 5, 0.34)

def cook(x, k):
    skin, shirt = SKIN[k % len(SKIN)], SHIRT[k % len(SHIRT)]
    hy = counter - 210 * u
    # arms reach down to the pizza on the counter
    for s in (-1, 1):
        add(f'<path d="M{x + s * 50 * u:.1f},{hy + 92 * u:.1f} Q{x + s * 96 * u:.1f},{counter - 10 * u:.1f} {x + s * 62 * u:.1f},{counter + 62 * u:.1f}" fill="none" stroke="{shirt}" stroke-width="{26 * u:.1f}" stroke-linecap="round"/>')
    add(f'<path d="M{x - 62 * u:.1f},{counter:.1f} V{hy + 96 * u:.1f} Q{x - 62 * u:.1f},{hy + 62 * u:.1f} {x - 26 * u:.1f},{hy + 58 * u:.1f} H{x + 26 * u:.1f} Q{x + 62 * u:.1f},{hy + 62 * u:.1f} {x + 62 * u:.1f},{hy + 96 * u:.1f} V{counter:.1f}Z" fill="{shirt}"/>')
    add(f'<path d="M{x - 36 * u:.1f},{counter:.1f} V{hy + 86 * u:.1f} H{x + 36 * u:.1f} V{counter:.1f}Z" fill="#f7f1e3"/>')
    add(f'<rect x="{x - 12 * u:.1f}" y="{hy + 34 * u:.1f}" width="{24 * u:.1f}" height="{30 * u:.1f}" fill="{skin}"/>')
    add(f'<circle cx="{x:.1f}" cy="{hy:.1f}" r="{44 * u:.1f}" fill="{skin}"/>')
    for s in (-1, 1):
        add(f'<circle cx="{x + s * 16 * u:.1f}" cy="{hy + 4 * u:.1f}" r="{4.5 * u:.1f}" fill="{DARK}"/>')
    add(f'<path d="M{x - 13 * u:.1f},{hy + 20 * u:.1f} Q{x:.1f},{hy + 32 * u:.1f} {x + 13 * u:.1f},{hy + 20 * u:.1f}" fill="none" stroke="{DARK}" stroke-width="{3.5 * u:.1f}" stroke-linecap="round"/>')
    # the hat
    add(f'<rect x="{x - 40 * u:.1f}" y="{hy - 62 * u:.1f}" width="{80 * u:.1f}" height="{36 * u:.1f}" rx="{5 * u:.1f}" fill="#ffffff"/>')
    for dx, rr in ((-30, 26), (0, 32), (30, 26)):
        add(f'<circle cx="{x + dx * u:.1f}" cy="{hy - 76 * u:.1f}" r="{rr * u:.1f}" fill="#ffffff"/>')

# ticket rail
ry = 64 * u
add(f'<rect x="0" y="{ry - 9 * u:.1f}" width="{W}" height="{18 * u:.1f}" fill="#cfd4d2"/><rect x="0" y="{ry + 5 * u:.1f}" width="{W}" height="{4 * u:.1f}" fill="#9aa3a0"/>')
x = 40 * u
while x < W - 60 * u:
    tw2, th2, rot = 74 * u, R.uniform(96, 130) * u, j(5)
    g = [f'<g transform="translate({x:.1f},{ry:.1f}) rotate({rot:.1f})">', f'<rect x="{-tw2 / 2:.1f}" y="0" width="{tw2:.1f}" height="{th2:.1f}" fill="#fbf6e6"/>']
    for ln in range(int((th2 - 26 * u) / (13 * u))):
        g.append(f'<rect x="{-tw2 / 2 + 9 * u:.1f}" y="{(16 + ln * 13) * u:.1f}" width="{R.uniform(0.35, 0.78) * tw2:.1f}" height="{4.5 * u:.1f}" rx="{2 * u:.1f}" fill="{[DARK, DARK, SAUCE, BASIL][ln % 4]}" opacity="0.75"/>')
    add("".join(g) + "</g>")
    x += R.uniform(92, 150) * u

for k in range(n):
    (oven if k % 2 == 0 else lambda x: cook(x, k // 2))(cx(k))

# the counter, and a pizza in front of everyone
add(f'<rect x="0" y="{counter:.1f}" width="{W}" height="{H - counter:.1f}" fill="{WOOD}"/><rect x="0" y="{counter:.1f}" width="{W}" height="{14 * u:.1f}" fill="{WOOD2}"/>')
for gy in (70, 150, 235):
    add(f'<path d="M0,{counter + gy * u:.1f} Q{W / 2:.1f},{counter + (gy + j(14)) * u:.1f} {W},{counter + gy * u:.1f}" fill="none" stroke="{WOOD2}" stroke-width="{3 * u:.1f}" opacity="0.6"/>')
for k in range(n):
    stage = 5 if k % 2 == 0 else [1, 3, 2, 4, 0, 3, 2][(k // 2) % 7]
    y = counter + 165 * u
    if k % 2 == 0:
        add(f'<circle cx="{cx(k):.1f}" cy="{y:.1f}" r="{98 * u:.1f}" fill="{WOOD2}"/>')  # a board under the finished ones
    pizza(cx(k), y, 84 * u, stage)
for k in range(1, n, 2):  # hands, on top of the pizzas' edges
    for s in (-1, 1):
        add(f'<path d="M{cx(k) + s * 76 * u:.1f},{counter - 6 * u:.1f} L{cx(k) + s * 66 * u:.1f},{counter + 58 * u:.1f}" stroke="{SHIRT[(k // 2) % len(SHIRT)]}" stroke-width="{26 * u:.1f}" stroke-linecap="round"/>')
        add(f'<circle cx="{cx(k) + s * 64 * u:.1f}" cy="{counter + 70 * u:.1f}" r="{17 * u:.1f}" fill="{SKIN[(k // 2) % len(SKIN)]}"/>')

print(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">' + "".join(o) + "</svg>", file=open(sys.argv[3], "w"))
