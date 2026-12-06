"""Cover: leafcutter ants carry square tiles of a leaf to the nest along parallel trails.
   python3 covers/leafcutters.py <width> <height> <out.svg>     (seeded, so it draws the same every time)"""
import math, random, sys

W, H = int(sys.argv[1]), int(sys.argv[2])
R = random.Random(7)
PAPER, INK, GREEN, DEEP, BROWN, MUTED = "#0c0c0b", "#ece8df", "#4f8f6a", "#17301f", "#c08a62", "#5b5750"
out = []
j = lambda a: R.uniform(-a, a)

def wob(points, amp=1.6, close=False):
    """A slightly unsteady line through points."""
    p = [(x + j(amp), y + j(amp)) for x, y in points]
    d = f"M{p[0][0]:.1f},{p[0][1]:.1f}"
    for i in range(1, len(p)):
        (x0, y0), (x1, y1) = p[i - 1], p[i]
        d += f" Q{(x0 + x1) / 2 + j(amp):.1f},{(y0 + y1) / 2 + j(amp):.1f} {x1:.1f},{y1:.1f}"
    return d + ("Z" if close else "")

def path(d, stroke=INK, w=2, fill="none", extra=""):
    out.append(f'<path d="{d}" stroke="{stroke}" stroke-width="{w}" fill="{fill}" stroke-linecap="round" stroke-linejoin="round" {extra}/>')

def ring(cx, cy, rx, ry, n=28, amp=2.0):
    return wob([(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)], amp, True)

def tile(cx, cy, s, rot, fill=GREEN):
    c = [(-s / 2, -s / 2), (s / 2, -s / 2), (s / 2, s / 2), (-s / 2, s / 2)]
    a = math.radians(rot)
    pts = [(cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)) for x, y in c]
    path(wob(pts, 0.8, True), DEEP, 1.6, fill)
    # one vein, so it reads as leaf
    path(wob([pts[0], pts[2]], 0.6), DEEP, 1.1)

def ant(x, y, ang, k=1.0, carrying=True):
    out.append(f'<g transform="translate({x:.1f},{y:.1f}) rotate({ang:.1f}) scale({k})">')
    for lx, reach in ((-7, -11), (0, 1), (7, 13)):
        for s in (-1, 1):
            path(wob([(lx, 0), (lx + reach * 0.45, s * 11), (lx + reach + j(2), s * (19 + j(2)))], 0.5), BROWN, 1.7)
    for s in (-1, 1):
        path(wob([(17, s * 2), (25, s * 8), (31 + j(2), s * (9 + j(2)))], 0.5), BROWN, 1.4)
    path(ring(-19, 0, 12, 7.5, 14, 0.7), BROWN, 1.6, BROWN)
    path(ring(-1, 0, 8, 5, 12, 0.5), BROWN, 1.6, BROWN)
    path(ring(13, 0, 6, 5.5, 12, 0.5), BROWN, 1.6, BROWN)
    if carrying:
        tile(30, 0, 26, j(14))
    out.append("</g>")

out.append(f'<rect width="{W}" height="{H}" fill="{PAPER}"/>')
cy = H / 2
U = min(H, W * 0.4)  # the unit things are sized by, so a taller frame only adds air

# the leaf, on the left: a grid of tiles with the near edge already cut away
lx0, lx1 = W * 0.045, W * 0.335
half = U * 0.40
COLS = 16
cell = (lx1 - lx0) / COLS
def leaf_half(x):  # how far the leaf reaches above and below its midrib at x
    t = (x - lx0) / (lx1 - lx0)
    return half * math.sin(math.pi * min(1, t * 0.6)) ** 0.85
rowsN = int(half // cell)
gone = {}
for r in range(-rowsN, rowsN):
    gone[r] = R.choice([1, 2, 3, 3, 4, 5])  # tiles already taken from this row
for c in range(COLS):
    for r in range(-rowsN, rowsN):
        x, y = lx0 + c * cell, cy + r * cell
        mid = abs(y + cell / 2 - cy)
        if mid > leaf_half(x + cell / 2):
            continue
        if c >= COLS - gone[r]:
            path(wob([(x, y), (x + cell, y), (x + cell, y + cell), (x, y + cell)], 0.8, True), MUTED, 1, "none", 'stroke-dasharray="3 6" opacity="0.55"')
        else:
            path(wob([(x, y), (x + cell, y), (x + cell, y + cell), (x, y + cell)], 0.9, True), DEEP, 1.6, GREEN)
path(wob([(lx0 - 30, cy), (lx0 + (lx1 - lx0) * 0.5, cy + 2), (lx1 - cell * 3, cy)], 1.2), DEEP, 4)  # midrib
path(wob([(lx0 - 70, cy + 6), (lx0 - 30, cy)], 1.2), GREEN, 5)  # stem

# the nest, on the right: a mound seen from above
nx, ny = W * 0.875, cy
for i, rr in enumerate((1.0, 0.78, 0.57, 0.37)):
    path(ring(nx, ny, U * 0.30 * rr, U * 0.27 * rr, 30, 3), BROWN, 2.2 - i * 0.2, "none", f'opacity="{0.6 + i * 0.12}"')
path(ring(nx, ny, U * 0.062, U * 0.055, 18, 1.5), BROWN, 2.4, "#050505")
for _ in range(70):  # grains of soil on the mound
    a, d = R.uniform(0, 2 * math.pi), R.uniform(0.28, 1.0)
    out.append(f'<circle cx="{nx + math.cos(a) * d * U * 0.29:.1f}" cy="{ny + math.sin(a) * d * U * 0.26:.1f}" r="{R.uniform(1.2, 2.6):.1f}" fill="{BROWN}" opacity="{R.uniform(0.25, 0.6):.2f}"/>')

# trails: parallel out of the leaf, drawn together at the nest
lanes = 6
placed = []
k = U / 800
for n in range(lanes):
    f = n / (lanes - 1) - 0.5
    y0 = cy + f * U * 0.66
    y1 = ny + f * U * 0.16
    p0, p1, p2, p3 = (lx1 + 10, y0), (W * 0.60, y0), (W * 0.70, y1), (nx - U * 0.30, y1)
    def at(t):
        m = 1 - t
        x = m**3 * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t**3 * p3[0]
        y = m**3 * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t**3 * p3[1]
        dx = 3 * m * m * (p1[0] - p0[0]) + 6 * m * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0])
        dy = 3 * m * m * (p1[1] - p0[1]) + 6 * m * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1])
        return x, y, math.degrees(math.atan2(dy, dx))
    path(wob([at(i / 40)[:2] for i in range(41)], 0.8), MUTED, 1.3, "none", 'stroke-dasharray="2 9" opacity="0.7"')
    path(wob([p3, (nx - U * 0.06, ny + f * U * 0.03)], 0.8), MUTED, 1.3, 'none', 'stroke-dasharray="2 9" opacity="0.7"')
    t = R.uniform(0.02, 0.10)
    while t < 0.97:
        x, y, a = at(t)
        if all(math.hypot(x - px, y - py) > 78 * k for px, py in placed):  # no ant on top of another
            placed.append((x, y))
            ant(x, y + j(3), a + j(5), k * 1.15)
        t += R.uniform(0.17, 0.23)

print(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">' + "".join(out) + "</svg>", file=open(sys.argv[3], "w"))
