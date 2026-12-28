"""The later pages of the picture book: a castle, dinosaurs, outer space, a circus, a reef, deep snow and a giant's garden. Same card, same scissors as paper.py."""
def cut2(p, pts, col, c2=None, pos=(0, 0, 0), ry=0, th=.12, border=.12, surf='card', warp=None): return card(p, pts, col, pos, (0, ry, 0), th, border, surf, c2, warp)
bkdisc, bkpuff, bkstar = ring, blob, starry # other files use these names for something else
def bkgem(p, r, pos, col, surf='card'):
    V = [(0, 0, .42 * r), (0, 0, -.42 * r)] + [(x, y, 0) for x, y in bkstar(r, .5)]; p.a(G([tuple(np.array(q) + np.array(pos)) for q in V], [(0, 2 + i, 2 + (i + 1) % 10) for i in range(10)] + [(1, 2 + (i + 1) % 10, 2 + i) for i in range(10)], 1), col, surf); return p
def bkmirror(pts): return pts + [(-x, y) for x, y in pts[::-1] if abs(x) > 1e-4]
def oval(rx, ry, n=22, x=0, y=0): return [(x + cos(i / n * 2 * pi) * rx, y + sin(i / n * 2 * pi) * ry) for i in range(n)]
def googly(p, pos, r=.3, ry=0, look=(0, 0)): # a stuck-on eye
    card(p, bkdisc(r, 14), '#ffffff', pos, (0, ry, 0), .06, 0); q = (pos[0] + sin(ry) * .05 + look[0] * r * .3, pos[1] + look[1] * r * .3, pos[2] + cos(ry) * .05); card(p, bkdisc(r * .5, 12), INKC, q, (0, ry, 0), .06, 0)
def pennant(p, x, y, z, col, s=1.): p.a(tube([(x, y, z), (x, y + 1.9 * s, z)], .05 * s, 5, 1), KRAFT, 'card'); card(p, [(0, 0), (1.2 * s, .32 * s), (0, .7 * s)], col, (x, y + 1.15 * s, z), (0, .3, 0), .04, .04, warp=lambda a, b, c: (a, b, c + .12 * sin(a * 4)))
# ------------------------------------------------------------ the castle
def ptower(v, far):
    p = P2(); wl, w2, rf, r2 = [('#e9dcc6', '#d8c5a6', '#5a62c8', '#7f88e6'), ('#dfe3ee', '#c5ccdf', '#e4553c', '#ff8468')][v]; n = 12; hh = (9, 6.4)[v]; can(p, wl, 2.3, 2.1, hh, n, (0, -.4, 0), w2); can(p, w2, 2.75, 2.75, 1.0, n, (0, hh - .5, 0), wl)
    for i in range(6 if far else 12): a = i / (6 if far else 12) * 2 * pi; p.a(box(.62, .75, .4, b=0).at((sin(a) * 2.55, hh + .85, cos(a) * 2.55), (0, a, 0)), wl if i % 2 else w2, 'card')
    can(p, rf, 2.3, .03, 4.6, n, (0, hh + .5, 0), r2); pennant(p, 0, hh + 4.9, 0, '#ffd23a')
    for i, (a, y) in enumerate(((0, .28), (pi / 2, .5), (pi, .36), (-pi / 2, .62), (.5, .72))): R = 2.27 - .2 * y; card(p, [(-.42, 0), (.42, 0), (.42, .9), (0, 1.45), (-.42, .9)], '#ffd873', (sin(a) * R, hh * y, cos(a) * R), (0, a, 0), .07, .1, 'lamp')
    card(p, [(-.8, 0), (.8, 0), (.8, 1.5), (0, 2.4), (-.8, 1.5)], '#8a5a3a', (0, -.1, 2.32), (-.02, 0, 0), .1, .12, c2='#a87449'); return p
def pknight(v, far): # stands to attention, holding a paper lance
    p = P2(); a, b = '#aab6c8', '#d3dcea'; cut2(p, [(-.75, 0), (.75, 0), (.6, 1.5), (.95, 2.3), (-.95, 2.3), (-.6, 1.5)], a, b); cut2(p, bkmirror([(0, 2.1), (.62, 2.2), (.7, 3.1), (.35, 3.65), (0, 3.75)]), b, '#eef3f9', (0, 0, .1)); card(p, rect(.95, .16, 0, 2.85), INKC, (0, 0, .2), th=.05, border=0); cut2(p, [(-.6, .7), (0, .1), (.6, .7), (.6, 1.7), (-.6, 1.7)], '#e4553c', '#ff8468', (.35, .1, .3), .1); bkgem(p, .32, (.35, 1.4, .42), '#ffd23a', 'foil'); p.a(tube([(-1.1, 0, .15), (-1.1, 4.6, .15)], .06, 5, 1), KRAFT, 'card'); card(p, [(-.2, 4.5), (.2, 4.5), (0, 5.3)], '#dfe6f0', (-1.1, 0, .15), th=.05, border=.04); card(p, [(0, 0), (.3, .8), (.05, 1.3), (-.5, 1.1), (-.35, .5)], '#ff6f8f', (0, 3.6, 0), th=.06, border=.06); return p
