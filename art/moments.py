"""The big moments: what crashes on to the road on the last lap, and the ramp it leaves. Ramps start at z = 0 and rise along +z exactly as src/sim/moments.js says
(length, height), 5.5 either side of the middle; the game stretches them to the width of the road. Behind each lies the mess you land in if you are too slow."""
MW = 5.5
def prof(z, L, h): u = min(1, max(0, z / L)); return h * u * u * (1.5 - .5 * u)
def slope(L, h, rough=.2, seed=1, far=False, edge=.9, under=-.5, W=MW, n=(40, 44)):
    nx, nz = (12, 12) if far else n; V, F = [], []; s = seed * 3.7
    for j in range(nz + 3):
        z = min(j / nz, 1) * L + max(0, j - nz) * .22
        for i in range(nx + 1):
            t = i / nx * 2 - 1; x = t * W; e = min(1, max(0, (W - abs(x)) / edge)); q = vn(x + s, z, s, .9) + .5 * vn(x, z + s, s, 2.3); y = prof(z, L, h) * e ** .6 * (1, .55, 0)[max(0, j - nz)] + (under if j == nz + 2 else 0) - (1 - e) * .12 * (j > 0); V.append((x + rough * .8 * q * (abs(t) > .8), y + rough * q * (.10 if e > .95 else .8 * e) * min(1, j / 5), z + rough * q * (j < 2)))
    for j in range(nz + 2):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + nx + 1, a + nx + 2, a + 1))
    return G(V, F, 50)
def on(L, h, g, pos, r=(0, 0, 0), sc=1): return g.at(pos, r, sc).warp(lambda x, y, z: (x, y + prof(z, L, h), z)) # lay something along the ramp
def mdrift(v, far): # snow: a tongue of the avalanche, hard enough to drive up
    L, h = 11, 2.5; p = P2(); r = RS(3); p.a(slope(L, h, .55, 3, far, 1.4), '#dfeaf6', 'snow', '#ffffff')
    for i in range(7 if far else 18): z = L + .4 + r.rand() * 12; x = (r.rand() * 2 - 1) * MW * .95; k = (.7 + r.rand() * 1.0) * (1.25 - (z - L) / 18); p.a(rock(k, (1.1, .8, 1), i + 5, 60 if far else 260, .3).at((x, k * .35, z), (0, r.rand() * 6, 0)), '#dfeaf6', 'snow', '#ffffff')
    for i in range(3 if far else 7): x = (r.rand() * 2 - 1) * 5; z = L + 1 + r.rand() * 9; a = r.rand() * 6; t = np.array([sin(a), .5 + r.rand() * .5, cos(a)]); p.a(tube([(x, -.3, z), tuple(np.array([x, .3, z]) + t * 1.4), tuple(np.array([x, .3, z]) + t * 3)], [.22, .16, .05], 7, 4), '#5a3d26', 'bark', '#8a6440'); [p.leaf(np.array([x, .3, z]) + t * (1 + 2 * r.rand()), (r.rand() - .5, .4, r.rand() - .5), (0, 1, .2), .9, .3, vary('#1d6b4c', r), .9, simple=True) for _ in range(6 if far else 40)]
    for e in (-1, 1): p.a(on(L, h, box(.18, .05, 1.0), (e * 1.4, .06, 5)), '#2f7de0', 'cloth') if 0 else None
    if not far: p.a([on(L, h, plate([(-.8, 0), (0, .8), (.8, 0), (.8, -.45), (0, .35), (-.8, -.45)], .05, (0, 0, 0), (H, 0, 0)), (0, .1, z)) for z in (4.4, 6.6, 8.8)], '#2f8fe0', 'cloth') # arrows somebody sprayed on: this way up
    return p
