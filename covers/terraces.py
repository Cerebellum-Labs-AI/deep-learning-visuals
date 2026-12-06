"""Cover: rice terraces, one planter working along each terrace, all of them at once.
   python3 covers/terraces.py <width> <height> <out.svg>"""
import math, random, sys

W, H = int(sys.argv[1]), int(sys.argv[2])
R = random.Random(5)
SKY, SUN, FAR, NEAR = "#f6dca6", "#e9703a", "#3f7f5f", "#1f4d38"
WATER = ["#a9d8c2", "#9ccfb8", "#b5dfc9"]
WALL, SHOOT, HAT, HATLINE, SHIRT = "#5a3d24", "#1e6a3c", "#f4e6b8", "#c9952f", ["#c8553d", "#e0a43a", "#2f5d8a", "#c8553d", "#efe6cf"]
o = []
hz = H * 0.34
N = 9
pts = lambda f, n=80: [(W * i / n, f(W * i / n)) for i in range(n + 1)]
poly = lambda p, fill, extra="": o.append(f'<path d="M' + " L".join(f"{x:.1f},{y:.1f}" for x, y in p) + f'Z" fill="{fill}" {extra}/>')

o.append(f'<rect width="{W}" height="{H}" fill="{SKY}"/>')
o.append(f'<circle cx="{W * 0.74:.0f}" cy="{hz * 0.52:.0f}" r="{H * 0.085:.0f}" fill="{SUN}"/>')
def ridge(base, amp, f1, f2, ph):
    return lambda x: base - amp * (0.6 * math.sin(x / W * f1 + ph) + 0.4 * math.sin(x / W * f2 + ph * 2.3)) 
poly(pts(ridge(hz * 0.72, hz * 0.26, 7, 17, 1.0)) + [(W, hz + 5), (0, hz + 5)], FAR)
poly(pts(ridge(hz * 0.92, hz * 0.16, 5, 13, 4.0)) + [(W, hz + 5), (0, hz + 5)], NEAR)

o.append(f'<rect y="{hz - 2:.0f}" width="{W}" height="{H}" fill="{WATER[0]}"/>')
people = []

def edge(i):  # the upper edge of terrace i; they bow around the hill and open out toward the viewer
    t = i / N
    y = hz + (H * 1.04 - hz) * t ** 1.45
    amp = H * (0.012 + 0.05 * t)
    return lambda x: y + amp * math.sin(x / W * 4.4 + 0.9 + i * 0.2) + amp * 0.5 * math.sin(x / W * 9.5 + i * 1.1)

def planter(x, y, s, shirt):
    o.append(f'<ellipse cx="{x:.1f}" cy="{y + s * 0.62:.1f}" rx="{s * 0.95:.1f}" ry="{s * 0.16:.1f}" fill="none" stroke="#ffffff" stroke-width="{s * 0.07:.1f}" opacity="0.7"/>')
    for dx in (-0.22, 0.2):
        o.append(f'<path d="M{x + dx * s:.1f},{y + s * 0.1:.1f} L{x + dx * s:.1f},{y + s * 0.6:.1f}" stroke="{WALL}" stroke-width="{s * 0.13:.1f}" stroke-linecap="round"/>')
    o.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{s * 0.5:.1f}" ry="{s * 0.34:.1f}" fill="{shirt}"/>')
    o.append(f'<path d="M{x - s * 0.5:.1f},{y:.1f} L{x - s * 0.86:.1f},{y + s * 0.5:.1f}" stroke="{shirt}" stroke-width="{s * 0.15:.1f}" stroke-linecap="round"/>')
    hx, hy = x - s * 0.42, y - s * 0.3
    o.append(f'<path d="M{hx - s * 0.72:.1f},{hy + s * 0.2:.1f} L{hx:.1f},{hy - s * 0.42:.1f} L{hx + s * 0.72:.1f},{hy + s * 0.2:.1f} Q{hx:.1f},{hy + s * 0.42:.1f} {hx - s * 0.72:.1f},{hy + s * 0.2:.1f}Z" fill="{HAT}" stroke="{HATLINE}" stroke-width="{s * 0.07:.1f}" stroke-linejoin="round"/>')

for i in range(N):
    up, dn = edge(i), edge(i + 1)
    a, b = pts(up), pts(dn)
    poly(a + b[::-1], WATER[i % 3])
    depth = dn(W / 2) - up(W / 2)
    front = W * (0.50 + 0.30 * math.sin(i * 1.9 + 0.6))  # how far along this terrace the planting has got
    rows = max(2, min(7, int(depth / (H * 0.022))))
    step = depth * 0.30 if depth < H * 0.08 else H * 0.026
    for r in range(rows):
        f = (r + 0.8) / (rows + 0.6)
        x = (r % 2) * step / 2
        while x < front - step * 0.6:
            local = dn(x) - up(x)
            y = up(x) + local * f
            h = min(step * 0.55, local / (rows + 1) * 0.85)
            if local < H * 0.012:
                x += step
                continue
            o.append(f'<path d="M{x - h * 0.45:.1f},{y - h:.1f} L{x:.1f},{y:.1f} L{x + h * 0.45:.1f},{y - h:.1f} M{x:.1f},{y:.1f} L{x:.1f},{y - h * 1.15:.1f}" stroke="{SHOOT}" stroke-width="{max(1.2, h * 0.16):.1f}" fill="none" stroke-linecap="round"/>')
            x += step
    o.append(f'<path d="M' + " L".join(f"{x:.1f},{y:.1f}" for x, y in b) + f'" fill="none" stroke="{WALL}" stroke-width="{max(3, depth * 0.09):.1f}" stroke-linecap="round"/>')
    o.append(f'<path d="M' + " L".join(f"{x:.1f},{y - max(3, depth * 0.09) * 0.75:.1f}" for x, y in b) + f'" fill="none" stroke="{SHOOT}" stroke-width="{max(1.5, depth * 0.035):.1f}"/>')
    if depth > H * 0.035:
        fd = dn(front) - up(front)
        people.append((front + step * 0.6, up(front) + fd * 0.42, min(fd * 0.5, H * 0.085), SHIRT[i % len(SHIRT)]))

for q in people:
    planter(*q)

print(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">' + "".join(o) + "</svg>", file=open(sys.argv[3], "w"))