def pdragon(v, far): # peers over the castle wall: a neck of folded rings, a head, two wings
    p = P2(); A, B, C = '#3fae7a', '#74cfa0', '#ffd873'; pts = [(0, -2, 0), (-1.5, 5, 0), (1.5, 11, 1), (0, 17, 3), (0, 19.5, 7)]; c = spline(pts, 18)
    for i in range(18): q = c[i]; d = unit(c[i + 1] - c[i]); R = 2.6 - i * .085; g = lathe([(R * .82, -.55), (R, 0), (R * .82, .75)], seg=8 if far else 12, sharp=20); up = np.array([0, 1, 0.]); ax = np.cross(up, d); an = math.acos(max(-1, min(1, d[1]))); M = Matrix.Rotation(an, 3, Vector(ax) if np.linalg.norm(ax) > 1e-5 else Vector((1, 0, 0))); p.a(G(g.v @ np.array(M).T + (q + c[i + 1]) / 2, g.f, 20), A if i % 2 else B, 'card')
    for e in (-1, 1):
        o = lambda q: q if e > 0 else q[::-1]; f = lambda x, y, z: (e * x, 19 + y, 7 + z); sheet(p, o([f(0, 2.2, -1.5), f(1.9, .6, -1.5), f(0, 1.1, 3.6)]), B, th=.12); sheet(p, o([f(0, 1.1, 3.6), f(1.9, .6, -1.5), f(1.2, -.5, 3.4)]), A, th=.12); sheet(p, o([f(0, -.9, 3.6), f(1.2, -.5, 3.4), f(1.9, -.6, -1.5), f(0, -1.6, -1.5)]), A, th=.12); sheet(p, o([f(.5, 1.9, -1.4), f(1.6, 1.0, -1.4), f(2.0, 4.6, -3.6)]), C, th=.1); p.a(ball((.5, .6, .5), f(1.05, 1.75, .1), seg=10), '#ffffff', 'card').a(ball((.24, .3, .24), f(1.2, 1.85, .5), seg=8), INKC, 'card').a(ball(.2, f(.6, .75, 3.5), seg=8), INKC, 'card')
        for k in range(3): sheet(p, o([(e * 1.6, 9 + k * .3, 0), (e * (9 + k * 1.2), 17 - k * 3.6, -1.5), (e * (8.6 + k * .8), 12.4 - k * 3.2, -1.2)]), [A, B, C][k], th=.1)
    for i in range(3, 17, 2): q = c[i]; card(p, [(-.5, 0), (.5, 0), (0, 1.7)], '#ff8a4a', tuple(q + np.array([0, .6, -2.2 + i * .05])), (-.7, H, 0), .1, .1)
    return p
# ------------------------------------------------------------ dinosaurs
def spots(p, l, col, z): [card(p, oval(r, r * .8, 12), col, (x, y, z), th=.05, border=0) for x, y, r in l]
def pdino(v, far):
    p = P2()
    if v == 0: # the long one
        A, B = '#5fbf8a', '#97e0b2'; body = [(-7.6, 1.1), (-5, 2.6), (-3, 4.6), (0, 5.4), (2.6, 5.0), (4.0, 6.8), (4.9, 10.2), (5.4, 11.6), (6.6, 12.2), (8, 11.7), (8.2, 10.9), (6.9, 10.5), (6.2, 9.4), (5.6, 6), (4.6, 3.2), (3.3, 1.9), (0, 1.6), (-3, 1.7), (-5, 1.3)]; cut2(p, body, A, B, (0, 0, 0), 0, .3, .22)
        for x, z in ((-1.9, .5), (2.1, .5), (-1.1, -.5), (2.9, -.5)): cut2(p, [(-.85, -.3), (.85, -.3), (.75, 1.5), (1, 3), (-1, 3), (-.75, 1.5)], A if z > 0 else '#48a676', B if z > 0 else None, (x, 0, z), 0, .22, .14)
        for z in (.24, -.24): spots(p, [(-2, 4, .55), (-.4, 4.6, .4), (1.2, 3.8, .6), (3, 4.2, .4), (4.8, 8, .4)], '#ffd873', z); card(p, bkdisc(.3, 12), '#ffffff', (6.6, 11.6, z * 1.05), th=.05, border=0); card(p, bkdisc(.15, 10), INKC, (6.7, 11.6, z * 1.2), th=.05, border=0)
    elif v == 1: # the one with plates
        A, B = '#f0945a', '#ffc28a'; cut2(p, [(-4.6, .8), (-3.4, 2.1), (-1.6, 3.8), (.4, 4), (2, 3), (3, 2.7), (3.9, 2.3), (4, 1.6), (3, 1.3), (1.8, 1.1), (-2, 1.1)], A, B, (0, 0, 0), 0, .3, .2)
        for i in range(6): x = -3.1 + i * 1.02; y = (2.1, 3.1, 3.8, 3.9, 3.4, 2.6)[i]; s = (.7, 1, 1.25, 1.2, .9, .6)[i]; card(p, [(-.6 * s, -.3), (.6 * s, -.3), (.75 * s, .8 * s), (0, 1.9 * s), (-.75 * s, .8 * s)], '#7a56c8' if i % 2 else '#a888ea', (x, y, .12 if i % 2 else -.12), (0, 0, -.12 + i * .02), .12, .1)
        for x, z in ((-1.5, .45), (1.3, .45), (-.9, -.45), (1.7, -.45)): cut2(p, rect(.9, 1.9, 0, -.3), A if z > 0 else '#d97a42', None, (x, 0, z), 0, .2, .1)
        for z in (.24, -.24): card(p, bkdisc(.2, 10), '#ffffff', (3.3, 2.25, z), th=.05, border=0); card(p, bkdisc(.1, 8), INKC, (3.35, 2.25, z * 1.2), th=.05, border=0)
    else: # the one with the teeth
        A, B = '#7a68d8', '#b0a2f4'; cut2(p, [(-5, 2.6), (-3, 3), (-1.2, 4.2), (.6, 5.6), (1.3, 7.6), (2.4, 8.6), (4.4, 8.4), (5.1, 7.3), (4.9, 6.7), (3.2, 6.5), (4.6, 6), (4.4, 5.5), (2.6, 5.3), (2.3, 3.8), (1.4, 2.6), (-.4, 2), (-2.6, 2.1)], A, B, (0, 0, 0), 0, .3, .2); [card(p, [(-.14, 0), (.14, 0), (0, -.42)], '#ffffff', (3.5 + i * .36, 6.75, 0), th=.36, border=0) for i in range(4)]
        for x, z in ((-.3, .45), (.5, -.45)): cut2(p, [(-1.1, -.3), (1.2, -.3), (.9, .3), (.1, .5), (.6, 1.8), (.9, 3.2), (-.8, 3.2), (-.7, 1.6)], A if z > 0 else '#6353bd', None, (x, 0, z), 0, .22, .12)
        for z in (.26, -.26): cut2(p, [(0, 0), (.9, .1), (1.2, -.4), (.8, -.5), (.6, -.2), (0, -.4)], B, None, (2, 4.6, z), 0, .1, .05); card(p, bkdisc(.3, 12), '#ffffff', (3.0, 7.7, z), th=.05, border=0); card(p, bkdisc(.14, 10), INKC, (3.1, 7.7, z * 1.2), th=.05, border=0); spots(p, [(-2.6, 2.8, .3), (-1, 3.4, .42), (.4, 4.2, .4)], '#ff9f5a', z)
    return p