def chevs(p, L, h, col, surf='paint', dy=.08): p.a([on(L, h, plate([(-1.1, -.5), (0, .6), (1.1, -.5), (1.1, .1), (0, 1.2), (-1.1, .1)], .06, (0, 0, 0), (H, 0, 0)), (0, dy, z)) for z in (L * .36, L * .58, L * .8)], col, surf); return p
def mboard(v, far): # beach: a surfboard as long as a bus, washed up on a bank of sand
    L, h = 10, 2.3; p = P2(); r = RS(8); p.a(slope(L, h - .16, .35, 8, far, 2.2), '#e6c88c', 'sand', '#f6e2b0'); pts = [(sin(a) * 3.1 * (1 - .22 * max(0, cos(a)) ** 3), cos(a) * 5.6) for a in np.arange(0, 6.28, .16 if not far else .5)]; g = modded(plate(pts, .34, (0, 0, 0), (H, 0, 0), b=.12, seg=2), ('TRIANGULATE', {}), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=1 if far else 2, render_levels=2)))
    p.a(on(L, h, g, (0, -.02, 5.1)), '#12a5c8', 'paint', '#3fd0ea').a(on(L, h, box(.42, .4, 10.6, b=.05, seg=2), (0, .0, 5.1)), '#fff6e4', 'paint') if 0 else p.a(on(L, h, g, (0, -.02, 5.1)), '#12a5c8', 'paint', '#3fd0ea')
    for x, c in ((-1.0, '#fff6e4'), (0, '#ff5a3a'), (1.0, '#fff6e4')): q = modded(box(.5, .06, 9.4 if x == 0 else 7.6, b=0), ('TRIANGULATE', {}), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=1 if far else 3, render_levels=3))); p.a(on(L, h, q, (x, .17, 5.0)), c, 'paint')
    for i in range(3): p.a(plate([(-.5, 0), (.6, 0), (.9, 1.5), (.3, 1.2)], .12, ((i - 1) * 1.5, h + .1, L - .6), (0, H, 0)), '#ff5a3a', 'paint')
    for i in range(4 if far else 11): x = (r.rand() * 2 - 1) * 5; z = L + 1 + r.rand() * 9; k = .5 + r.rand() * .7; p.a(rock(k, (1, .7, 1), i, 50 if far else 200).at((x, k * .3, z)), '#c9a06a', 'rock', '#e6c890')
    p.a(tube([(-3.5, .3, L + 3), (0, .55, L + 5), (3, .3, L + 6)], [.42, .4, .25], 9, 8), '#a08a6c', 'bark', '#c9b490'); far or p.a([star(.5, .16, ((r.rand() * 2 - 1) * 4.6, .12, L + 1 + r.rand() * 9), (-H, r.rand() * 6, 0)) for _ in range(5)], '#ff7a4a', 'cloth'); return p
def titan(p, far, at=(0, 0, 0), r=(0, 0, 0)): # a stone ape with folded arms, about twelve high, standing on y = 0 and looking along +z
    q = P2(); s, s2 = '#8f8a72', '#beb89c'; T = lambda n: 140 if far else n
    q.a(box(5.2, 1.3, 4.2, (0, .65, 0), b=.12, seg=2), s, 'block', s2).a(fuse([box(3.7, 3.4, 2.6, (0, 2.8, 0), b=.5, seg=3), ball((2.0, 2.0, 1.5), (0, 4.4, 0))], T(700), .2, 3), s, 'block', s2).a([tube([(e * 1.9, 5.6, .1), (e * 2.7, 4.2, .5), (e * 1.7, 3.1, 1.5), (e * .2, 3.3, 1.7)], [.95, .85, .7, .6], 9, 9) for e in (-1, 1)], s, 'block', s2)
    q.a(fuse([box(2.9, 2.7, 2.5, (0, 8.0, .1), b=.6, seg=3), box(2.2, 1.2, 1.3, (0, 7.3, 1.2), b=.35, seg=3), box(3.0, .6, .7, (0, 8.7, 1.25), b=.2, seg=2)], T(900), .16, 3), s, 'block', s2).a([box(1.6, 1.1, 1.0, (e * 1.6, 3.0 - 1.0, 1.2), b=.3, seg=2) for e in (-1, 1)], s, 'block', s2).a([ball((.32, .28, .2), (e * .65, 8.15, 1.4), seg=14) for e in (-1, 1)], '#ffb43a', 'glow').a(box(1.5, .16, .2, (0, 7.05, 1.86), b=.05), '#4a4636', 'block')
    q.a([box(3.4 - k * .7, .5, 2.9 - k * .6, (0, 9.5 + k * .5, 0), b=.1) for k in range(3)], '#a88f4c', 'block', '#d8bc6a'); far or q.a([box(.5, .5, .14, (x, 5.1, 1.5), b=.05) for x in (-.7, 0, .7)], '#c9a14a', 'brass'); return p.join(q, at, r)
