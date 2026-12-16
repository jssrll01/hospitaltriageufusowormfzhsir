import math, struct, zlib
A = (0x1D, 0x6F, 0xD6)
B = (0x10, 0xB9, 0x81)

def rr(px, py, cx, cy, hx, hy, r):
    qx = abs(px - cx) - hx + r
    qy = abs(py - cy) - hy + r
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r

def seg(px, py, ax, ay, bx, by):
    dx = bx - ax
    dy = by - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)

def cov(d):
    return max(0.0, min(1.0, 0.5 - d))

def render(S, mode):
    k = {'any': 1.0, 'mask': 0.74, 'apple': 0.9}[mode]
    c = S / 2.0
    L = 0.27 * S * k
    T = 0.085 * S * k
    R = 0.035 * S * k
    W = 0.014 * S * k
    raw = [(-0.085, 0), (-0.045, 0), (-0.02, -0.07), (0.02, 0.07), (0.045, 0), (0.085, 0)]
    pts = [(c + x * S * k, c + y * S * k) for x, y in raw]
    rows = []
    for y in range(S):
        row = bytearray([0])
        for x in range(S):
            px = x + 0.5
            py = y + 0.5
            a = cov(rr(px, py, c, c, c, c, 0.225 * S)) if mode == 'any' else 1.0
            if a <= 0:
                row += bytes((0, 0, 0, 0))
                continue
            t = (px + py) / (2.0 * S)
            col = [A[i] + (B[i] - A[i]) * t for i in range(3)]
            hl = max(0.0, 1.0 - math.hypot(px - 0.22 * S, py - 0.12 * S) / (0.9 * S)) * 0.18
            col = [v + (255 - v) * hl for v in col]
            bg = col[:]
            ca = cov(min(rr(px, py, c, c, L, T, R), rr(px, py, c, c, T, L, R)))
            if ca > 0:
                col = [v * (1 - ca) + 255 * ca for v in col]
                if abs(px - c) < T + 2 and abs(py - c) < 0.1 * S * k:
                    pd = min(seg(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]) for i in range(len(pts) - 1)) - W
                    pp = cov(pd) * ca
                    if pp > 0:
                        col = [col[i] * (1 - pp) + bg[i] * pp for i in range(3)]
            row += bytes((int(col[0] + 0.5), int(col[1] + 0.5), int(col[2] + 0.5), int(a * 255 + 0.5)))
        rows.append(bytes(row))
    return rows

def png(path, S, rows):
    raw = b''.join(rows)
    def ch(t, d):
        b = struct.pack('>I', len(d)) + t + d
        return b + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', S, S, 8, 6, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 9)) + ch(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(data)

for name, S, mode in [('icon-192.png', 192, 'any'), ('icon-512.png', 512, 'any'), ('maskable-512.png', 512, 'mask'), ('apple-touch-icon.png', 180, 'apple')]:
    png('public/' + name, S, render(S, mode))
    print('wrote', name)