def pegg(v, far): p = P2(); n = 10; p.a(lathe([(0, 0), (.7, .1), (1.05, .7), (.95, 1.35), (.5, 1.95), (0, 2.15)], seg=n if far else 16, sharp=25), '#fff3dc', 'card'); [card(p, bkdisc(.2 + .06 * (i % 3), 8), ['#5fbf8a', '#f0945a', '#7a68d8'][i % 3], (sin(i * 2.1) * (.95 - abs(.8 - y) * .3), y, cos(i * 2.1) * (.95 - abs(.8 - y) * .3)), (0, i * 2.1, 0), .06, 0) for i, y in enumerate((.6, 1.1, .8, 1.4, .5, 1.2, .9))]; [card(p, [(0, 0), (.5, 1.0), (.1, .9), (-.3, .3)], '#c9a060', (sin(i * 1.05) * 1.1, -.1, cos(i * 1.05) * 1.1), (-.4, i * 1.05, 0), .05, .04) for i in range(6)]; return p
def pvolcano(v, far):
    p = P2(); n = 14; cs = [('#8a5a4a', '#a8705a'), ('#74493c', '#93604c')]
    for i in range(5): u, w = i / 5, (i + 1) / 5; R = lambda t: 24 * (1 - t) ** 1.35 + 5; can(p, cs[i % 2][0], R(u), R(w), 7.2, n, (0, -2 + i * 7, 0), cs[i % 2][1])
    can(p, '#ff7a3a', 4.6, 4.2, .6, n, (0, 33, 0), '#ffd23a', 'lamp')
    for i in range(7): a = i * .9; card(p, [(-1.3, 0), (1.3, 0), (.8, -7 - (i % 3) * 5), (0, -9.5 - (i % 3) * 5), (-.8, -7 - (i % 3) * 5)], '#ff8a3a', (sin(a) * 5.4, 33, cos(a) * 5.4), (-.72, a, 0), .2, .16, 'lamp', '#ffd23a')
    for i in range(4): card(p, bkpuff(3.4 + i * .9, 6, .2, 1.3, 1, 26), ['#fdf7ea', '#e9ddd0', '#d8cbc0', '#c9bdb6'][i], (i * 1.5 - 1, 37.5 + i * 4.4, (i % 2) - .5), th=.2, border=.2)
    return p
# ------------------------------------------------------------ space
def pworld(v, far): # planets hung on threads: discs slotted through each other, as from a craft book
    p = P2(); a, b, c, R = [('#f0945a', '#ffc28a', '#fff0b8', 5.2), ('#4aa8d8', '#8fd6f0', '#ffffff', 4.2), ('#a878e0', '#d0b0f8', '#ffd873', 3.4)][v]
    for i in range(3 if far else 4): card(p, bkdisc(R, 30), a if i % 2 else b, (0, 0, 0), (0, i * pi / (3 if far else 4), 0), .14, .22, c2=c)
    for y, w in ((R * .45, .3), (-.1 * R, .42), (-.55 * R, .24)): r0 = math.sqrt(max(.1, R * R - y * y)); p.a(cyl(r0 * 1.0, r0 * 1.0, w, (0, y, 0), seg=16 if far else 28), c if w > .3 else b, 'card')
    if v != 1: r = [cos(.35), sin(.35)]; card(p, bkdisc(R * 1.75, 36), '#ffe08a', (0, 0, 0), (H - .35, 0, .2), .12, .24, 'foil', '#ffd23a')
    p.a(tube([(0, R, 0), (0, 95, 0)], .04, 4, 1), EDGE, 'card'); return p