def greens(p, r, n, f, far): [p.leaf(*f(), .5 * (.7 + r.rand()), .3, vary('#4f9438', r, .25), .9, simple=True) for _ in range(n // (6 if far else 1))]; return p
def mtitan(v, far): # jungle. 0 the giant, still standing; 1 the same lying down as a ramp, its head behind
    r = RS(12); p = P2()
    if v == 0:
        titan(p, far); return greens(p, r, 420, lambda: ((lambda a, y: ((sin(a) * (2.3 - .1 * y), y, cos(a) * (1.7 - .04 * y)), (sin(a) * .7, -.7 + r.rand(), cos(a) * .7), (sin(a), .3, cos(a))))(r.rand() * 6.28, r.rand() * 9)), far)
    L, h = 12, 2.6; p.a(slope(L, h - .1, .3, 12, far, 1.3), '#7d7a60', 'soil', '#8f8a72')
    for j in range(6):
        for i in range(4): x = (i - 1.5) * 2.55 + r.rand() * .2; z = 1.0 + j * 1.95; p.a(on(L, h, modded(box(2.4, .3, 1.8, b=.0), ('TRIANGULATE', {}), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=1, render_levels=1))), (x, .03 + .05 * r.rand(), z), (0, (r.rand() - .5) * .09, 0)), ('#8f8a72', '#a39d82', '#99937a')[(i + j) % 3], 'block', '#beb89c')
    chevs(p, L, h, '#ffb43a', 'glow', .24); q = P2(); titan(q, far); q.l = [t for t in q.l]; k = P2(); s, s2 = '#8f8a72', '#beb89c'
    k.a(fuse([box(2.9, 2.7, 2.5, (0, 0, 0), b=.6, seg=3), box(2.2, 1.2, 1.3, (0, -.7, 1.1), b=.35, seg=3), box(3.0, .6, .7, (0, .7, 1.15), b=.2, seg=2)], 140 if far else 900, .16, 3), s, 'block', s2).a([ball((.32, .28, .2), (e * .65, .15, 1.3), seg=14) for e in (-1, 1)], '#ffb43a', 'glow').a([box(3.4 - j * .7, .5, 2.9 - j * .6, (0, 1.5 + j * .5, -.1), b=.1) for j in range(3)], '#a88f4c', 'block', '#d8bc6a'); p.join(k, (.6, 1.3, L + 4), (-.5, .5, .5))
    for i in range(5 if far else 14): x = (r.rand() * 2 - 1) * 5.2; z = L + .8 + r.rand() * 9; k2 = .5 + r.rand() * .9; p.a(box(k2 * 1.5, k2, k2 * 1.2, (x, k2 * .4, z), (r.rand() - .5, r.rand() * 6, r.rand() - .5), b=.08), s, 'block', s2)
    return greens(p, r, 260, lambda: ((lambda x, z: ((x, prof(z, L, h) + .1 if z < L else .4, z), (r.rand() - .5, .8, r.rand() - .5), (0, 1, .2)))((r.rand() * 2 - 1) * 5.3, r.rand() * (L + 9))), far)
def mgear(v, far): # robot. 0 the great gear, upright, turning about z, radius 5.6; 1 the same fallen flat, propped into a ramp
    def big(p, th=1.1):
        t = []; n = 18; R = 5.6
        for i in range(n * 4): a = i / (n * 4) * 2 * pi; q = R * (1 if i % 4 in (1, 2) else .86); t.append((sin(a) * q, cos(a) * q))
        p.a(plate(t, th, b=0 if far else .09), '#d0932e', 'metal', '#f0c060').a([torus(4.0, .22, (0, 0, e * th * .5), seg=24 if far else 56, m=7) for e in (-1, 1)], '#8a94a3', 'metal').a(cyl(1.25, 1.25, th * 1.5, (0, 0, 0), (H, 0, 0), seg=20, b=.1), '#39404d', 'metal').a([cyl(.62, .62, th * 1.03, (sin(a) * 2.6, cos(a) * 2.6, 0), (H, 0, 0), seg=18) for a in np.arange(.2, 6.2, 2 * pi / 6)], '#23262f', 'metal'); far or p.a([ball(.2, (sin(a) * 4.0, cos(a) * 4.0, e * th * .62), seg=9) for a in np.arange(0, 6.2, 2 * pi / 14) for e in (-1, 1)], '#e8edf3', 'chrome'); return p
    if v == 0: return big(P2())
    L, h = 11, 2.5; p = P2(); r = RS(21); q = big(P2(), .7); g = [(modded(a, ('TRIANGULATE', {}), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=1, render_levels=1))) if i == 0 else a, *b) for i, (a, *b) in enumerate(q.l)]
    p.a(slope(L, h - .5, .1, 21, far, 1.6), '#2b3340', 'metal', '#39404d'); p.l += [(a.at((0, 0, 0), (H, 0, 0), 1).warp(lambda x, y, z: (x * .97, y + prof(z + 5.6, L, h) - .16, z + 5.6)), *b) for a, *b in g]; chevs(p, L, h, '#3fe0ff', 'glow', .38)
    for i in range(4 if far else 10): x = (r.rand() * 2 - 1) * 5; z = L + 1.4 + r.rand() * 7; a = r.rand() * 6; p.a(lathe([(.35, 0), (.8, 0), (.86, .1), (.86, .5), (.8, .6), (.35, .6)], (x, .05, z), (r.rand() * .5, a, 0), 6, 30), '#aab4c2', 'metal') if i % 2 else p.a(cyl(.3, .3, 1.8, (x, .35, z), (H, a, 0), 12), '#c9a14a', 'brass')
    p.a(tube([(cos(t * 2 * pi) * .9 - 2.5, .9 + sin(t * 2 * pi) * .9, L + 3 + t * .8) for t in np.arange(0, 4.6, .3 if far else .1)], .12, 6, 40 if far else 140, tip=False), '#c3ccd8', 'chrome'); return p
