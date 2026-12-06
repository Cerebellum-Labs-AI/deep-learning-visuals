"""Cover: 32 loose threads (one warp) run in from the right and are woven into cloth.
   python3 covers/loom.py <width> <height> <out.svg>"""
import math, random, sys

W, H = int(sys.argv[1]), int(sys.argv[2])
R = random.Random(11)
BG, WEFT = "#10231a", "#2c6a4c"
STRIPE = ["#efe6cf", "#efe6cf", "#e0a43a", "#c8553d", "#efe6cf", "#7fb98f", "#efe6cf", "#e0a43a"]
N = 32
pitch = H * 0.86 / N
top = (H - pitch * N) / 2
fell = W * 0.50  # where cloth ends and loose thread begins
colsN = int(fell // pitch) + 1
o = [f'<rect width="{W}" height="{H}" fill="{BG}"/>']
colour = lambda r: STRIPE[(r // 2) % len(STRIPE)]

def over(r, c):  # a diamond twill: where the warp thread shows on top
    return (abs((c % 16) - 8) + abs((r % 16) - 8)) % 4 < 2

# the cloth
x0 = fell - colsN * pitch
for c in range(colsN):
    for r in range(N):
        x, y = x0 + c * pitch, top + r * pitch
        g = pitch * 0.10
        if over(r, c):
            o.append(f'<rect x="{x - g:.1f}" y="{y + g:.1f}" width="{pitch + 2 * g:.1f}" height="{pitch - 2 * g:.1f}" rx="{pitch * 0.28:.1f}" fill="{colour(r)}"/>')
        else:
            o.append(f'<rect x="{x + g:.1f}" y="{y - g:.1f}" width="{pitch - 2 * g:.1f}" height="{pitch + 2 * g:.1f}" rx="{pitch * 0.28:.1f}" fill="{WEFT}"/>')

# the loose threads: straight where they meet the cloth, freer the further out they are
for r in range(N):
    y = top + (r + 0.5) * pitch
    amp, wave, phase = R.uniform(0.5, 1.5) * pitch * 1.6, R.uniform(0.16, 0.30) * W, R.uniform(0, 6.28)
    drift = R.uniform(-1, 1) * pitch * 2.2
    pts = []
    for i in range(121):
        t = i / 120
        x = fell + t * (W - fell + 40)
        ease = t * t * (3 - 2 * t)
        pts.append((x, y + ease * (amp * math.sin(phase + (x - fell) / wave * 6.28) + drift * t)))
    d = "M" + " L".join(f"{x:.1f},{yy:.1f}" for x, yy in pts)
    o.append(f'<path d="{d}" fill="none" stroke="{BG}" stroke-width="{pitch * 1.0:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
    o.append(f'<path d="{d}" fill="none" stroke="{colour(r)}" stroke-width="{pitch * 0.62:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')

# the shuttle, part-way through its pass, trailing the weft
sx, sy, sl, sw = fell + pitch * 2.2, H * 0.36, H * 0.30, pitch * 2.3
o.append(f'<path d="M{sx:.1f},{sy + sl / 2:.1f} L{sx:.1f},{H + 10}" stroke="{WEFT}" stroke-width="{pitch * 0.62:.1f}" stroke-linecap="round"/>')
o.append(f'<path d="M{sx},{sy - sl / 2} Q{sx + sw},{sy} {sx},{sy + sl / 2} Q{sx - sw},{sy} {sx},{sy - sl / 2}Z" fill="#b9793f" stroke="{BG}" stroke-width="{pitch * 0.3:.1f}"/>')
o.append(f'<rect x="{sx - sw * 0.2:.1f}" y="{sy - sl * 0.2:.1f}" width="{sw * 0.4:.1f}" height="{sl * 0.4:.1f}" rx="{sw * 0.2:.1f}" fill="{WEFT}"/>')

print(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">' + "".join(o) + "</svg>", file=open(sys.argv[3], "w"))