def procket(v, far): # the rocket on its tower
    p = P2(); n = 12; can(p, '#ffffff', 3.2, 3.4, 5, n, (0, 4, 0), '#e9eef6'); can(p, '#e4553c', 3.4, 3.1, 5, n, (0, 9, 0), '#ff7a5e'); can(p, '#ffffff', 3.1, 2.7, 5, n, (0, 14, 0), '#e9eef6'); can(p, '#e4553c', 2.7, .05, 6, n, (0, 19, 0), '#ff7a5e'); bkgem(p, .9, (0, 25.6, 0), '#ffd23a', 'foil'); can(p, '#5b6a86', 2.2, 1.6, 2, n, (0, 2.1, 0), '#7384a4')
    for i in range(3): a = i / 3 * 2 * pi; card(p, [(0, 0), (4.6, -4), (4.8, -1), (3, 3.6), (0, 6)], '#2f8fd0', (sin(a) * 2.8, 5, cos(a) * 2.8), (0, a - H, 0), .24, .2, c2='#8cc8ea')
    for a in (0, 2.1, 4.2): card(p, bkdisc(1.15, 18), '#ffd873', (sin(a) * 3.12, 16, cos(a) * 3.12), (0, a, 0), .16, .24, 'lamp')
    for x in (-8, -6):
        for z in (-1, 1): card(p, rect(.36, 26, 0, -2), '#f3b229', (x, 0, z), th=.36, border=0)
    for i in range(6): y = i * 4; [card(p, [(-8, y), (-7.7, y - .1), (-6, y + 3.8), (-6.3, y + 3.9)], '#ffd873', (0, 0, z), th=.12, border=0) for z in (-1, 1)]; i % 2 and p.a(box(4, .3, 1.6, (-4.6, y + 1, 0), b=0), '#f3b229', 'card')
    return p
def pufo(v, far): p = P2(); n = 14; can(p, '#8c78e0', .6, 3.2, .8, n, (0, 0, 0), '#a898f0'); can(p, '#a898f0', 3.2, 1.5, .7, n, (0, .8, 0), '#c8bcff'); p.a(ball((1.5, 1.4, 1.5), (0, 1.5, 0), seg=14), '#bfeaff', 'lamp').a(ball((.6, .75, .6), (0, 1.9, .2), seg=10), '#7fdc8a', 'card'); [p.a(ball(.24, (sin(i / 8 * 2 * pi) * 2.9, .95, cos(i / 8 * 2 * pi) * 2.9), seg=7), '#ffe08a', 'lamp') for i in range(8)]; p.a(tube([(0, 2.8, 0), (0, 95, 0)], .035, 4, 1), EDGE, 'card'); return p
# ------------------------------------------------------------ the circus
def ptent(v, far):
    p = P2(); s = (1, .52)[v]; a, b = [('#e8432e', '#fff6e4'), ('#2f8fd0', '#ffe08a')][v]; n = 16; can(p, a, 9 * s, 9 * s, 5 * s, n, (0, -.3, 0), b); can(p, a, 10.2 * s, 2.2 * s, 6 * s, n, (0, 4.6 * s, 0), b); can(p, a, 2.2 * s, .05, 4 * s, n, (0, 10.6 * s, 0), b); pennant(p, 0, 14.4 * s, 0, '#ffd23a', 1.6 * s)
    for i in range(n): t = (i + .5) / n * 2 * pi; card(p, [(-1.9 * s, 0), (1.9 * s, 0), (1.2 * s, -1.0 * s), (0, -1.5 * s), (-1.2 * s, -1.0 * s)], '#ffd23a' if i % 2 else b, (sin(t) * 10.1 * s, 4.7 * s, cos(t) * 10.1 * s), (-.12, t, 0), .08, .1)
    card(p, [(-2.2 * s, 0), (2.2 * s, 0), (0, 4.6 * s)], INKC, (0, -.2, 9.0 * s), th=.1, border=.14); [card(p, [(e * 2.3 * s, 0), (e * 3.4 * s, 0), (e * .2 * s, 4.8 * s)][::e], '#ffd873', (0, -.2, 9.15 * s), (0, e * .15, 0), .08, .08) for e in (-1, 1)]
    for i in range(6 if far else 12): t = i / (6 if far else 12) * 2 * pi; p.a(ball(.26 * s + .08, (sin(t) * 6.4 * s, 8 * s, cos(t) * 6.4 * s), seg=7), '#ffe28a', 'lamp')
    return p
def pballs(v, far): p = P2(); R = 1.5; n = 12; [p.a(ball(R, (0, R - .1, 0), seg=14 if far else 22), '#2f8fd0', 'card')]; p.a(torus(R * .9, .16, (0, R - .1, 0), (H, 0, 0), seg=26, m=6, sc=(1.1, 1.1, 1)), '#ffd23a', 'card'); [card(p, bkstar(.62), ['#ffffff', '#ff7ab0'][i % 2], (sin(i * 1.257) * 1.46, R - .1 + .62 * (1 if i % 2 else -1), cos(i * 1.257) * 1.46), (-.4 if i % 2 else .4, i * 1.257, 0), .06, 0) for i in range(5)]; can(p, '#e8432e', 1.5, 1.2, .8, n, (0, -.2, 0), '#fff6e4'); return p
def pferris(v, far): # 0 the legs, 1 the wheel, axle along z at its middle
    p = P2()
    if v == 0: [card(p, [(e * 9, -2), (e * 7.6, -2), (e * -.4, 17), (e * .9, 17)], '#e8432e', (0, 0, z), th=.5, border=.2, c2='#ff7a5e') for e in (-1, 1) for z in (-2.2, 2.2)]; p.a(cyl(.8, .8, 5.4, (0, 16, 0), (H, 0, 0), seg=14), '#ffd23a', 'foil'); return p
    for z in (-1.3, 1.3): p.a(torus(12, .34, (0, 0, z), seg=24 if far else 40, m=6), '#fff6e4', 'card').a(torus(6, .2, (0, 0, z), seg=20 if far else 32, m=5), '#ffd23a', 'card'); [card(p, rect(.3, 24, 0, -12), '#8a62d0' if i % 2 else '#f08ab0', (0, 0, z), (0, 0, i / 6 * pi), .2, 0) for i in range(6)]
    for i in range(12): a = i / 12 * 2 * pi; x, y = sin(a) * 12, cos(a) * 12; c = ['#e8432e', '#f3b229', '#2f8fd0', '#3fae7a'][i % 4]; p.a(box(2.3, 1.5, 2.2, (x, y, 0), b=.15), c, 'card').a(ball(.3, (x * 1.0, y, 1.75), seg=7), '#ffe28a', 'lamp')
    return p