def mbasalt(v, far): # lava: slabs of new black rock with the heat still in the cracks, and a pool behind
    L, h = 11, 2.6; p = P2(); r = RS(31); p.a(slope(L, h - .14, .3, 31, far, 1.2), '#ff6a14', 'glow')
    for j in range(8):
        for i in range(6): x = (i - 2.5) * 1.82 + (j % 2) * .5 - .25 + r.rand() * .2; z = .75 + j * 1.38; n = 5 + int(r.rand() * 3); o = r.rand() * 6; pts = [(sin(o + a / n * 6.283) * (.86 + .22 * r.rand()), cos(o + a / n * 6.283) * (.70 + .16 * r.rand())) for a in range(n)]; abs(x) < 5.5 and p.a(on(L, h, plate(pts, .34, (0, 0, 0), (H, 0, 0), b=0 if far else .07, seg=1), (x, -.05 + .05 * r.rand(), z)), '#2c242a', 'rock', '#51444c')
    chevs(p, L, h, '#fff0b0', 'glow', .34)
    p.a(ball((5.0, .16, 5.3), (0, .02, L + 5.6), seg=16 if far else 40).warp(lambda x, y, z: (x * (1 + .12 * sin(z * 1.7)), y, z + .3 * sin(x * 1.9))), '#ff5a0c', 'glow', '#ffc23a')
    for i in range(6 if far else 20): a = r.rand() * 6.28; q = 3.0 * math.sqrt(r.rand()) + (2.3 if i % 3 else 0); x, z = sin(a) * q, L + 5.6 + cos(a) * q; k = .35 + .5 * r.rand(); p.a(rock(k, (1.2, .5, 1.1), i + 2, 40 if far else 160).at((x, .06, z)), '#2c242a', 'rock', '#51444c')
    for i in range(5): a = -1.2 + i * .6; p.a(cyl(.55, .5, 1.6 + r.rand() * 1.8, (sin(a) * 5.2, .8, L + 6.5 + cos(a) * 5.0), seg=6), '#3a3038', 'rock', '#5a4c54')
    return p
def mwafer(v, far): # candy: a wafer that fell off the cake, and a slick of syrup full of gumballs
    L, h = 10, 2.4; p = P2(); r = RS(41); C = ('#ff4f7f', '#ffd21f', '#5fd6a0', '#8a6cf0', '#3fa8f0', '#ffffff'); p.a(slope(L, h - .2, .08, 41, far, .7, n=(24, 30)), '#fff0dc', 'cloth', '#ffffff'); g = lambda w, d, l, x, z, y, c, c2: p.a(on(L, h, modded(box(w, d, l, b=0), ('TRIANGULATE', {}), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=1 if far else 3, render_levels=3))), (x, y, z)), c, 'cloth', c2)
    g(10.6, .3, 9.9, 0, 5.0, -.1, '#d99a4e', '#edbb78'); [g(.22, .16, 9.7, x, 5.0, .1, '#c07a34', '#e0a458') for x in np.arange(-4.8, 4.9, 1.6)]; [g(10.4, .16, .22, 0, z, .1, '#c07a34', '#e0a458') for z in np.arange(.6, 9.9, 1.5)]; chevs(p, L, h, '#ff4f7f', 'paint', .2)
    p.a(ball((5.3, .18, 6.4), (0, .02, L + 6.8), seg=16 if far else 40).warp(lambda x, y, z: (x * (1 + .1 * sin(z * 1.5)), y, z + .4 * sin(x * 1.6))), '#c2560e', 'wet', '#f0962a'); p.a([ball(.38 + .22 * r.rand(), ((r.rand() * 2 - 1) * 4.6, .28, L + 1.2 + r.rand() * 11.4), seg=9 if far else 20) for _ in range(0)], '#ffffff', 'wet')
    for i in range(9 if far else 30): p.a(ball(.34 + .26 * r.rand(), ((r.rand() * 2 - 1) * 4.6, .26, L + 1.2 + r.rand() * 11.2), seg=8 if far else 18), C[i % 6], 'wet')
    return p