# ------------------------------------------------------------ the reef
def pcoral(v, far):
    p = P2(); r = RS(40 + v)
    if v == 0: # fans
        for i, (c, d) in enumerate((('#ff7a8f', '#ffb0ba'), ('#ff9a5a', '#ffc79a'), ('#e05aa8', '#f8a0d0'))): card(p, [(-.4, -.4), (.4, -.4), (.5, 1)] + [(x * .9, y + 3.2) for x, y in bkpuff(2.4, 9, .24, 1.1, 1, 30)[24:] + bkpuff(2.4, 9, .24, 1.1, 1, 30)[:21]] + [(-.5, 1)], c, (i * 1.1 - 1.1, 0, i * .5 - .5), (0, i * .7 - .7, 0), .12, .14, c2=d)
    elif v == 1: # branches
        for i in range(5 if far else 9): a = i * 2.4; l = 2.4 + r.rand() * 2.6; d = .5 + r.rand() * .6; pts = [(0, -.3, 0), (sin(a) * d, l * .5, cos(a) * d), (sin(a) * d * 2.2, l, cos(a) * d * 2.2)]; p.a(tube(pts, [.3, .2, .26], 6, 5), '#7a68e0' if i % 2 else '#a090f8', 'card').a(ball(.34, pts[2], seg=8), '#ffe08a', 'lamp')
    else: # tubes
        for i in range(6): a = i * 1.05; h = 1.8 + (i * .77) % 2.2; can(p, ['#2fb8b0', '#58d8c8'][i % 2], .42, .72, h, 8, (sin(a) * .9, -.3, cos(a) * .9), '#8af0e0')
    return p
def pfish(v, far):
    p = P2(); a, b, c = [('#ff9a3a', '#ffd06a', '#ffffff'), ('#3f8fe0', '#8ac4ff', '#ffe08a')][v]; cut2(p, oval(1.8, 1.1, 24), a, b, (0, 0, 0), H, .14, .12); 
    for e in (-1, 1): card(p, [(-.2, -.9), (.2, -.85), (.25, .85), (-.15, .9)], c, (e * .12, 0, .5), (0, H, 0), .05, 0); card(p, bkdisc(.24, 12), '#ffffff', (e * .13, .28, 1.1), (0, H, 0), .05, 0); card(p, bkdisc(.12, 10), INKC, (e * .17, .28, 1.14), (0, H, 0), .05, 0); sheet(p, [(e * .1, -.1, .3), (e * 1.2, -.5, -.3), (e * .1, -.5, -.3)][::e], b)
    cut2(p, [(1.5, 0), (3, 1.1), (2.6, 0), (3, -1.1)], b, a, (0, 0, 0), H, .1, .1); p.a(tube([(0, 1.1, 0), (0, 95, 0)], .03, 4, 1), EDGE, 'card') if v == 1 else None; return p
def pocto(v, far): # the octopus, bigger than a house. Its arms come up all round
    p = P2(); A, B = '#e8587a', '#ff94a8'; n = 14; p.a(lathe([(8, 0), (8.8, 3), (7.6, 6), (8.6, 10), (8, 14.5), (5, 18.4), (0, 20)], seg=n if far else 24, sharp=25), A, 'card')
    for e in (-1, 1): p.a(ball((2.1, 2.5, 1.2), (e * 3.4, 8.4, 7.4), seg=16), '#ffffff', 'card').a(ball((1.0, 1.3, .6), (e * 3.1, 8.2, 8.5), seg=12), INKC, 'card').a(ball(.4, (e * 2.8, 8.8, 9.0), seg=8), '#ffffff', 'card')
    p.a(tube([(-2.4, 4.6, 8.1), (0, 3.5, 8.7), (2.4, 4.6, 8.1)], .26, 6, 8), INKC, 'card'); [card(p, bkdisc(.9, 14), B, (sin(a) * r, y, cos(a) * r), (-.3, a, 0), .1, 0) for a, y, r in ((1.6, 11, 8.6), (2.6, 13, 8.2), (-1.7, 12, 8.5), (-2.7, 9, 8.3), (3.1, 7, 7.9), (.0, 15.5, 7.4))]
    for i in range(8):
        a = i / 8 * 2 * pi + .2; k = 1 if i % 2 else -1; q = lambda d, h, s=0: (sin(a) * d + cos(a) * s * k, h, cos(a) * d - sin(a) * s * k); pts = [q(6, 1.5), q(12, -.6), q(17, 2.5, 1), q(20, 8, 2), q(18.4, 11.6, 3.6), q(16.6, 10.4, 4.4)]; p.a(tube(pts, [2.2, 1.9, 1.6, 1.1, .8, .5], 8 if far else 11, 10 if far else 22), A, 'card')
        for t in range(4 if far else 9): u = .3 + t * .075; c = spline(pts, 40); m = c[int(u * 40)]; p.a(ball(.42 - t * .02, tuple(np.array(m) + np.array([sin(a), .1, cos(a)]) * -(1.55 - t * .12)), seg=6), B, 'card')
    return p
def pjelly(v, far): # a lit jellyfish on a thread
    p = P2(); n = 12; p.a(lathe([(0, 1.9), (1.0, 1.7), (1.7, 1.0), (1.9, .1), (1.5, -.05)], seg=n if far else 18, sharp=25), '#ffb0e0', 'lamp'); [card(p, [(-.12, 0), (.12, 0), (.16, -1.2), (.0, -2.6 - (i % 3) * .7), (-.1, -1.2)], '#c8a0ff' if i % 2 else '#8ae0ff', (sin(i * .785) * 1.35, .1, cos(i * .785) * 1.35), (0, i * .785, 0), .04, 0, 'lamp', warp=lambda x, y, z: (x + .16 * sin(y * 3), y, z)) for i in range(8)]; p.a(tube([(0, 1.9, 0), (0, 95, 0)], .03, 4, 1), EDGE, 'card'); return p
# ------------------------------------------------------------ snow
def pflake(v, far): # cut from folded paper, hung in the air
    p = P2(); R = (2.6, 1.8)[v]
    for i in range(6): a = i * pi / 3; card(p, rect(.3, R, 0, 0), '#ffffff', (0, 0, 0), (0, 0, a), .08, 0); [card(p, [(-.1, 0), (.1, 0), (.72 * k + .1, .7 * k), (.72 * k - .14, .7 * k)], '#e4f4ff', (-sin(a) * d, cos(a) * d, 0), (0, 0, a + (0 if e > 0 else 0)), .08, 0) for d, k in ((R * .4, 1), (R * .66, .8)) for e in (1,)]; [card(p, [(.1, 0), (-.1, 0), (-.72 * k - .1, .7 * k), (-.72 * k + .14, .7 * k)][::-1], '#e4f4ff', (-sin(a) * d, cos(a) * d, 0), (0, 0, a), .08, 0) for d, k in ((R * .4, 1), (R * .66, .8))]
    card(p, bkdisc(.5, 6), '#bfe6fa', th=.14, border=.08); p.a(tube([(0, R, 0), (0, 95, 0)], .025, 4, 1), EDGE, 'card'); return p
def pigloo(v, far):
    p = P2(); n = 12
    for i in range(5): a, b = i / 5 * H, (i + 1) / 5 * H; can(p, '#f2fbff' if i % 2 else '#dcf0fb', cos(a) * 3.4, max(.02, cos(b) * 3.4), (sin(b) - sin(a)) * 3.2, n, (0, sin(a) * 3.2 - .2, 0), '#cfe8f7' if i % 2 else '#ffffff')
    p.a(cyl(1.25, 1.25, 2, (0, .55, 3.2), (H, 0, 0), seg=14), '#e6f5fd', 'card'); card(p, oval(.95, .95, 18, 0, .55), '#ffd873', (0, 0, 4.24), th=.06, border=.1, surf='lamp'); pennant(p, 0, 2.9, 0, '#e4553c', .8); return p
def psman(v, far): p = P2(); [card(p, bkdisc(R, 20), '#ffffff' if i % 2 else '#eef7fd', (0, y, .1 * i), th=.16, border=.1, edge='#cfe4f2') for i, (R, y) in enumerate(((1.3, 1.1), (1.0, 2.8), (.72, 4.1)))]; card(p, [(-1.0, 4.6), (1.0, 4.6), (.62, 4.8), (.55, 5.7), (-.55, 5.7), (-.62, 4.8)], INKC, (0, 0, .3), th=.14, border=.06); card(p, [(0, .14), (1.0, 0), (0, -.14)], '#ff8a3a', (0, 4.05, .42), (0, -.5, 0), .1, 0); [p.a(ball(.09, (e * .24, 4.35, .36), seg=6), INKC, 'card') for e in (-1, 1)]; [p.a(ball(.1, (0, y, .3), seg=6), '#e4553c', 'card') for y in (2.3, 2.8, 3.3)]; card(p, [(-.8, 3.3), (.8, 3.3), (.85, 3.65), (-.85, 3.65)], '#e4553c', (0, 0, .34), th=.1, border=.05); card(p, [(.3, 3.4), (.7, 3.4), (.9, 2.2), (.5, 2.1)], '#ff7a5e', (0, 0, .42), th=.08, border=.05); [p.a(tube([(e * .9, 3, .1), (e * 1.9, 3.7, .1), (e * 2.3, 4.2, .1)], [.07, .05, .03], 5, 4), KRAFT, 'card') for e in (-1, 1)]; return p
def pfir(v, far): # white card, folded like a fan
    p = P2(); hh = (7.4, 5)[v]; card(p, rect(.5, 1.6, 0, -.4), KRAFT, th=.4, border=0); k = 4 if far else 6
    for i in range(k): a = i / k * pi; card(p, bkmirror([(0, hh), (.6, hh * .8), (.4, hh * .78), (1.25, hh * .52), (.85, hh * .5), (2.0, hh * .16), (.3, hh * .14)]), '#ffffff' if i % 2 else '#cfe8f7', (0, 0, 0), (0, a, 0), .08, .08, c2='#e8f6ff', edge='#bcd9ea')
    bkgem(p, .42, (0, hh + .3, 0), '#ffe28a', 'lamp'); return p