def mcrater(v, far): # moon: the thrown-up rim of a fresh crater, and the thing that made it, still hot
    L, h = 12, 2.4; p = P2(); r = RS(51); p.a(slope(L, h, .4, 51, far, 1.6), '#8b909c', 'soil', '#b4b9c6'); chevs(p, L, h, '#3fe0ff', 'glow', .14)
    p.a(lathe([(5.4, 0), (5.2, .9), (4.6, 1.2), (3.6, .4), (0, -.1)], (0, -.05, L + 6.4), seg=16 if far else 44).warp(lambda x, y, z: (x + .3 * vn(x, z, 1, 1), y * (1 + .5 * vn(x, z, 5, .8)), z + .3 * vn(z, x, 2, 1))), '#7a7f8c', 'soil', '#a9aebb'); p.a(rock(1.7, (1, .9, 1), 9, 160 if far else 900, .5).at((.3, .9, L + 6.4), (.3, .5, 0)), '#3a3440', 'rock', '#6a5f70')
    for i in range(5 if far else 14): d = unit(r.randn(3) + np.array([0, .6, 0])); p.a(ball((.3, .12, .3), tuple(np.array([.3, .9, L + 6.4]) + d * 1.55), (d[2], 0, -d[0]), seg=9), '#ff7a2a', 'glow')
    for i in range(5 if far else 16): a = r.rand() * 6.28; q = 5 + r.rand() * 1.2; k = .3 + .5 * r.rand(); p.a(rock(k, (1, .8, 1), i + 3, 40 if far else 180).at((max(-5.4, min(5.4, sin(a) * q)), .5, L + 6.4 + cos(a) * q)), '#6f7480', 'rock', '#a3a8b5')
    return p
def moak(v, far): # witch. 0 the old oak, face along +z, standing on its root tips; 1 one arm, hinged at the shoulder and reaching up; 2 its roots across the road, as a ramp; 3 an eyelid
    r = RS(61); b, b2 = '#4a3a4c', '#7a6478'; p = P2()
    if v == 0:
        p.a(fuse([tube([(0, .9, 0), (.2, 3.4, .1), (-.1, 6.2, 0), (.1, 8.4, -.1)], [2.1, 1.5, 1.35, 1.1], 12, 10)] + [tube([(sin(a) * .9, 1.8, cos(a) * .9), (sin(a) * 2.2, .9, cos(a) * 2.2), (sin(a) * 3.3, -.1, cos(a) * 3.3)], [.7, .45, .12], 8, 6) for a in np.arange(.3, 6.3, 6.283 / 7)] + [ball((1.1, .35, .5), (0, 6.2, 1.05)), ball((.38, .55, .5), (0, 5.2, 1.5))], 400 if far else 3200, .15, 3), b, 'bark', b2)
        p.a([ball((.5, .55, .3), (e * .68, 5.6, 1.05), seg=18) for e in (-1, 1)], '#ffd24a', 'glow').a([ball((.16, .34, .12), (e * .66, 5.58, 1.32), seg=12) for e in (-1, 1)], '#2a1408', 'wet').a(fuse([ball((.95, .5, .4), (0, 4.0, 1.25)), ball((.5, .3, .3), (.5, 4.3, 1.2))], 80 if far else 400, .08, 3), '#ff9a2a', 'glow'); p.a([plate([(-.14, 0), (.14, 0), (0, -.42)], .2, (x, 4.42, 1.55), (0, 0, x * .2), b=.03) for x in (-.55, -.15, .25, .6)], b2, 'bark')
        for i in range(7): a = i * .9 + .2; q = np.array([sin(a), 0, cos(a)]); p.a(tube([(0, 8.0, 0), tuple(q * 1.8 + np.array([0, 9.6, 0])), tuple(q * 3.2 + np.array([0, 10.2 + (i % 3) * .6, 0]))], [.55, .32, .08], 7, 7), b, 'bark', b2); c = q * 3.0 + np.array([0, 10.3, 0]); [p.leaf(c + r.randn(3) * .9, unit(r.randn(3) + np.array([0, .3, 0])), unit(r.randn(3) * .5 + np.array([0, 1, 0])), .7, .45, vary(('#c2502e', '#e08a2a', '#7a3a7a')[int(r.rand() * 3)], r), .9, simple=True) for _ in range(14 if far else 110)]
        return p.a([lathe([(0, 0), (.5, .02), (.42, .16), (0, .26)], (sin(a) * 1.5, y, cos(a) * 1.4), (0, 0, 0), 12) for a, y in ((1.7, 3.0), (2.1, 3.8), (4.4, 2.6))], '#5ff0b0', 'glow')
    if v == 1: p.a(fuse([tube([(0, 0, 0), (1.4, .6, .3), (2.6, 1.9, .9), (3.0, 3.2, 1.3)], [.6, .46, .36, .28], 9, 10)] + [tube([(3.0, 3.1, 1.3), (3.0 + sin(a) * .7, 3.9, 1.5 + cos(a) * .5), (3.0 + sin(a) * 1.1, 4.6, 1.8 + cos(a) * .8)], [.2, .13, .03], 6, 5) for a in (-1.4, -.4, .5, 1.5)], 160 if far else 1200, .09, 3), b, 'bark', b2); [p.leaf((2.8 + r.randn() * .5, 3 + r.randn() * .8, 1.3 + r.randn() * .5), r.randn(3), (0, 1, .3), .5, .34, vary('#c2502e', r), .9, simple=True) for _ in range(8 if far else 40)]; return p
    if v == 3: return p.a(ball((.6, .34, .4), (0, 0, 0), seg=14), b, 'bark', b2)
    L, h = 11, 2.4; p.a(slope(L, h - .22, .5, 61, far, 1.2), '#3a3044', 'soil', '#5a4c62')
    for i in range(9): x = (i - 4) * 1.18; k = r.rand(); p.a(on(L, h, tube([(x * .85, .1, -.2), (x + sin(i * 2) * .5, .02, 3), (x + sin(i * 2 + 1.7) * .5, .0, 6.5), (x * 1.0, .0, 11.2)], [.12, .4, .5, .62], 8, 5 if far else 18, .7), (0, -.12, 0)), b, 'bark', b2)
    chevs(p, L, h, '#5ff0b0', 'glow', .4)
    for i in range(5 if far else 12): x = (r.rand() * 2 - 1) * 4.8; z = L + .4 + r.rand() * 7; a = r.rand() * 6; p.a(tube([(x, -.3, z), (x + sin(a) * 1.2, 1.1 + r.rand(), z + cos(a) * 1.2), (x + sin(a) * 2.6, -.3, z + cos(a) * 2.6)], [.38, .3, .2], 7, 8), b, 'bark', b2)
    for i in range(3 if far else 9): x = (r.rand() * 2 - 1) * 4.9; z = L + .5 + r.rand() * 8; p.a(lathe([(0, .5), (.55, .5), (.45, .75), (0, .95)], (x, 0, z), seg=14), '#a05ae0', 'glow').a(cyl(.16, .12, .6, (x, .3, z), seg=9), '#e8dcc4', 'cloth')
    return p