# ------------------------------------------------------------ the garden
def pbloom(v, far):
    p = P2(); a, b, c, n, hh = [('#ff7ab0', '#ffb3d2', '#ffd23a', 8, 9), ('#ffc23a', '#ffe08a', '#8a5a34', 13, 11.5), ('#8a78e8', '#bcb0ff', '#fff3c4', 6, 7.4)][v]; p.a(tube([(0, -.3, 0), (.5, hh * .5, .2), (0, hh, 0)], [.26, .2, .22], 6, 8), '#4fa85a', 'card')
    for i, y in enumerate((.25, .5)): e = 1 if i % 2 else -1; card(p, [(0, 0), (1.2, .7), (3.2, .5), (1.6, -.35)], '#6cc873', (0, hh * y, .1), (.2, 0 if e > 0 else pi, .3), .08, .08, c2='#a5e08c', warp=lambda x, y2, z: (x, y2 - .06 * x * x, z))
    for i in range(n): t = i / n * 2 * pi; card(p, [(-.35, .5), (-.9, 1.9), (-.5, 3.0), (0, 3.2), (.5, 3.0), (.9, 1.9), (.35, .5)], a if i % 2 else b, (0, hh + .3, .25 + .05 * (i % 2)), (-.28, 0, t), .08, .1, c2=b if i % 2 else a)
    p.a(ball((1.15, 1.15, .5), (0, hh + .3, .45), seg=16), c, 'lamp' if v == 2 else 'card'); far or [p.a(ball(.09, (sin(i * 2.4) * .28 * math.sqrt(i), hh + .3 + cos(i * 2.4) * .28 * math.sqrt(i), .93 - .02 * i), seg=5), '#5b3a2a' if v == 1 else '#ff9a3a', 'card') for i in range(12)]
    return p
def pbug(v, far): # a ladybird the size of a wheelbarrow
    p = P2(); p.a(ball((1.2, .9, 1.5), (0, .5, 0), seg=16), '#e8432e', 'card'); p.a(ball((.7, .6, .6), (0, .5, 1.5), seg=12), INKC, 'card'); card(p, rect(.08, 2.8, 0, -1.4), INKC, (0, 1.36, 0), (H, 0, 0), .16, 0, warp=lambda x, y, z: (x, y, z + .3 * y * y)); [p.a(ball((.3, .12, .32), (e * x, y, z), (0, 0, -e * .7), seg=9), INKC, 'card') for e in (-1, 1) for x, y, z in ((.55, 1.22, .55), (.95, .95, -.2), (.5, 1.2, -.8))]; [p.a(ball(.17, (e * .34, .75, 1.95), seg=8), '#ffffff', 'card').a(ball(.08, (e * .36, .77, 2.1), seg=6), INKC, 'card').a(tube([(e * .25, 1.0, 1.7), (e * .5, 1.6, 1.9), (e * .75, 1.7, 2.2)], [.05, .04, .06], 5, 5), INKC, 'card') for e in (-1, 1)]; [p.a(tube([(e * .9, .3, z), (e * 1.5, .35, z * 1.2), (e * 1.7, -.2, z * 1.3)], .07, 5, 4), INKC, 'card') for e in (-1, 1) for z in (-.8, 0, .8)]; return p
def pmush(v, far): p = P2(); c, d = [('#e4553c', '#ff8468'), ('#f3b229', '#ffd873')][v]; n = 12; can(p, '#fff3dc', .75, .55, 2.6, 9, (0, -.3, 0), '#f1e0c4'); can(p, c, 2.3, 1.5, .8, n, (0, 2.1, 0), d); can(p, c, 1.5, .1, .8, n, (0, 2.9, 0), d); [card(p, bkdisc(.34 - .06 * (i % 2), 10), '#ffffff', (sin(i * 1.26) * 1.72, 2.72, cos(i * 1.26) * 1.72), (-.8, i * 1.26, 0), .08, 0) for i in range(5)]; card(p, [(-.32, 0), (.32, 0), (.32, .8), (0, 1.15), (-.32, .8)], '#ffd873', (0, 0, .72), (-.05, 0, 0), .06, .07, 'lamp'); return p
def pblade(v, far): p = P2(); [card(p, [(-.34, -.3), (.34, -.3), (.24, h * .6), (0, h)], ['#5fc06a', '#86d878', '#4aa860'][i % 3], (x, 0, z), (0, a, 0), .05, .06, warp=lambda x2, y, z2, b=b: (x2 + b * y * y * .05, y, z2 + .03 * y * y)) for i, (x, z, a, h, b) in enumerate(((0, 0, 0, 5.2, .5), (.8, .2, .8, 4, -.6), (-.7, .1, -.6, 4.4, .7), (.3, -.5, 2, 3.2, .4), (-.4, .6, 1.4, 3, -.5)))]; return p
def pwcan(v, far): # the watering can, somebody's whole garden shed tall
    p = P2(); n = 16; can(p, '#2f9f8f', 6.2, 6.2, 11, n, (0, -.4, 0), '#4cbfae'); can(p, '#ffd23a', 6.5, 6.5, 1.2, n, (0, 9.6, 0), '#ffe08a'); p.a(tube([(5.4, 2.4, 0), (10, 5, 0), (13.5, 12, 0)], [1.5, 1.1, .8], 10, 10), '#2f9f8f', 'card'); p.a(cyl(2.4, 1.0, 1.6, (14.1, 13.2, 0), (0, 0, -.45), seg=14), '#ffd23a', 'card'); p.a(tube([(-5.8, 9, 0), (-10.5, 9.5, 0), (-10, 3, 0), (-5.8, 1.6, 0)], .6, 9, 14), '#ffd23a', 'card'); p.a(tube([(-3, 10.8, 0), (-1, 15, 0), (4, 15, 0), (5, 10.8, 0)], .5, 9, 12), '#ffd23a', 'card'); [card(p, bkstar(1.5, .5, 5), '#fff3dc', (sin(a) * 6.25, 5, cos(a) * 6.25), (0, a, 0), .1, .12) for a in (0, pi, 1.2, -1.2)]; return p