def mlogs(v, far): # canyon: a jam of tree trunks and planks, slippery and steep enough to fly from
    L, h = 10, 2.4; p = P2(); r = RS(71); p.a(slope(L, h - .35, .4, 71, far, 1.4), '#8a4a2c', 'soil', '#a8623c')
    for j in range(15): z = .35 + j * .68; w = 10.4 - r.rand() * 1.4; a = (r.rand() - .5) * .10; k = .33 + .05 * r.rand(); p.a(on(L, h, cyl(k, k * .9, w, (0, 0, 0), (0, 0, H), 8 if far else 14), ((r.rand() - .5) * .5, -.2, z), (0, a, 0)), ('#7a5234', '#8f6340', '#6a452a')[j % 3], 'bark', '#b98a5c'); far or p.a([on(L, h, cyl(k * .8, k * .8, .05, (0, 0, 0), (0, 0, H), 14), (e * w / 2, -.2, z), (0, a, 0)) for e in (-1, 1)], '#e0b478', 'wood')
    chevs(p, L, h, '#f5b81f', 'paint', .2)
    for i in range(6 if far else 15): x = (r.rand() * 2 - 1) * 4.6; z = L + 1 + r.rand() * 13; a = r.rand() * 6; k = .22 + .2 * r.rand(); p.a(cyl(k, k * .8, 2 + 2 * r.rand(), (x, .2, z), (H - .2, a, 0), 8), '#7a5234', 'bark', '#b98a5c') if i % 3 else p.a(rock(k * 2.4, (1, .7, 1), i, 40 if far else 160).at((x, .2, z)), '#a8482a', 'rock', '#d98a56')
    p.a(box(2.2, 1.5, 1.6, (-2.4, .7, L + 5), (.3, .6, .25), b=.05), '#9a6a3c', 'wood', '#c8945c').a([torus(.8, .1, (-2.4 + e * .95, .8, L + 5.6), (.2, H + .6, 0), seg=18, m=6) for e in (-1, 1)], '#5a3a22', 'wood'); return p
def mwave(v, far): # beach: a whole breaking wave with a proper end on each side, running towards -x. 0 = 16 long for the ones that wash over the road, 1 = 86 long, the big one
    p = P2(); L, H0 = ((16, 1.0), (86, 1.12))[v]; nz = ((10, 46), (22, 130))[v][0 if far else 1]; nq = 12 if far else 34; r = RS(81 + v)
    C = [(17, .02), (12, .16), (8.4, .7), (5.6, 1.9), (3.4, 3.5), (1.4, 5.0), (-.5, 5.9), (-2.3, 5.9), (-3.7, 5.1), (-4.3, 4.0), (-4.2, 3.4), (-3.6, 3.9), (-2.7, 4.3), (-1.9, 3.8), (-1.6, 2.7), (-2.0, 1.5), (-3.2, .6), (-5.0, .16), (-6.6, .02)]; M0 = [(17, .02), (12, .1), (8.4, .3), (5.6, .7), (3.4, 1.15), (1.4, 1.5), (-.5, 1.7), (-1.4, 1.65), (-2.1, 1.5), (-2.6, 1.32), (-3.0, 1.14), (-3.3, .98), (-3.6, .82), (-3.9, .66), (-4.3, .5), (-4.7, .36), (-5.2, .22), (-5.9, .1), (-6.6, .02)]
    a, b = spline([(x, y, 0) for x, y in C], nq), spline([(x, y, 0) for x, y in M0], nq); m = len(a); edge = min(5.2, L * .3)
    def at(i, z, o=0): # a point on the water: which place on the outline, how far along. o = lifted off the surface
        u = max(0, min(1, (L / 2 - abs(z)) / edge)); e = u * u * (3 - 2 * u); k = e * (.93 + .1 * vn(z * .16, 3, v, 1) + .05 * vn(z * .5, 9, v, 1)); fi = max(0, min(m - 1.001, i)); q = int(fi); f = fi - q; A, B_ = a[q] * (1 - f) + a[q + 1] * f, b[q] * (1 - f) + b[q + 1] * f; h = max(0, min(1, k * 1.25 - .25)); w = B_ * (1 - h) + A * h; x, y = w[0], w[1] * min(1, u * 3) * H0 * (.55 + .45 * k)
        return np.array((x + (1 - e) * 4.2 + .45 * vn(z * .3, y * .2, 5 + v, 1) + o * -.35, y + o, z))
    Z = [(j / nz * 2 - 1) for j in range(nz + 1)]; Z = [(L / 2) * (z if abs(z) < .8 else math.copysign(.8 + .2 * math.sin((abs(z) - .8) / .2 * pi / 2), z)) for z in Z]; V = [at(i, z) for z in Z for i in range(m)]
    def part(i0, i1, col, c2, surf='wet'): F = [(q, q + 1, q + m + 1, q + m) for j in range(nz) for i in range(i0, i1) for q in (j * m + i,)]; ids = sorted({k for f in F for k in f}); mp = {k: n for n, k in enumerate(ids)}; g = G([tuple(V[k]) for k in ids], [tuple(mp[k] for k in f) for f in F], 80); p.a(g, col, surf, c2)
    s = lambda q: int(round(q * (m - 1))); part(0, s(.42), '#1c93b0', '#4fc4d8'); part(s(.42), s(.56), '#8fe6ea', '#d8fbf8'); part(s(.56), s(.80), '#0f86a4', '#5fe0dc'); part(s(.80), m - 1, '#3fb8cc', '#9feaf0')
    rib = lambda z0, i0, i1, w, n: (lambda P_: G([tuple(q) for q in P_], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(n - 1)] + [(2 * k + 2, 2 * k + 3, 2 * k + 1, 2 * k) for k in range(n - 1)], 80))([at(i0 + (i1 - i0) * k / (n - 1), z0 + .5 * sin(k * .9 + z0 * 3) * w + e * w * (.15 + .85 * math.sin(pi * (k + .3) / (n - .4))), .07) for k in range(n) for e in (-1, 1)])
    if not far:
        for _ in range(int(L * 1.7)): z = (r.rand() - .5) * (L - 3); q = r.rand(); p.a(rib(z, *((m * .58, m * (.72 + .12 * r.rand())) if q < .55 else (m * (.12 + .1 * r.rand()), m * .42)), .07 + .16 * r.rand(), 9), '#f2ffff', 'smooth') # white water running up the face and down the back
    n = int(L * (1.3 if far else 13 if v == 0 else 8))
    for k in range(n):
        z = (r.rand() - .5) * L * .985; w = r.rand(); i = m * (.505 + .035 * r.randn()) if w < .44 else m * (.95 + .045 * r.rand()) if w < .8 else m * (.30 + .16 * r.rand()); u = min(1, (L / 2 - abs(z)) / edge + .25); q = (.16 + .30 * r.rand() ** 1.6) * (2 if far else 1.25 if v else 1) * (.6 + .4 * u); c = at(min(m - 1.01, i), z, .02); p.a(ball((q * 1.1, q * .72, q * 1.25), tuple(c), seg=6 if far else 7 if v else 8), '#ffffff', 'snow', '#e4fbff')
    return p
def mmeteor(v, far): # radius about 1: 0 a lava bomb, 1 a gumball, 2 a moon rock
    p = P2(); r = RS(91 + v)
    if v == 1: return p.a(ball(1, seg=12 if far else 28), '#ffffff', 'wet')
    p.a(rock(1, (1, .95, 1), 4 + v, 100 if far else 620, .5), ('#33262a', 0, '#6a6470')[v], 'rock', ('#5a4448', 0, '#a29ca8')[v]); [p.a(ball((.34, .16, .34), tuple(d * .86), (d[2], 0, -d[0]), seg=9), '#ff6a14', 'glow') for d in (unit(r.randn(3)) for _ in range(6 if far else 14))]; return p