# ------------------------------------------------------------ each page's own start, and hills any colour
def ppgate(v, far):
    p = P2(); W = 16; t, a, a2, b, b2, c = [('CROOKED CASTLE', '#8a62d0', '#a888ea', '#e9dcc6', '#fff6e4', '#ffd23a'), ('DINOSAUR DIPS', '#3fae7a', '#74cfa0', '#f0945a', '#ffc28a', '#ffd873'), ('ROCKET SCRIBBLE', '#2e2a78', '#5a50b8', '#4cc9ff', '#a8e6ff', '#ffd23a'), ('BIG TOP TWISTER', '#e8432e', '#ff7a5e', '#fff6e4', '#ffffff', '#2f8fd0'), ('OCTOPUS REEF', '#1f9f9a', '#58d0c4', '#ff7a8f', '#ffb0ba', '#ffd23a'), ('SNOWFLAKE SWITCHBACK', '#2f8fd0', '#74b8ea', '#ffffff', '#e6f3fb', '#e4553c'), ('LADYBIRD GARDEN', '#4fa85a', '#84cf74', '#ff7ab0', '#ffb3d2', '#ffd23a'), ('THE HUNGRY WHALE', '#2f6fb8', '#6aa8ea', '#dff0fb', '#ffffff', '#ff8a9a'), ('BATHTUB RAPIDS', '#2fb8c8', '#8fe4ec', '#ffffff', '#e8f8ff', '#ffcf2e'), ('KITE FESTIVAL', '#e4452f', '#ff8468', '#fff3dc', '#ffffff', '#ffc93a'), ('BEANSTALK CLIMB', '#4fae5a', '#8ad878', '#c9935f', '#e8bd88', '#ffd23a'), ('SHADOW THEATRE', '#1c1830', '#4a4268', '#b8243a', '#e4506a', '#ffc95a'), ('BIRTHDAY TABLE', '#ff8ac4', '#ffc0dc', '#ffffff', '#fff3dc', '#5fc0f0'), ('CUCKOO CLOCKWORK', '#8a5a3a', '#b8814f', '#ffc93a', '#ffe59a', '#e4452f'), ('TREASURE MAP', '#a8683a', '#d08c54', '#fff3dc', '#ffffff', '#e4452f'), ('MOUNT GRUMBLE', '#3a2642', '#5a3a60', '#e8501e', '#ff8a3a', '#ffd84a')][v]
    for e in (-1, 1): card(p, rect(2.6, 10, e * (W + .8), -1), b, th=.5, border=.22, c2=b2); [card(p, bkstar(.75) if i % 2 else bkdisc(.6, 14), c, (e * (W + .8), 1.6 + i * 1.9, 0), th=.7, border=.1) for i in range(4)]; can(p, a, 1.6, .05, 2.8, 10, (e * (W + .8), 9, 0), a2); bkgem(p, .75, (e * (W + .8), 12.2, 0), c, 'foil')
    card(p, [(-W - 2.4, 8.2), (-8, 7.5), (8, 7.5), (W + 2.4, 8.2), (W + 2.4, 11.0), (8, 12.1), (-8, 12.1), (-W - 2.4, 11.0)], a, th=.5, border=.26, c2=a2); card(p, bkpuff(1.7, 8), c, (0, 13, 0), th=.4, border=.16); card(p, bkstar(1.0), b, (0, 13, 0), th=.56, border=.08)
    for s in (1, -1): p.a(text(t, 1.9 if len(t) < 17 else 1.55, .08, (0, 9.75, .34 * s), (0, 0 if s > 0 else pi, 0)), EDGE, 'card')
    for i in range(7 if far else 15): x = -W + 1 + i * (2 * W - 2) / (6 if far else 14); y = 7.8; card(p, [(x - .8, y), (x + .8, y), (x, y - 1.35)], [a2, c, b, EDGE][i % 4], th=.05, border=.06)
    return p
def ppeak(v, far):
    p = P2(); r = RS(700 + v); n = 60
    for k in range(3):
        a = r.rand(4) * 6.28; f = lambda x: (.62 - .17 * k) * (.55 + .3 * sin(x * (2.1 + k) + a[0]) + .17 * sin(x * (4.3 + k) + a[1]) + .07 * sin(x * 9 + a[2])) * (1 - .55 * abs(x) ** 3); g = ('#ffffff', '#e4e4e4', '#cacaca')[k]; card(p, [(-1.1, -.3), (1.1, -.3)] + [(1.1 - 2.2 * i / n, max(-.28, f(1.1 - 2.2 * i / n))) for i in range(n + 1)], g, (0, 0, .07 * k), th=.012, border=.012, surf='dye', c2=g)
    return p
J.update({'pp.' + k: q for k, q in dict(tower=(ptower, 2), knight=(pknight, 1), dragon=(pdragon, 1), dino=(pdino, 3), egg=(pegg, 1), volcano=(pvolcano, 1), world=(pworld, 3), rocket=(procket, 1), ufo=(pufo, 1), tent=(ptent, 2), balls=(pballs, 1), ferris=(pferris, 2), coral=(pcoral, 3), fish=(pfish, 2), octo=(pocto, 1), jelly=(pjelly, 1), flake=(pflake, 2), igloo=(pigloo, 1), sman=(psman, 1), fir=(pfir, 2), bloom=(pbloom, 3), bug=(pbug, 1), mush=(pmush, 2), blade=(pblade, 1), wcan=(pwcan, 1), start=(ppgate, 16), peak=(ppeak, 4)).items()})