def pwhale(v, far): # the paper whale. 0 body, nose along +z, middle at the origin, eleven long; 1 her tail, hinged at (0, .3, -4.2); 2 the crown of a splash
    p = P2(); A, B, C = '#3f6fd8', '#5f92ee', '#fff6e4'
    if v == 1:
        for e in (-1, 1): o = lambda q: q if e > 0 else q[::-1]; sheet(p, o([(0, .5, .3), (e * .75, 0, .3), (0, .15, -2.6)]), A, th=.08); sheet(p, o([(e * .75, 0, .3), (0, -.45, .3), (0, .15, -2.6)]), C, th=.08); sheet(p, o([(0, .2, -2.2), (e * 2.7, .5, -4.2), (e * .5, .15, -3.3)]), B, th=.08); sheet(p, o([(0, .2, -2.2), (e * 1.6, .55, -2.8), (e * 2.7, .5, -4.2)]), A, th=.08)
        return p
    if v == 2:
        for k in range(2):
            for i in range(9): a = i / 9 * 2 * pi + k * .35; w = 1.5 - k * .3; card(p, [(-w, 0), (w, 0), (w * .7, 2.6 - k * .8), (w * .25, 2.2 - k * .6), (0, 3.9 - k), (-w * .3, 2.4 - k * .6), (-w * .75, 2.9 - k * .8)], ('#8fd6f2', '#fffaf0')[k], (sin(a) * (3.4 - k * 1.2), 0, cos(a) * (3.4 - k * 1.2)), (.35, a, 0), .08, .14)
        return p
    for e in (-1, 1):
        o = lambda q: q if e > 0 else q[::-1]; sheet(p, o([(0, 2.3, 1.2), (0, 1.5, 5.4), (e * 2.3, .7, 2.6)]), B, th=.08); sheet(p, o([(0, 2.3, 1.2), (e * 2.3, .7, 2.6), (e * 2.0, .5, -1.6)]), A, th=.08); sheet(p, o([(0, 2.3, 1.2), (e * 2.0, .5, -1.6), (0, .8, -4.4)]), B, th=.08); sheet(p, o([(0, 1.5, 5.4), (e * 1.2, -.1, 5.2), (e * 2.3, .7, 2.6)]), A, th=.08); sheet(p, o([(e * 2.0, .5, -1.6), (e * .75, .3, -4.2), (0, .8, -4.4)]), A, th=.08)
        sheet(p, o([(e * 1.2, -.1, 5.2), (0, -1.5, 3.4), (e * 2.3, .7, 2.6)]), C, th=.08); sheet(p, o([(e * 2.3, .7, 2.6), (0, -1.5, 3.4), (0, -1.6, -.6), (e * 2.0, .5, -1.6)]), C, th=.08); sheet(p, o([(e * 2.0, .5, -1.6), (0, -1.6, -.6), (0, -.2, -4.4), (e * .75, .3, -4.2)]), C, th=.08); sheet(p, [(0, 1.5, 5.4), (0, -.4, 5.5), (e * 1.2, -.1, 5.2)] if e < 0 else [(0, 1.5, 5.4), (e * 1.2, -.1, 5.2), (0, -.4, 5.5)], B, th=.08)
        sheet(p, o([(e * 1.9, .2, 2.0), (e * 4.6, -.7, .2), (e * 2.0, .1, .4)]), B, th=.08); sheet(p, o([(e * 1.9, .2, 2.0), (e * 3.4, .3, -.4), (e * 4.6, -.7, .2)][::-1]), A, th=.08); p.a(ball(.34, (e * 1.78, .72, 3.7), seg=12), EDGE, 'card').a(ball(.19, (e * 1.99, .75, 3.8), seg=10), INKC, 'card').a(ball((.3, .16, .3), (e * 1.5, .1, 4.4), seg=10), '#ff9fb0', 'card')
    far or [p.a(tube([(x, -.95 - .1 * abs(x), 4.4), (x * 1.2, -1.45 + abs(x) * .2, 2.0), (x, -1.45 + abs(x) * .25, -.8)], .045, 5, 8), '#c9b48e', 'card') for x in (-.9, -.45, 0, .45, .9)]; return p
J.update({'mo.' + k: q for k, q in dict(drift=(mdrift, 1), board=(mboard, 1), titan=(mtitan, 2), gear=(mgear, 2), basalt=(mbasalt, 1), wafer=(mwafer, 1), crater=(mcrater, 1), oak=(moak, 4), oakl=(mirror(moak, 1), 1), logs=(mlogs, 1), wave=(mwave, 2), rock=(mmeteor, 3), whale=(pwhale, 3)).items()})
