"""The five wild worlds (volcano, candy land, the Moon, a midnight wood, a canyon) and everything that moves in them.
Read by scenery.py into its own names, so it shares the helpers there."""
def pal(cs, r): return cs[int(r.rand() * len(cs)) % len(cs)]
def prism(r, h, pos, lean=(0, 0), seg=6, seed=0, top=.92):
    g = lathe([(0, 0), (r, 0), (r * 1.0, h * .5), (r * .98, h * .97), (r * top, h), (0, h + r * .05)], seg=seg, sharp=25); return g.warp(lambda x, y, z: (x * (1 + .05 * vn(x + seed, y * .4, z, 2)) + pos[0] + lean[0] * y, y + pos[1], z * (1 + .05 * vn(x, y * .4, z + seed, 2)) + pos[2] + lean[1] * y))
def around(n, R, f, a0=0): return [f(sin(a0 + i / n * 2 * pi) * R, cos(a0 + i / n * 2 * pi) * R, a0 + i / n * 2 * pi, i) for i in range(n)]
# ------------------------------------------------------------ Ember Island
def basalt(v, far):
    r = RS(301 + v); p = P2(); n = (13, 17, 9)[v]
    for i in range(n):
        q = .62 * math.sqrt(i) * (1.05 if v != 1 else .92); a = i * 2.39996; h = max(.7, (5.6, 4.2, 7)[v] * math.exp(-q * q * (.16 if v != 1 else .08)) * (.75 + r.rand() * .5)); x, z = sin(a) * q, cos(a) * q; g = prism(.6, h + .6, (x, -.6, z), (sin(a) * .03, cos(a) * .03), seed=i * 3.1); g.sharp = 25; p.a(g, ['#3b3340', '#463c49', '#322b38'][i % 3], 'rock', '#6a5c6a')
        if not far and h > 1.6: p.a([torus(.6, .035, (x + sin(a) * .03 * y, y, z + cos(a) * .03 * y), (H, 0, 0), seg=6, m=4) for y in np.arange(.9 + r.rand(), h - .4, 1.3)], '#241d29', 'rock')
    for i in range(3 if far else 8): a = i * .8 + v; q = 1.9 + r.rand() * .5; p.a(ball((.1 + r.rand() * .1, .05, .26 + r.rand() * .3), (sin(a) * q, .04, cos(a) * q), (0, a + 1, 0), seg=7), '#ff6a1c', 'glow')
    return p
def burnt(v, far):
    r = RS(311 + v); p = P2(); s = 7 if far else 11; k = 1 if v == 0 else -1; trunk(p, [(0, -.5, 0), (.2 * k, 1.4, .1), (-.15 * k, 3, 0), (.3 * k, 4.6, .1)], [.55, .36, .27, .15], '#211a1f', '#4a3d42', s, 4 if far else 11, .2, v)
    for i in range(6 if far else 9):
        a = i * 2.4 + v; y = 2.2 + i * .28; L = 1.9 - i * .1; e = (sin(a), cos(a)); b = [(.05 * k, y, 0), (e[0] * L * .5, y + .5, e[1] * L * .5), (e[0] * L, y + 1.25 + r.rand() * .5, e[1] * L)]; p.a(tube(b, [.15, .08, .02], 5 if far else 7, 3 if far else 6), '#241c21', 'bark', '#46393e')
        if not far:
            for q in (-1, 1): p.a(tube([b[1], (b[1][0] + e[1] * .4 * q, b[1][1] + .5, b[1][2] - e[0] * .4 * q), (b[1][0] + e[1] * .5 * q + e[0] * .2, b[1][1] + 1.0, b[1][2] - e[0] * .5 * q + e[1] * .2)], [.05, .03, .01], 5, 4), '#2b2227', 'bark')
        p.a(ball((.1, .16, .1), b[2], seg=6 if far else 8), '#ff7a2a', 'glow', '#ffc04a')
    if not far: # fire still at work inside the wood
        for i in range(12): a = r.rand() * 6.28; y = .1 + r.rand() * 3; w = .5 - y * .1; p.a(tube([(sin(a) * w * .93, y, cos(a) * w * .93), (sin(a + .2) * w * .93, y + .22, cos(a + .2) * w * .93), (sin(a + .05) * w * .9, y + .5, cos(a + .05) * w * .9)], [.01, .035, .01], 5, 4), '#ff5a14', 'glow')
    return p
def cone(R, h, R1, seed, N=20, M=54, dip=.3):
    V = []; F = []; m = M
    for i in range(N + 1):
        u = i / N; rr = R * (1 - u) ** 1.35 + R1 * u if u < 1 else R1
        for j in range(m): a = j / m * 2 * pi; x, z = sin(a), cos(a); k = 1 + .11 * vn(x * 2 + seed, u * 3, z * 2, 1.4) + .07 * abs(sin(a * 7 + 4 * vn(x + seed, u * 2, z, 1.2))) * (1 - u * .5); V.append((x * rr * k, h * u + (.05 * h * vn(x * 2, 5 + seed, z * 2, 1.5) if u > .85 else 0), z * rr * k))
    for j in range(m): V.append((sin(j / m * 2 * pi) * R1 * .72, h - dip, cos(j / m * 2 * pi) * R1 * .72))
    for i in range(N + 1):
        for j in range(m): k = (j + 1) % m; F.append((i * m + j, i * m + k, i * m + m + k, i * m + m + j))
    return G(V, F, 60), lambda u, a: (R * (1 - u) ** 1.35 + R1 * u) * (1 + .11 * vn(sin(a) * 2 + seed, u * 3, cos(a) * 2, 1.4) + .07 * abs(sin(a * 7 + 4 * vn(sin(a) + seed, u * 2, cos(a), 1.2))) * (1 - u * .5))
def streams(p, f, h, n, w, far, seed, u0=1.0, u1=0.0, dip=0):
    r = RS(seed)
    for i in range(n):
        a = i / n * 2 * pi + r.rand() * .4; e = u1 + r.rand() * .3; pts = []
        for j in range(9): u = u0 - (u0 - e) * j / 8; b = a + .13 * sin(j * 1.3 + i) ; q = f(max(0, min(.999, u)), b); pts.append((sin(b) * (q + w * .12), h * u + w * .1, cos(b) * (q + w * .12)))
        p.a(tube(pts, [w * .5, w * .75, w * .62, w * .8, w * .7, w * .9, w * .7, w * .5, w * .1], 6 if far else 8, 9 if far else 22, .5), '#ff5a16', 'glow', '#ff8a24')
def vent(v, far):
    p = P2(); g, f = cone(5.6, 5.3, 1.75, 3, 8 if far else 18, 22 if far else 54, .5); p.a(g, '#33272f', 'rock', '#62505a'); p.a(lathe([(0, 4.98), (1.35, 4.98)], seg=16), '#ffb03a', 'glow'); streams(p, f, 5.3, 4, .5, far, 4, 1, .05); r = RS(6)
    for i in range(3 if far else 9): a = i * 2.4; q = 5.4 + r.rand(); p.a(rock(.35 + r.rand() * .5, (1, .7, 1), i + 5, 40 if far else 130).at((sin(a) * q, .1, cos(a) * q)), '#3b2e36', 'rock', '#62505a')
    return p
def fissure(v, far):
    p = P2(); r = RS(321); n = 7; pts = [((i - 3) * .42, .03, .28 * sin(i * 1.9)) for i in range(n)]; p.a(tube(pts, [.02, .12, .2, .17, .22, .1, .02], 6, 10, .3), '#ff6418', 'glow', '#ffc24a')
    for i in range(5 if far else 14): x = (r.rand() - .5) * 2.6; s = 1 if i % 2 else -1; p.a(rock(.14 + r.rand() * .16, (1.2, .6, 1), i + 9, 30 if far else 70).at((x, .04, .28 * sin((x / .42 + 3) * 1.9) + s * (.28 + r.rand() * .14))), '#33282f', 'rock', '#5a4a52')
    return p
# ------------------------------------------------------------ Sugar Rush
def lolly(v, far):
    A, B, C = [('#ff3f8e', '#ffffff', '#ffd23a'), ('#36c2f0', '#fff4c8', '#ff7ab8'), ('#8a5cf0', '#c8ffe0', '#ff9a3c')][v]; p = P2(); s = 8 if far else 14; p.a(cyl(.15, .17, 4.2, (0, 2, 0), seg=s), '#ffffff', 'smooth').a(cyl(1.5, 1.5, .34, (0, 5.4, 0), (H, 0, 0), 20 if far else 40, .12 if not far else 0), A, 'wet')
    n = 26 if far else 70
    for e, c in ((0, B), (pi, B)):
        for z in (.17, -.17): p.a(tube([(sin(e + t * 2.4 * 2 * pi) * (.1 + 1.34 * t), 5.4 + cos(e + t * 2.4 * 2 * pi) * (.1 + 1.34 * t), z) for t in np.linspace(0, 1, n)], [.05] + [.13] * 4 + [.07], 5 if far else 7, n, .7), c, 'wet')
    p.a(torus(1.5, .15, (0, 5.4, 0), seg=20 if far else 44, m=6 if far else 9), C, 'wet').a([ball((.42, .24, .16), (e * .4, 3.62, .16), (0, 0, e * .35), seg=10) for e in (1, -1)] + [ball(.16, (0, 3.6, .2), seg=9)], C, 'cloth').a([tube([(0, 3.55, .2), (e * .22, 3.1, .26), (e * .34, 2.7, .2)], [.05, .1, .08], 6, 5, .35) for e in (1, -1)], C, 'cloth'); return p
def sugared(p, g, col, c2, r, n, far, pos, rad):
    p.a(g, col, 'ice', c2)
    if not far:
        for i in range(n): u = 1 - 1.25 * r.rand(); a = r.rand() * 6.28; s = math.sqrt(max(0, 1 - u * u)); p.a(box(.05, .05, .05, (pos[0] + sin(a) * s * rad[0], pos[1] + u * rad[1], pos[2] + cos(a) * s * rad[0]), (a, u * 3, 0), b=0), '#ffffff', 'smooth')
def gumdrop(v, far):
    r = RS(331 + v); p = P2(); cs = [('#5fd97a', '#ff9a3c', '#a866f0'), ('#ff5f8a', '#ffd23a', '#3fbff0')][v]; s = 14 if far else 28
    for (x, z, q, h), c in zip(((0, 0, 1.3, 2.3), (1.75, .4, .92, 1.6), (-1.35, .9, .72, 1.25)), cs): sugared(p, lathe([(0, 0), (q * .96, 0), (q * 1.02, h * .1), (q * .98, h * .35), (q * .82, h * .68), (q * .56, h * .9), (q * .25, h * .985), (0, h)], (x, 0, z), seg=s), c, c, r, int(90 * q), far, (x, h * .42, z), (q * .95, h * .57))
    return p
def cane(v, far):
    p = P2(); s = 8 if far else 13; f = lambda t: (0, t * 4.8 / .7 if t < .7 else 4.8 + sin((t - .7) / .3 * pi * 1.12) * .92, 0) if t < .7 else (.92 - cos((t - .7) / .3 * pi * 1.12) * .92, 4.8 + sin((t - .7) / .3 * pi * 1.12) * .92, 0); n = 22 if far else 60; P0 = [f(t) for t in np.linspace(0, 1, n)]; p.a(tube(P0, .3, s, n, tip=False), '#fff8f4', 'wet').a([ball(.3, P0[-1], seg=s)], '#fff8f4', 'wet')
    for k, (c, w) in enumerate((('#e0203c', .15), ('#e0203c', .15), ('#3fae5a', .05))):
        q = []
        for i in range(n * 2): t = i / (n * 2 - 1); c0 = np.array(f(t)); d = unit(np.array(f(min(1, t + .01))) - np.array(f(max(0, t - .01)))); u = np.cross(d, [0, 0, 1.]); a = t * 7 * 2 * pi + k * 2.1; q.append(tuple(c0 + (u * cos(a) + np.array([0, 0, 1.]) * sin(a)) * .3))
        p.a(tube(q, w, 5, n * 2 if not far else n, .45), c, 'wet')
    p.a(fuse([ball((.9, .25, .8)), ball((.5, .3, .5), (.4, .05, .3))], 60 if far else 200, .08, 3), '#fff1f6', 'snow', '#ffffff'); return p
def cupcake(v, far):
    r = RS(341); p = P2(); m = 26 if far else 52; V = []; F = []
    for i, (q, y) in enumerate(((2.35, 0), (2.7, 1.4), (3.1, 2.8))): V += [(sin(j / m * 2 * pi) * q * (1 + (.03 if j % 2 else -.03)), y, cos(j / m * 2 * pi) * q * (1 + (.03 if j % 2 else -.03))) for j in range(m)]
    for i in range(2):
        for j in range(m): F.append((i * m + j, i * m + (j + 1) % m, i * m + m + (j + 1) % m, i * m + m + j))
    p.a(G(V, F, 20), '#ff8fc0', 'cloth', '#ffc6de').a(cyl(3.0, 3.0, .3, (0, 2.75, 0), seg=24), '#d99a50', 'sand', '#e8b46c'); n = 60 if far else 170
    p.a(tube([(sin(t * 4.2 * 2 * pi) * 2.6 * (1 - t) ** .8, 3.0 + t * 4.1, cos(t * 4.2 * 2 * pi) * 2.6 * (1 - t) ** .8) for t in np.linspace(0, .985, n)], [.78, .85, .78, .66, .5, .2], 8 if far else 14, n), '#fff0f7', 'smooth', '#ffffff').a(lathe([(0, 2.8), (2.4, 2.8), (1.6, 4.6), (.5, 6.4), (0, 6.8)], seg=14), '#ffe6f1', 'smooth').a(ball(.62, (0, 7.5, 0), seg=12 if far else 24), '#e01838', 'wet').a(tube([(0, 8.0, 0), (.1, 8.5, .05), (.4, 9.0, .1)], .05, 6, 5), '#4a8a3a', 'smooth')
    for i in range(20 if far else 80): a = i * 2.39996; t = .06 + .82 * i / (20 if far else 80); R = 2.6 * (1 - t) ** .8 + .72 * (1 - t * .5); p.a(tube([(sin(a) * R, 3.1 + t * 4.1, cos(a) * R), (sin(a + .12) * R, 3.1 + t * 4.1 + (.24 if i % 2 else -.1), cos(a + .12) * R)], .055, 5, 1), ['#3fd0ff', '#ffe14a', '#7fe04a', '#ff5f8a', '#a866f0'][i % 5], 'wet')
    p.a(lathe([(0, 0), (.62, 0), (.62, 1.1), (.44, 1.5), (0, 1.62)], (0, .02, 2.35), seg=16), '#8a4a2a', 'wood').a(ball(.07, (.35, .75, 2.9), seg=8), '#ffd23a', 'brass').a([ball((.36, .36, .12), (sin(a) * 2.78, 1.7, cos(a) * 2.78), (0, a, 0), seg=12) for a in (.9, -.9, 2.2, -2.2)], '#ffe9a0', 'glow').a([torus(.38, .07, (sin(a) * 2.82, 1.7, cos(a) * 2.82), (0, a, 0), seg=16, m=6) for a in (.9, -.9, 2.2, -2.2)], '#ffffff', 'smooth'); return p
def sweets(v, far):
    p = P2(); s = 9 if far else 18
    if v == 0:
        for x, z, c, t in ((0, 0, '#ff5f8a', .3), (.75, .4, '#5fd97a', -.5), (-.6, .55, '#ffd23a', .7)): p.a(ball((.34, .3, .34), (x, .28, z), seg=s), c, 'wet').a([cyl(.03, .26, .3, (x + e * .48 * cos(t), .28, z - e * .48 * sin(t)), (0, t, e * H), 8) for e in (1, -1)], c, 'cloth', '#ffffff')
    elif v == 1: p.a(cyl(.5, .5, .2, (0, .42, 0), (1.1, 0, .2), s, .05), '#ffffff', 'wet').a([tube([(sin(a) * .06, .42, 0), (sin(a) * .5 * .9, .42 + .02, cos(a) * .5 * .9)], [.03, .1], 5, 3, .5).at((0, .12, 0), (1.1 * 0, 0, 0)) for a in ()] or ball(.01, seg=6), '#e0203c', 'wet').a([torus(.5, .06, (0, .42, 0), (1.1 + H, 0, .2), seg=s * 2, m=6), torus(.27, .05, (0, .52, .04), (1.1 + H, 0, .2), seg=s, m=6)], '#e0203c', 'wet').a(ball((.3, .2, .3), (.75, .16, .3), seg=s), '#ffb8d8', 'snow', '#ffffff')
    else: p.a([box(.62, .5, .62, (0, .24, 0), (0, .4, 0), b=.12), box(.55, .46, .55, (.72, .2, .2), (0, 1, .2), b=.12)], '#fff4f8', 'snow', '#ffffff').a(cyl(.62, .62, .18, (-.5, .3, .6), (.9, .3, 0), s, .05), '#c98a48', 'sand', '#e0a866').a([ball((.09, .05, .09), (-.5 + sin(a) * .34, .36 + cos(a) * .22, .68 + cos(a) * -.22), seg=6) for a in np.arange(0, 6.2, 1.05)], '#4a2616', 'smooth')
    return p
def syrup(v, far): p = P2(); r = RS(351); p.a(fuse([ball((.9, .07, .7)), ball((.5, .06, .6), (.8, 0, .4)), ball((.4, .06, .4), (-.8, 0, -.3)), ball((.3, .1, .3), (.1, .03, 0))], 60 if far else 240, .05, 4), '#ff5fa0', 'wet'); return p
# ------------------------------------------------------------ Moon Base
def crystal(v, far):
    r = RS(361 + v); p = P2(); rocky(p, rock(1.3, (1, .42, 1), 5 + v, 60 if far else 260), '#6f7488', '#9ba1b4'); cs = [('#3fc8ff', '#a8f4ff'), ('#9a6cff', '#dcc8ff')]
    for i in range(6 if far else 10):
        a = i * 2.4; q = 0 if i == 0 else .35 + .07 * i; h = 3.9 if i == 0 else 1.2 + r.rand() * 1.7; w = .1 * h ** .8 + .06; c = cs[(i + v) % 2]; g = lathe([(0, -.4), (w, -.4), (w * 1.1, h * .72), (0, h)], seg=6, sharp=15).at((sin(a) * q, 0, cos(a) * q), (cos(a) * q * .6, 0, -sin(a) * q * .6)); p.a(g, c[0], 'glow' if i % 3 == 0 else 'ice', c[1])
    return p
def dome(v, far):
    p = P2(); s = 20 if far else 44; p.a(lathe([(0, 3.5), (.8, 3.45), (1.9, 3.12), (2.9, 2.42), (3.6, 1.45), (3.95, .5), (4.0, 0)][::-1], seg=s), '#e4e9f2', 'plaster').a([lathe([(4.0, 0), (4.25, 0), (4.25, .55), (4.0, .75)], seg=s)], '#ff8428', 'paint').a([torus(q, .05, (0, y, 0), (H, 0, 0), seg=s, m=5) for q, y in ((3.62, 1.45), (2.92, 2.42), (1.92, 3.12))], '#aab4c2', 'metal').a([tube([(sin(a) * q, y + .02, cos(a) * q) for q, y in ((3.98, .5), (3.62, 1.45), (2.92, 2.42), (1.92, 3.12), (.8, 3.45))], .05, 5, 8) for a in np.arange(.3, 6.4, .7854)], '#aab4c2', 'metal')
    p.a([cyl(.5, .5, .14, (sin(a) * 3.42, 1.9, cos(a) * 3.42), (H - .75, a, 0), 12 if far else 20) for a in np.arange(.69, 5.9, .7854)], '#7fe8ff', 'glow').a([torus(.54, .08, (sin(a) * 3.44, 1.9, cos(a) * 3.44), (-.75, a, 0), seg=16, m=6) for a in np.arange(.69, 5.9, .7854)], '#8a94a3', 'metal')
    p.a(lathe([(0, 0), (1.15, 0), (1.15, 2.6), (1.05, 2.8), (0, 2.85)], (0, 1.05, 2.9), (H, 0, 0), s // 2), '#c3ccd8', 'metal').a(cyl(.92, .92, .1, (0, 1.05, 5.78), (H, 0, 0), s // 2), '#39404e', 'metal').a([torus(1.15, .1, (0, 1.05, 5.6), seg=s // 2, m=6)], '#ff8428', 'paint').a(box(.5, .22, .1, (0, 1.5, 5.85), b=.03), '#ffd98a', 'glow').a(cyl(.05, .09, 3, (0, 4.8, 0), seg=7), '#8a94a3', 'metal').a([box(1.1, .04, .04, (0, y, 0), (0, y * 3, 0), b=0) for y in (5.2, 5.7)], '#8a94a3', 'metal').a(ball(.2, (0, 6.35, 0), seg=10), '#ff4030', 'glow')
    if not far: p.a([box(1.5, .06, 1, (sin(a) * 5.4, 1.1, cos(a) * 5.4), (-.5, a, 0), b=.01) for a in (2.4, 3.3, 4.1)], '#2a4a9a', 'chrome').a([cyl(.05, .05, 1.1, (sin(a) * 5.4, .5, cos(a) * 5.4), seg=6) for a in (2.4, 3.3, 4.1)], '#8a94a3', 'metal')
    return p
def dish(v, far):
    p = P2(); s = 16 if far else 34; p.a([lathe([(0, 0), (1.0, 0), (.95, .3), (.42, .5), (.3, 3.2), (.42, 3.5), (0, 3.6)], seg=s // 2)], '#c3ccd8', 'metal').a([box(.24, 1.5, .5, (e * .5, 4.0, 0), b=.05) for e in (1, -1)], '#8a94a3', 'metal'); R = (.75, 0, 0); C = (0, 4.7, .1)
    p.a(shell(lathe([(0, 0), (.9, .12), (1.8, .5), (2.6, 1.15)], seg=s), .07).at(C, R), '#eef2f9', 'paint').a(torus(2.6, .06, (0, 1.15, 0), (H, 0, 0), seg=s, m=5).at(C, R), '#ff8428', 'paint').a([tube([(sin(a) * 2.3, .95, cos(a) * 2.3), (0, 2.5, 0)], .035, 5, 1).at(C, R) for a in (0, 2.09, 4.19)], '#8a94a3', 'metal').a(ball(.17, (0, 2.5, 0), seg=10).at(C, R), '#ff4030', 'glow').a(cyl(.16, .24, .4, (0, 2.2, 0), seg=10).at(C, R), '#aab4c2', 'metal').a(box(.9, .7, .5, (0, .75, .7), b=.05), '#e4e9f2', 'plaster').a([box(.12, .08, .06, (x, .9, .97), b=0) for x in (-.25, 0, .25)], '#59e6ff', 'glow'); return p
def crater(v, far):
    m = 22 if far else 48; prof = [(0, -.02), (.7, -.02), (1.1, .1), (1.45, .34), (1.7, .28), (2.1, .08), (2.5, -.1)]; g = lathe(prof, seg=m, sharp=180); p = P2(); return p.a(g.warp(lambda x, y, z: (x * (1 + .08 * vn(x, 0, z, .9)), y * (1 + .5 * vn(x, 3, z, 1.2)), z * (1 + .08 * vn(z, 0, x, .9)))), '#878c9e', 'snow', '#a9aebd')
def beacon(v, far):
    p = P2(); p.a([box(.9, .5, .9, (0, .25, 0), b=.06), box(.66, .34, .66, (1.0, .17, .35), (0, .5, 0), b=.05)], '#e4e9f2', 'plaster').a([box(.92, .08, .92, (0, .25, 0), b=.02)], '#ff8428', 'paint').a(cyl(.04, .05, 1.2, (0, 1.05, 0), seg=6), '#8a94a3', 'metal').a(ball((.15, .2, .15), (0, 1.75, 0), seg=10), '#59e6ff', 'glow').a(cyl(.2, .2, .06, (0, 1.56, 0), seg=10), '#8a94a3', 'metal'); return p
# ------------------------------------------------------------ Witching Wood
def spook(v, far):
    r = RS(371 + v); p = P2(); s = 9 if far else 15; k = 1 if v == 0 else -1; trunk(p, [(0, -.6, 0), (.12 * k, 1.5, .05), (-.25 * k, 3.4, 0), (.35 * k, 5.2, .1), (.1 * k, 6.6, 0)], [1.1, .68, .55, .4, .2], '#35283c', '#6a566e', s, 5 if far else 16, .24, v)
    for i in range(6): a = i * 1.05 + v; p.a(tube([(sin(a) * .5, .9, cos(a) * .5), (sin(a) * 1.0, .3, cos(a) * 1.0), (sin(a + .2) * 1.7, .06, cos(a + .2) * 1.7), (sin(a + .4) * 2.2, -.3, cos(a + .4) * 2.2)], [.2, .24, .15, .04], 5 if far else 8, 3 if far else 7), '#35283c', 'bark', '#5f4c64')
    for i in range(5 if far else 8): # crooked arms with too many fingers
        a = i * 2.2 + v * .7 + (1.2 if i < 2 else 0); y = 4.0 + i * .36; L = 2.9 - i * .16; e = np.array([sin(a), 0, cos(a)]); q = np.array([cos(a), 0, -sin(a)]); b = [np.array([.1 * k, y, 0]), e * L * .4 + [0, y + 1.1, 0], e * L * .75 + q * .3 + [0, y + .8, 0], e * L + q * .1 + [0, y + 1.7, 0]]; p.a(tube([tuple(x) for x in b], [.26, .17, .11, .04], 5 if far else 8, 4 if far else 9), '#35283c', 'bark', '#5f4c64')
        if not far:
            for j, w in enumerate((-.7, -.2, .35, .8)): b0 = b[2] if j < 2 else b[3]; p.a(tube([tuple(b0), tuple(b0 + e * .35 + q * w * .7 + [0, .35, 0]), tuple(b0 + e * .75 + q * w * 1.25 + [0, .3 + .5 * r.rand(), 0])], [.06, .035, .01], 5, 5), '#3d2f44', 'bark')
        if i % 2 == 0: # rags of moss
            for j in range(4 if far else 13): t = r.rand(); c = b[1] * (1 - t) + b[3] * t; p.leaf(c, (r.rand() * .3, -1, r.rand() * .3), e, .7 + r.rand() * .7, .16, vary('#4f6e58', r, .2), .8, simple=True)
    z = .62; p.a([ball((.17, .24, .1), (e * .27 + .02 * k, 2.75, z - .03), (0, 0, e * .35), seg=9) for e in (1, -1)], '#ffd23a', 'glow').a([ball((.05, .12, .04), (e * .25 + .02 * k, 2.74, z + .07), seg=7) for e in (1, -1)], '#1a1020', 'smooth').a(ball((.42, .24, .16), (.04 * k, 2.02, z), seg=14), '#ff7a1c', 'glow').a([cyl(.0, .1, .2, (x, 2.02 + e * .13, z + .15), (0 if e < 0 else pi, 0, 0), 4) for x, e in ((-.2, 1), (.05, 1), (.27, 1), (-.07, -1), (.17, -1))], '#35283c', 'bark'); return p
def toad(v, far):
    r = RS(381 + v); p = P2(); s = 12 if far else 26; c, d = [('#18c890', '#5cf0c0'), ('#a040ff', '#cc80ff')][v]
    for x, z, h, w in ((0, 0, 2.1, 1.15), (1.35, .55, 1.25, .74), (-1.05, .75, .95, .58), (.5, -1.0, .7, .42)):
        p.a(tube([(x, -.1, z), (x + .08, h * .5, z + .04), (x, h, z)], [w * .32, w * .19, w * .23], s // 2, 6), '#e6dcf0', 'smooth').a(lathe([(0, 0), (w * .9, -.05 * w), (w, .02), (w * .9, w * .3), (w * .55, w * .58), (0, w * .68)], (x, h - .06, z), (.1 * sin(x * 3), 0, .1 * cos(z * 3)), s), c, 'glow', d)
        if not far: p.a([ball((w * .13, w * .06, w * .13), (x + sin(a) * w * q, h + w * (.66 - q * q * .6), z + cos(a) * w * q), seg=7) for a, q in ((0, .2), (1.4, .6), (2.8, .62), (4.1, .55), (5.3, .66))], '#ffffff', 'smooth').a([tube([(x + sin(a) * w * .2, h - .06, z + cos(a) * w * .2), (x + sin(a) * w * .88, h - .1, z + cos(a) * w * .88)], w * .02, 3, 1) for a in np.arange(0, 6.28, .45)], '#f4ecff', 'smooth')
    return p
def jack(v, far):
    p = P2(); s = 9 if far else 16; n = 11
    for i in range(n): a = i / n * 2 * pi; p.a(ball((.46, .92, .62), (sin(a) * .62, .9, cos(a) * .62), (0, a, 0), seg=s), '#f07a14', 'wet', '#ff9c2e')
    p.a(ball((.8, .8, .8), (0, .9, 0), seg=12), '#c85c0c', 'smooth').a(tube([(0, 1.6, 0), (.05, 1.95, 0), (.28, 2.2, .08)], [.2, .12, .09], 7, 5), '#5a7a34', 'bark', '#86a858'); W = 1.2 # face
    tri = lambda x, y, q, up=1: plate([(-q, -q * .75 * up), (q, -q * .75 * up), (0, q * .95 * up)][::up], .22, (x, y, W), b=.01); p.a([tri(-.38, 1.22, .24), tri(.38, 1.22, .24), tri(0, .92, .12)], '#ffe04a', 'glow').a(plate([(-.72, .74), (-.45, .56), (-.38, .7), (-.2, .5), (-.1, .64), (.08, .48), (.2, .63), (.36, .52), (.46, .69), (.72, .74), (.5, .36), (.18, .22), (.1, .36), (-.08, .2), (-.2, .3), (-.5, .36)], .22, (0, 0, W - .02), b=.01), '#ffc23a', 'glow')
    if v == 1: p.a(lathe([(0, 1.5), (1.15, 1.62), (1.18, 1.68), (.62, 1.86), (.45, 2.5), (.2, 3.1), (0, 3.3)], (0, 0, 0), (0, 0, .1), 20), '#2c2140', 'cloth').a(torus(.6, .07, (-.18, 1.95, 0), (H, 0, .1), seg=20, m=6), '#8a3fe0', 'cloth')
    if not far: p.a(tube([(.1, 1.75, 0), (.7, 1.9, .3), (1.2, 1.2, .5), (1.5, .2, .7), (2.1, .08, .6)], [.04, .04, .035, .03, .01], 5, 14), '#5a7a34', 'leaf'); r = RS(3); [p.leaf((1.4 + i * .1, .5 - i * .06 if i < 6 else .1, .62), (r.rand() - .3, .3, r.rand() - .5), (0, 1, .2), .5, .42, vary('#5a8a3c', r), .9) for i in range(8)]
    return p
def lantern(v, far): # a carved pumpkin on a crooked post, hanging over the road along +z
    p = P2(); s = 8 if far else 15; p.a(tube([(0, -.6, 0), (.05, 1.4, -.02), (-.03, 3.0, .02), (0, 4.1, .12), (.02, 4.5, .55), (0, 4.38, .95)], [.14, .11, .1, .09, .07, .04], 6 if far else 9, 5 if far else 14), '#3a2a34', 'bark', '#6a5060').a(tube([(0, 4.36, .92), (0, 4.0, .92)], .018, 4, 1), '#4a4a56', 'metal')
    for i in range(9): a = i / 9 * 2 * pi; p.a(ball((.27, .43, .36), (sin(a) * .32, 3.42, .92 + cos(a) * .32), (0, a, 0), seg=s), '#ff7410', 'glow', '#ff8a24')
    p.a(cyl(.05, .09, .22, (0, 3.92, .92), seg=7), '#5a7a34', 'bark'); f = [plate([(-.12, -.09), (.12, -.09), (0, .13)], .2, (x, 3.55, 1.52), b=0) for x in (-.2, .2)] + [plate([(-.4, .1), (-.24, .0), (-.16, .07), (-.05, -.02), (.06, .06), (.17, -.01), (.26, .07), (.4, .1), (.24, -.13), (0, -.2), (-.24, -.13)], .2, (0, 3.28, 1.54), b=0)]; p.a(f, '#fff0a0', 'glow').a([q.at((0, 0, 0)).warp(lambda x, y, z: (-x, y, 1.84 - z)) for q in f], '#fff0a0', 'glow'); return p
def grave(v, far):
    p = P2(); r = RS(391 + v); s = 12 if far else 24; R = (.06, 0, .08 if v == 0 else -.05)
    if v == 0:
        out = [(-.7, 0), (.7, 0), (.7, 1.45)] + [(cos(a) * .7, 1.45 + sin(a) * .7) for a in np.linspace(.2, pi - .2, 9)] + [(-.7, 1.45)]; p.a(plate(out, .36, (0, 0, 0), R, b=.04), '#86839a', 'rock', '#aeabc0').a(text('BOO', .42, .06, (-.05, 1.35, .2), R), '#4a4660', 'smooth').a([box(.7, .05, .05, (-.04, y, .2), R, b=0) for y in (.95, .75)], '#5a566e', 'smooth')
    else: p.a([box(.34, 2.1, .3, (0, 1.05, 0), R, b=.05), box(1.3, .34, .3, (.05, 1.5, .05), R, b=.05)], '#86839a', 'rock', '#aeabc0').a(torus(.42, .09, (.05, 1.5, .05), R, seg=20, m=7), '#86839a', 'rock')
    p.a(box(1.7, .3, .9, (0, .08, 0), b=.06), '#6f6c84', 'rock', '#928fa6').a(fuse([ball((.8, .3, 1.1), (0, 0, 1.2))], 40 if far else 160, .1, 3), '#3c3a34', 'soil', '#5a5648')
    if not far: [p.leaf(((r.rand() - .5) * 1.8, .1, (r.rand() - .2) * 2.2), (r.rand() - .5, 1.4, r.rand() - .5), (0, .4, 1), .4 + .3 * r.rand(), .06, vary('#4f7a58', r, .2), .85, simple=True) for _ in range(70)]; p.a([ball((.1, .1, .06), (.45, .32, .5), seg=8)], '#e8e0d0', 'smooth').a([cyl(.05, .05, .2, (x, .33, .45), seg=8) for x in (-.55, -.4)], '#fff3d6', 'smooth').a([ball((.035, .07, .035), (x, .49, .45), seg=6) for x in (-.55, -.4)], '#ffb43a', 'glow')
    return p
def wisps(v, far): # tiny glowing toadstools among the leaves
    p = P2(); r = RS(401)
    for i in range(4 if far else 7): a = i * 2.4; q = .16 * i ** .7; h = .22 + r.rand() * .3; w = .1 + r.rand() * .09; x, z = sin(a) * q, cos(a) * q; p.a(tube([(x, 0, z), (x + .03, h, z)], [.03, .02], 5, 2), '#d8d0e8', 'smooth').a(lathe([(0, 0), (w, -.01), (w * .8, w * .5), (0, w * .8)], (x + .03, h, z), seg=7 if far else 12), ['#6affc0', '#c88aff', '#8affa0'][i % 3], 'glow')
    return p
# ------------------------------------------------------------ Rattler Canyon
def ribbed(pts, rad, col, c2, p, far, r, spines=True):
    s = 10 if far else 24; m = 7 if far else 20; g = tube(pts, rad, s, m, tip=True); c = spline(pts, m); V = []
    for i, q in enumerate(g.v): j = min(m, i // s); V.append(tuple(c[min(len(c) - 1, j)] + (q - c[min(len(c) - 1, j)]) * (1 + (.09 if i % 2 else -.06)))) if i < s * (m + 1) else V.append(tuple(q))
    p.a(G(V, g.f, 70), col, 'smooth', c2)
    if spines and not far: [p.leaf(q, (q - c[min(len(c) - 1, i // s)]) + np.array([0, .02, 0]), (0, 1, 0), .13, .018, lin('#f4ecd0'), 1, simple=True) for i, q in enumerate(g.v[:s * m]) if i % 2 and (i // s) % 2]
def saguaro(v, far):
    r = RS(411 + v); p = P2(); a = ('#3f8a48', '#6fb060'); h = (5.2, 4.3, 6.1)[v]; ribbed([(0, -.4, 0), (.04, h * .4, 0), (0, h * .8, .03), (0, h, 0)], [.42, .55, .5, .3], *a, p, far, r); tops = [(0, h, 0)]
    for i, (e, y, L, w) in enumerate([((1, .1), 2.0, 1.9, 1.25), ((-1, -.2), 2.7, 1.5, 1.2), ((.1, 1), 3.2, 1.1, 1.0)][:(2, 1, 3)[v]]): d = unit((e[0], 0, e[1])); b = np.array([0, y, 0]); q = [b, b + d * w * .7 + [0, -.12, 0], b + d * w + [0, .3, 0], b + d * w * 1.02 + [0, L * .7, 0], b + d * w + [0, L, 0]]; ribbed([tuple(x) for x in q], [.3, .33, .35, .33, .2], *a, p, far, r); tops.append(tuple(q[-1]))
    for x, y, z in tops:
        for i in range(3): b = i * 2.1 + v; c = (x + sin(b) * .17, y + .05, z + cos(b) * .17); p.a(ball((.09, .1, .09), c, seg=7), '#ff5f9a', 'smooth'); [p.leaf((c[0], c[1] + .05, c[2]), (sin(u), .8, cos(u)), (0, 1, 0), .16, .1, lin('#ff8ab8'), 1, simple=True) for u in np.arange(0, 6.2, 1.05)]
    return p
def strata(r0, r1, h, seed, cols, far, sq=1., n=9):
    out = []; m = 18 if far else 46
    for i in range(n):
        y0, y1 = h * i / n, h * (i + 1) / n; k = r0 + (r1 - r0) * (i / (n - 1)) ** 1.3; k *= 1 + .035 * sin(i * 2.7 + seed); g = lathe([(0, y0 - .1), (k * 1.05, y0 - .05), (k * 1.03, y0 + (y1 - y0) * .6), (k * (1.0 if i < n - 1 else .9), y1), (0, y1 + (.05 if i < n - 1 else .25))], seg=m, sharp=35); out.append((g.warp(lambda x, y, z: (x * (1 + .22 * vn(x / r0 * 1.4 + seed, y / h * .5, z / r0 * 1.4, 1.3) + .15 * vn(x / r0 * 5 + seed, y / h, z / r0 * 5, 1)), y, z * sq * (1 + .22 * vn(x / r0 * 1.4 + seed, y / h * .5, z / r0 * 1.4, 1.3) + .15 * vn(x / r0 * 5 + seed, y / h, z / r0 * 5, 1)))), cols[i % len(cols)]))
    return out
RED_ = ['#a65430', '#bd6a3c', '#b05a34', '#cf8650', '#b8623a', '#c57442']
def talus(p, r, R, n, far, big=1.):
    for i in range(n // 2 if far else n): a = i * 2.39996; q = R * (.95 + .3 * r.rand()); p.a(rock(big * (.4 + r.rand() * .8), (1, .75, 1), i + 3, 36 if far else 110).at((sin(a) * q, .1, cos(a) * q)), pal(RED_, r), 'rock', '#e0a066')
def mesa(v, far):
    p = P2(); r = RS(421); [p.a(g, c, 'rock') for g, c in strata(4.6, 3.1, 13, 2, RED_, far, .9)]; talus(p, r, 4.6, 14, far); p.a(fuse([ball((2.9, .3, 2.6), (0, 13, 0))], 50 if far else 160, .3, 2), '#b98a4a', 'soil', '#8fa05a')
    if not far: [p.leaf(((r.rand() - .5) * 4, 13.2, (r.rand() - .5) * 3.6), (r.rand() - .5, 1, r.rand() - .5), (0, .5, .5), .5, .07, vary('#9aa050', r), .9, simple=True) for _ in range(60)]
    return p
def saloon(v, far):
    p = P2(); W, D2 = '#a8703c', '#7a4a26'; n = 9 if not far else 1; p.a([box(7, 4.4 / n * .97, 5, (0, 4.4 / n * (i + .5), 0), b=.02) for i in range(n)], W, 'wood', '#c08a52').a(box(7.5, 2.6, .28, (0, 5.4, 2.62), b=.04), '#8a5a30', 'wood', '#a87440').a([box(7.8, .22, .5, (0, 6.75, 2.62), b=.05), box(7.7, .16, .4, (0, 4.15, 2.65), b=.04)], '#e8c98a', 'paint').a(box(5.4, 1.15, .1, (0, 5.4, 2.8), b=.03), '#c93a2a', 'paint').a(text('MOWGLI SALOON', .62, .08, (0, 5.4, 2.88)), '#ffe7a8', 'glow' if not far else 'paint')
    p.a([box(7.9, .16, 2.3, (0, 3.75, 3.75), (.12, 0, 0), b=.03)], D2, 'wood').a([box(7.8, .24, 2.2, (0, .12, 3.7), b=.03)], '#8a6238', 'wood').a([cyl(.1, .12, 3.4, (x, 1.9, 4.65), seg=8) for x in (-3.6, -1.3, 1.3, 3.6)], '#e8c98a', 'paint').a([box(2.1, .1, .1, (x, .95, 4.65), b=.02) for x in (-2.45, 2.45)] + [box(.06, .7, .06, (x + s, .6, 4.65), b=0) for x in (-2.45, 2.45) for s in np.arange(-.9, 1, .3)], '#e8c98a', 'paint')
    p.a([box(.62, 1.5, .08, (e * .36, 1.35, 2.62), (0, e * .3, 0), b=.02) for e in (1, -1)], '#c08a4a', 'wood').a(box(1.5, 2.7, .1, (0, 1.5, 2.5), b=.02), '#ffb85a', 'glow').a([box(1.3, 1.35, .1, (x, 2.2, 2.5), b=.02) for x in (-2.3, 2.3)], '#ffd98a', 'glow').a([box(1.5, .12, .16, (x, y, 2.55), b=.02) for x in (-2.3, 2.3) for y in (1.5, 2.2, 2.9)] + [box(.12, 1.5, .16, (x + e, 2.2, 2.55), b=.02) for x in (-2.3, 2.3) for e in (-.68, 0, .68)], '#e8c98a', 'paint')
    p.a([cyl(1.25, 1.2, 1.9, (5.6, 4.0, 0), seg=14 if far else 26)], '#9a6838', 'wood', '#b8834c').a([torus(1.25, .04, (5.6, y, 0), (H, 0, 0), seg=26, m=5) for y in (3.3, 4.0, 4.7)], '#6f7a89', 'metal').a(cyl(.05, 1.5, .95, (5.6, 5.45, 0), seg=16), D2, 'wood').a([tube([(5.6 + x, 0, z), (5.6 + x * .8, 3.1, z * .8)], .09, 6, 1) for x in (-1, 1) for z in (-1, 1)] + [box(2.0, .1, .1, (5.6, 1.6, z), (0, 0, e * .7), b=0) for z in (-.9, .9) for e in (1, -1)], D2, 'wood')
    if not far: p.a([cyl(.36, .36, .8, (-3.1, .62, 3.4), seg=14, b=.04)], '#8a5a30', 'wood').a([torus(.37, .03, (-3.1, y, 3.4), (H, 0, 0), seg=14, m=4) for y in (.42, .82)], '#6f7a89', 'metal').a(tube([(2.9, .3, 5.4), (2.9, 1.2, 5.4)], .07, 6, 1), D2, 'wood').a(box(2.4, .1, .1, (2, 1.2, 5.4), b=.02), D2, 'wood').a(tube([(1.1, .3, 5.4), (1.1, 1.2, 5.4)], .07, 6, 1), D2, 'wood')
    return p
def tumble(v, far):
    p = P2(); r = RS(431)
    for i in range(9 if far else 34): d = unit(r.randn(3)); e = unit(np.cross(d, r.randn(3))); p.a(tube([tuple(np.array([0, .6, 0]) + (d * cos(t) + e * sin(t)) * .58 * (1 + .06 * r.rand())) for t in np.linspace(0, 3 + r.rand() * 2, 7)], .016, 3 if far else 4, 8 if far else 13), pal(['#b08a4a', '#c8a45e', '#9a7438'], r), 'smooth')
    return p
def skull(v, far):
    p = P2(); s = 9 if far else 16; p.a(fuse([ball((.3, .26, .34), (0, .3, 0)), ball((.17, .15, .36), (0, .2, .45))], 80 if far else 320, .04, 4), '#e8dcc0', 'plaster', '#fff6e0').a([ball((.08, .08, .06), (e * .17, .34, .24), seg=8) for e in (1, -1)], '#3a2a1e', 'smooth').a([tube([(e * .25, .42, -.05), (e * .62, .5, -.05), (e * .95, .8, .05), (e * .92, 1.1, .1)], [.1, .09, .06, .015], 6 if far else 9, 8) for e in (1, -1)], '#cdb88a', 'wood', '#fff0cc'); return p
def pear(v, far):
    p = P2(); r = RS(441)
    for x, y, z, w, a, t in ((0, .45, 0, .42, .2, 0), (.3, 1.0, .05, .36, .5, -.5), (-.32, .95, .02, .34, -.3, .5), (.1, 1.5, .08, .28, .9, .1), (.72, .4, .3, .34, 1.2, -.2), (-.6, .35, -.3, .3, -.9, .3)): p.a(ball((w * .85, w * 1.1, w * .28), (x, y, z), (0, a, t), seg=8 if far else 14), '#5a9a50', 'smooth', '#8abf68').a([ball((.06, .09, .06), (x + sin(t) * -w * .9 + e * .1, y + w * 1.08, z), seg=6) for e in (1, -1)], '#e0306a', 'smooth')
    return p
def wheel(v, far): p = P2(); s = 16 if far else 30; R = (0, .5, .28); C = (0, .72, 0); p.a([torus(.75, .07, seg=s, m=6).at(C, R)] + [tube([(0, 0, 0), (sin(a) * .74, cos(a) * .74, 0)], .035, 5, 1).at(C, R) for a in np.arange(0, 6.2, .7854)] + [cyl(.14, .14, .26, (0, 0, 0), (H, 0, 0), 10).at(C, R)], '#8a5c34', 'wood', '#b08250').a(torus(.82, .025, seg=s, m=5).at(C, R), '#5a5048', 'metal'); return p
# ------------------------------------------------------------ far horizon
def volc(x, z, v): r = math.hypot(x, z); a = math.atan2(x, z); return max(-.05, (1 - r) ** 1.7 * (1.08 + .1 * v) * (1 if r > .09 else .86 + r) + .13 * (ridge(x * 2 + v, z * 2, .3, 1.6, 5) - .95) * (1 - r) ** .6 * min(1, r * 4) + .03 * sin(a * 9 + 3 * vn(x + v, z, 0, 2)) * (1 - r) * r * 4 - .03)
def volcc(p, n, v): r = math.hypot(p[0], p[2]); a = math.atan2(p[0], p[2]); c = lin('#4a3444') * (.7 + .7 * abs(fbm(*p, 6))); q = sin(a * 5 + v * 2 + 2.2 * fbm(p[0], p[2], v, 3)); hot = (q > .955 and r < .5 + .2 * sin(a * 3)) or r < .06; return (lin('#ff6a20'), 0, 1) if hot else (c, 1)
def scoop(x, z, v): h = -.05; [h := max(h, .55 * k * math.sqrt(max(0, 1 - ((x - cx) ** 2 + (z - cz) ** 2) / (w * w))) + (.02 * sin(14 * math.hypot(x - cx, z - cz) / w))) for cx, cz, w, k in ((0, 0, .5, 1.5), (.42, .2, .4, 1.1), (-.42, -.1, .42, 1.2), (.1, -.5, .36, .9), (-.15, .48, .4, 1.0))]; return h - .02
def scoopc(p, n, v): s = .1 * fbm(p[0], p[2], v, 6) + .05 * sin(math.atan2(p[0], p[2]) * 11); t = np.clip((p[1] - .60 + s) * 14, 0, 1); return lin(['#f59ac6', '#9fe0c8', '#f7c88a'][v % 3]) * (.9 + .3 * fbm(*p, 5)) * (1 - t) + lin('#fff8f0') * t, 4
def moonh(x, z, v):
    r = math.hypot(x, z); h = (1 - r) ** 1.3 * (.6 + .5 * fbm(x + v, z, 1, 1.6)) + .1 * (ridge(x + v, z, 2, 1.3, 4) - .9) * (1 - r)
    for i in range(5): a = i * 2.4 + v; q = .22 + .1 * i; d = math.hypot(x - sin(a) * q, z - cos(a) * q) / (.17 - .018 * i); h += .05 * (math.exp(-((d - 1) * 3.2) ** 2) - .9 * max(0, 1 - d)) if d < 2 else 0
    return max(-.05, h - .03)
def moonc(p, n, v): return lin('#9298ab') * (.7 + .5 * abs(fbm(*p, 7))) * (.75 + .35 * n[1]), 4
def fang(x, z, v): r = math.hypot(x, z); k = ridge(x + v * 3, z, .3, 2.2, 6) - .9; return max(-.05, (1 - r) ** 1.5 * .9 + .42 * k * (1 - r) ** .8 * min(1, r * 4 + .3) - .05)
def fangc(p, n, v): return lin('#3a2660') * (.6 + .7 * abs(fbm(*p, 6))) + lin('#5a3f8a') * np.clip(p[1] - .3, 0, 1), 1
def butte(x, z, v):
    h = 0
    for i in range(4): a = i * 2.2 + v * 1.3; q = .3 * (i > 0) + .06 * i; w = .3 - .04 * i; d = math.hypot((x - sin(a) * q) * (1 + .3 * (i % 2)), z - cos(a) * q) / w + .3 * vn(x * 2, z * 2, v + i, 3); t = (1 - .17 * i) * (.82 + .12 * sin(v + i)); h = max(h, t * (1 / (1 + math.exp((d - 1) * 13))) + .18 * max(0, 1 - max(0, d - 1) * 1.1))
    return max(-.05, h + .02 * fbm(x, z, v, 8) - .02)
def buttec(p, n, v): b = p[1] * 15 + .5 * fbm(p[0], p[2], v, 4); k = b % 1; i = int(b) % 6; c = lin(RED_[i]) * (.62 + .45 * min(1, k * 3)); return c * (.8 + .5 * abs(fbm(p[0], p[1] * 4, p[2], 9))), 1
# ------------------------------------------------------------ barriers
def wildwall(kind):
    def fn(v, far):
        p = P2(); W = '#ffffff'; s = 8 if far else 16; r = RS(17)
        if kind == 'lava':
            for i in range(3 if far else 6): z = -1.25 + i * (1.25 if far else .5); p.a(rock(.62 if far else .52, (.95, .95 + .4 * r.rand(), 1), i + 31, 60 if far else 200, .26).at((.12 * sin(i * 2.3), .42, z)), '#5a4a54', 'rock', '#8a7680')
            p.a([tube([(e * .5, .1, z), (e * .53, .5, z + .15), (e * .4, .85, z + .05)], [.02, .05, .02], 5, 4) for e in (1, -1) for z in ((-.7, .55) if not far else (0,))], '#ff6a1c', 'glow')
        elif kind == 'candy':
            n = 12 if far else 34; s = 6 if far else 12; p.a(cyl(.3, .3, 3.02, (0, .82, 0), (H, 0, 0), s), '#ffffff', 'wet').a(tube([(sin(t * 9.4) * .3, .82 + cos(t * 9.4) * .3, -1.5 + 3 * t) for t in np.linspace(0, 1, n)], .12, 5, n, .5), '#ff2f66', 'wet').a(cyl(.17, .2, .9, (0, .3, 0), seg=s), '#fff3e2', 'smooth').a(ball(.42, (0, 1.12, 0), seg=s), '#ffd23a', 'ice').a(lathe([(0, 0), (.42, 0), (.38, .14), (0, .2)], seg=s), '#ff8fc0', 'smooth')
        elif kind == 'moon':
            p.a([cyl(.17, .17, 3.0, (0, y, 0), (H, 0, 0), s) for y in (1.0, .46)], '#e8edf5', 'plaster').a([lathe([(.17, -.14), (.24, -.12), (.24, .12), (.17, .14)], (0, y, z), (H, 0, 0), s) for y in (1.0, .46) for z in (-1.36, 1.36)], '#ff8428', 'paint').a(box(.3, 1.35, .3, (0, .52, 0), b=.05), '#9aa4b4', 'metal').a(box(.34, .14, .34, (0, 1.24, 0), b=.03), '#59e6ff', 'glow').a([box(.06, .08, 1.0, (e * .175, 1.0, z), b=.01) for e in (1, -1) for z in (-.75, .75)], '#59e6ff', 'glow')
        elif kind == 'witch':
            for i in range(6): z = -1.25 + i * .5; h = 1.15 + .28 * sin(i * 2.7); p.a(plate([(-.17, 0), (.17, 0), (.16, h), (0, h + .2), (-.15, h)], .1, (.02 * sin(i * 4), -.05, z), (0, H, .06 * sin(i * 3)), b=.015 if not far else 0), '#6a5444', 'wood', '#94785e')
            p.a([box(.09, .15, 3.0, (-.12, y, 0), (.02 * e, 0, 0), b=.02) for y, e in ((.88, 1), (.36, -1))], '#7a6250', 'wood', '#a08468')
            if not far: p.a([ball(.03, (.08, y, -1.25 + i * .5), seg=5) for i in range(6) for y in (.88, .36)], '#4a4a56', 'metal')
        else:
            p.a([tube([(0, y + .03 * k, -1.52), (.02, y - .02 * k, 0), (0, y + .02 * k, 1.52)], .13, s, 3 if far else 7, tip=False) for y, k in ((1.02, 1), (.5, -1))], '#9a6a3e', 'bark', '#c49460').a(cyl(.17, .2, 1.75, (-.16, .62, 0), seg=s, b=.04), '#8a5a34', 'bark', '#b88654').a([torus(.24, .03, (-.06, y, 0), (.2, H, 0), seg=14, m=5) for y in (1.02, .5)] if not far else [box(.01, .01, .01)], '#d9c08a', 'cloth')
        return p
    return fn
# ------------------------------------------------------------ one big thing to steer by in every world (40 across the middle)
def mvolcano(v, far):
    p = P2(); g, f = cone(40, 50, 8.6, 11, 16 if far else 46, 40 if far else 120, 5); p.a(g, '#33262e', 'rock', '#5e4a54'); p.a(lathe([(0, 46), (6.6, 46)], seg=24), '#ffb640', 'glow'); streams(p, f, 50, 8, 2.6, far, 14, 1, .02); return p
def mcake(v, far):
    p = P2(); s = 34 if far else 72; cs = [('#ff9ccc', '#fff6ea'), ('#fff0dc', '#ff7ab4'), ('#a4ecd4', '#fff6ea'), ('#ffe08a', '#ff9ccc')]; y = 0
    for i, (c, d) in enumerate(cs):
        R = 34 - i * 8; h = 10.4; p.a(lathe([(0, y), (R, y), (R, y + h - .8), (R - .8, y + h), (0, y + h)], seg=s), c, 'plaster')
        n = 30 - i * 5; p.a([ball((2.0, 1.7, 2.0), (sin(j / n * 2 * pi) * R, y + .9, cos(j / n * 2 * pi) * R), seg=7 if far else 11) for j in range(n)], d, 'snow'); drip = []
        for j in range(n * 2): a = j / n * pi; L = 1.6 + 2.4 * abs(sin(j * 2.7)); drip.append(tube([(sin(a) * (R + .1), y + h - .2, cos(a) * (R + .1)), (sin(a) * (R + .35), y + h - L * .6, cos(a) * (R + .35)), (sin(a) * (R + .3), y + h - L, cos(a) * (R + .3))], [1.0, .8, .75], 6, 3 if far else 5, .7))
        p.a(drip, d, 'wet').a(lathe([(R - 2.6, y + h - .1), (R + .4, y + h - .5), (R + .3, y + h + .25), (R - 1, y + h + .7), (R - 2.6, y + h + .4)], seg=s), d, 'wet'); m = n // 2; p.a([ball(1.5, (sin(j / m * 2 * pi + .1) * (R - 2), y + h + 1.4, cos(j / m * 2 * pi + .1) * (R - 2)), seg=8 if far else 14) for j in range(m) if j % 2 == 0], '#e01838', 'wet')
        p.a([ball((1.0, 1.0, .5), (sin(j / m * 2 * pi) * R, y + h * .42, cos(j / m * 2 * pi) * R), (0, j / m * 2 * pi, 0), seg=9) for j in range(m)], ['#3fb0ff', '#ffd23a', '#ff5f8a', '#8a5cf0'][i], 'ice'); y += h
    for i in range(5): a = i * 1.2566; x, z = sin(a) * 6, cos(a) * 6; p.a(cyl(.85, .85, 8, (x, y + 4, z), seg=12), '#ffffff', 'smooth').a(tube([(x + sin(t * 25) * .88, y + 8 * t, z + cos(t * 25) * .88) for t in np.linspace(0, 1, 40)], .28, 5, 24 if far else 40, .5), ['#3fd0ff', '#ff4f9a'][i % 2], 'smooth').a(tube([(x, y + 8.2, z), (x + .1, y + 9.6, z), (x, y + 11.6, z)], [.7, 1.0, .05], 10, 8), '#ffc23a', 'glow', '#fff3b0')
    return p
def mrocket(v, far):
    p = P2(); s = 22 if far else 48; p.a(lathe([(0, 0), (24, 0), (24, 1.4), (22, 2.4), (0, 2.4)], seg=s), '#c3ccd8', 'metal').a(lathe([(17, 2.4), (18, 2.4), (18, 2.7), (17, 2.7)], seg=s), '#ff8428', 'paint').a([box(1.2, .2, 3, (sin(a) * 20.5, 2.5, cos(a) * 20.5), (0, a, 0), b=.02) for a in np.arange(0, 6.2, .3927)], '#59e6ff', 'glow'); y = 7
    p.a(lathe([(0, y), (3.6, y), (5.2, y + 5), (6.0, y + 14), (5.9, y + 24), (5.0, y + 34), (3.3, y + 43), (1.2, y + 50), (.35, y + 53), (0, y + 53.4)], seg=s), '#f2f5fb', 'paint').a(lathe([(5.12, y + 33.6), (3.38, y + 43), (1.26, y + 50), (.42, y + 53.2), (0, y + 53.6)][::1], seg=s), '#e03a2a', 'paint').a([lathe([(q, y + h - .7), (q + .12, y + h - .7), (q + .12, y + h + .7), (q, y + h + .7)], seg=s) for q, h in ((6.0, 16), (5.95, 21))], '#e03a2a', 'paint').a(lathe([(2.2, y - 3.4), (3.6, y - 3.2), (2.6, y), (0, y)], seg=s), '#4a5262', 'metal').a(lathe([(0, y - 3), (2.3, y - 3)], seg=16), '#7fd8ff', 'glow')
    p.a([cyl(1.7, 1.7, .5, (0, y + h, q), (H, 0, 0), 24) for h, q in ((29, 5.4), (23.6, 5.95))], '#8fe8ff', 'glow').a([torus(1.8, .36, (0, y + h, q + .15), seg=26, m=8) for h, q in ((29, 5.4), (23.6, 5.95))], '#ffb428', 'brass').a(text('MK', 4.4, .3, (0, y + 11, 6.0)), '#2f6fe0', 'paint')
    for i in range(4): a = i * H + .785; p.a(plate([(0, 0), (6.6, -6.6), (7.2, -6.4), (6.6, 1.2), (4, 6.6), (.4, 13)], .9, (sin(a) * 4.9, y + 1, cos(a) * 4.9), (0, a - H, 0), b=.2 if not far else 0), '#e03a2a', 'paint')
    X = 14.5
    for h in range(9 if not far else 5): k = 5.6 if not far else 10; p.a([box(.45, k, .45, (X + e * 2, 2.4 + k * (h + .5), z), b=.04) for e in (1, -1) for z in (-2, 2)] + [box(4.4, .35, .35, (X, 2.4 + k * (h + 1), z), b=0) for z in (-2, 2)] + [box(.25, k * 1.18, .25, (X, 2.4 + k * (h + .5), z), (0, 0, .62 * (1 if h % 2 else -1)), b=0) for z in (-2, 2)] + [box(.35, .35, 4.4, (X + e * 2, 2.4 + k * (h + 1), 0), b=0) for e in (1, -1)], '#e8762a' if h % 2 else '#9aa4b4', 'metal')
    p.a([box(8, .8, 1.8, (10.2, h, 0), b=.1) for h in (24, 38)], '#9aa4b4', 'metal').a([ball(.7, (X, 54, 0), seg=10)], '#ff4030', 'glow'); return p
def mcastle(v, far):
    p = P2(); r = RS(451); S = '#5a5074'; S2 = '#8078a0'; RF = '#342850'; g, _ = cone(38, 9, 17, 5, 7 if far else 14, 30 if far else 64, .1); p.a(g, '#2f4038', 'soil', '#4f6a54').a(cyl(16.5, 17, 2, (0, 8, 0), seg=30), '#3a4a40', 'soil')
    def tw(x, z, R, h, lean=0):
        s = 14 if far else 30; p.a(lathe([(0, 0), (R * 1.15, 0), (R * 1.05, 2), (R, 4), (R * .97, h - 2), (R * 1.22, h - .6), (R * 1.22, h + 1.4), (0, h + 1.4)], (x, 8, z), seg=s), S, 'block', S2).a([box(R * .42, 1.5, .8, (x + sin(a) * R * 1.12, 8 + h + 2, z + cos(a) * R * 1.12), (0, a, 0), b=.06 if not far else 0) for a in np.arange(0, 6.2, .628)], S2, 'block').a(lathe([(0, 0), (R * 1.42, -.6), (R * 1.36, .2), (R * .74, R * 1.5), (R * .3, R * 3.1), (0, R * 4.1)], (x, 8 + h + 1.4, z), (0, 0, lean), s), RF, 'tile', '#54407c').a([cyl(.09, .09, 3, (x - lean * R * 4, 8 + h + 1.4 + R * 4.6, z), seg=6)], '#c9a14a', 'brass').a(plate([(0, 0), (2.8, .7), (0, 1.4)], .08, (x - lean * R * 4, 8 + h + 1.6 + R * 4.9, z), b=0), '#a83fe0', 'cloth')
        for i in range(int(h / 6) * 3): a = i * 2.1 + x; y = 5 + (i / 3) * 5.4; p.a(plate([(-.75, 0), (.75, 0), (.75, 1.7), (0, 2.7), (-.75, 1.7)], .5, (x + sin(a) * R * .99, 8 + y, z + cos(a) * R * .99), (0, a, 0), b=0), pal(['#ffc23a', '#ffa82a', '#b8ff6a'], r), 'glow')
    p.a(box(24, 17, 16, (0, 16, 0), b=.2), S, 'block', S2).a([box(1.5, 1.7, 1.2, (-11 + i * 2.75, 25.4, z), b=.08 if not far else 0) for i in range(9) for z in (-7.6, 7.6)], S2, 'block').a([G([(-12.6, 24.5, -7), (12.6, 24.5, -7), (12.6, 24.5, 7), (-12.6, 24.5, 7), (-9, 33, 0), (9, 33, 0)], [(3, 2, 5, 4), (1, 0, 4, 5), (2, 1, 5), (0, 3, 4)], 20)], RF, 'tile', '#54407c')
    p.a([plate([(-1.2, 0), (1.2, 0), (1.2, 3), (0, 4.6), (-1.2, 3)], .5, (x, y, q * 8.05), (0, 0 if q > 0 else pi, 0), b=0) for x in (-7.5, -3.8, 3.8, 7.5) for y in (11, 18) for q in (1, -1)], '#ffc23a', 'glow').a([plate([(-2.4, 0), (2.4, 0), (2.4, 4.6), (0, 7.4), (-2.4, 4.6)], .5, (0, 8.6, q * 8.1), (0, 0 if q > 0 else pi, 0), b=0) for q in (1, -1)], '#4a2f22', 'wood').a([torus(3, .5, (0, 13.6, q * 8.1), arc=pi, seg=16, m=6) for q in (1, -1)], S2, 'block')
    tw(-13, 7, 4.4, 25, .04); tw(13, -4, 5.2, 36, -.05); tw(7, 10, 3.2, 19, .08); tw(-10, -8, 3.6, 30, -.03); return p
def mbutte(v, far):
    p = P2(); r = RS(461)
    for x, z, R, h, sd in ((0, 0, 21, 45, 1), (17, 12, 12, 30, 2), (-17, 9, 11, 36, 3), (6, -19, 9, 24, 4)): [p.a(g.at((x, 0, z)), c, 'rock') for g, c in strata(R, R * .66, h, sd, RED_, far, 1, 11)]; q = R * 1.02; [p.a(rock(1.2 + r.rand() * 2.2, (1, .8, 1), i + 3, 40 if far else 120).at((x + sin(i * 2.4) * q * 1.08, .6, z + cos(i * 2.4) * q * 1.08)), pal(RED_, r), 'rock', '#e0a066') for i in range(8 if far else 16)]
    return p
# ------------------------------------------------------------ the parts of a course that have rules of their own
def ringg(v, far):
    p = P2(); s = 26 if far else 60; p.a(torus(2.45, .24, seg=s, m=8 if far else 12), '#f0a818', 'brass').a([torus(2.45, .1, (0, 0, z), seg=s, m=6) for z in (.22, -.22)], '#ffd84a', 'glow').a(torus(2.18, .07, seg=s, m=6), '#fff0a0', 'glow').a([star(.34, .16, (sin(a) * 2.45, cos(a) * 2.45, 0), (0, 0, -a)) for a in np.arange(0, 6.2, .7854)], '#fff6cc', 'glow'); return p
def ventrim(v, far):
    p = P2(); r = RS(471); [p.a(rock(.4 + .16 * r.rand(), (1, .62, 1), i + 41, 40 if far else 130).at((sin(i * .4488) * 1.95, .04, cos(i * .4488) * 1.95), (0, i, 0)), '#3a2d35', 'rock', '#6a555f') for i in range(14)]; p.a(torus(1.78, .07, (0, .07, 0), (H, 0, 0), seg=30, m=5), '#8a7078', 'metal'); return p
def jelly(v, far):
    c, d = [('#3fcf62', '#a8ffb8'), ('#ff8a2a', '#ffd08a'), ('#a052f0', '#e0b8ff')][v]; m = 36 if far else 72; V = []; F = []; n = 6 if far else 14 # a moulded jelly: eight flutes and a dimple on top
    for i in range(n + 1):
        t = i / n * H; q = cos(t) ** .7 * 2.3; y = sin(t) * .98 - .12 * max(0, (t - 1.2) / .37) ** 2
        for j in range(m): a = j / m * 2 * pi; k = 1 + .055 * cos(a * 12) * cos(t) ** .5; V.append((sin(a) * q * k, y, cos(a) * q * k))
    for i in range(n):
        for j in range(m): F.append((i * m + j, i * m + (j + 1) % m, i * m + m + (j + 1) % m, i * m + m + j))
    p = P2(); p.a(G(V, F, 180), c, 'wet', d).a(torus(2.42, .16, (0, .06, 0), (H, 0, 0), seg=m, m=7), '#ffffff', 'snow').a(lathe([(0, .82), (.42, .84), (.5, .9), (.3, 1.05), (0, 1.1)], seg=16), '#fff8f0', 'smooth').a(ball(.17, (0, 1.2, 0), seg=10), '#e01838', 'wet'); return p
def gate(v, far):
    p = P2(); r = RS(481); c = [('#54406e', '#8a6ab0'), ('#3a5a4a', '#6aa080')][v]; n = 22
    for k in range(3): p.a(tube([(sin(t) * (2.6 + .12 * sin(t * 7 + k * 2.1)), cos(t) * (2.6 + .12 * cos(t * 7 + k * 2.1)), .2 * sin(t * 9 + k * 2.1)) for t in np.linspace(0, 2 * pi, 40)], .17, 6 if far else 9, 36 if far else 80, tip=False), c[0], 'bark', c[1])
    for i in range(n): a = i / n * 2 * pi; d = np.array([sin(a), cos(a), 0]); p.a(tube([tuple(d * 2.6), tuple(d * (3 + .3 * r.rand()) + [0, 0, .3 * (r.rand() - .5)])], [.09, .01], 5, 2), c[0], 'bark')
    p.a([lathe([(0, -.24), (.17, 0), (0, .34)], (sin(a) * 2.62, cos(a) * 2.62, .28), (0, 0, -a), 6, 15) for a in np.arange(.3, 6.4, 1.0472)], ['#e0a0ff', '#8affc0'][v], 'glow'); return p
def train(v, far): # nose at z = 0, everything trails behind
    p = P2(); s = 14 if far else 34; R, K, B = '#c4202a', '#23262f', '#e8b93a'; p.a(cyl(1.15, 1.15, 5, (0, 2.1, -3.4), (H, 0, 0), s), K, 'paint').a([cyl(1.22, 1.22, .5, (0, 2.1, -1.1), (H, 0, 0), s, .08)], R, 'paint').a([torus(1.16, .05, (0, 2.1, z), seg=s, m=6) for z in (-1.9, -3.1, -4.3, -5.5)] + [cyl(.55, .55, .16, (0, 2.1, -.8), (H, 0, 0), s, .04), torus(.9, .06, (0, 2.1, -.84), seg=s, m=6)], B, 'brass').a(text('MK', .55, .06, (0, 2.1, -.7)), R, 'paint')
    p.a(lathe([(0, 3.1), (.34, 3.1), (.32, 4.1), (.46, 4.3), (.82, 4.85), (.86, 5.0), (.7, 5.02), (.4, 4.6), (0, 4.5)], (0, 0, -1.9), seg=s), K, 'paint').a(torus(.84, .06, (0, 4.95, -1.9), (H, 0, 0), seg=s, m=6), B, 'brass').a([lathe([(0, 3.1), (.5, 3.1), (.52, 3.3), (.42, 3.6), (.2, 3.78), (0, 3.8)], (0, 0, z), seg=s // 2) for z in (-3.3, -4.6)], B, 'brass').a([box(.06, .5, .06, (.35, 4.0, -4.0), b=0)], B, 'brass').a(ball((.24, .22, .24), (.35, 3.75, -4.0), seg=12), B, 'brass')
    p.a([box(2.9, 1.5, 2.3, (0, 1.9, -6.8), b=.1), box(2.6, .5, 7.6, (0, .95, -4.4), b=.08)] + [box(.2, 1.7, .2, (x, 3.45, z), b=.03) for x in (-1.35, 1.35) for z in (-5.75, -6.8, -7.85)], R, 'paint').a(box(2.7, 1.3, 2.1, (0, 3.35, -6.8), b=.02), '#ffd98a', 'glow').a(lathe([(0, .5), (1.3, .36), (1.75, .1), (1.8, 0), (0, 0)], seg=4) if 0 else box(3.4, .2, 3.0, (0, 4.4, -6.8), b=.08), K, 'paint').a(box(3.2, .06, 2.8, (0, 4.54, -6.8), b=.02), R, 'paint')
    p.a([lathe([(0, 0), (.34, 0), (.4, .3), (.38, .5), (0, .5)], (0, 3.55, -1.0), (H, 0, 0), s // 2)], B, 'brass').a(cyl(.32, .32, .06, (0, 3.55, -.48), (H, 0, 0), 16), '#fff6d0', 'glow').a([box(.12, .16, 1.7, (i * .3, .55, -.35), (.62, i * .13, 0), b=.03) for i in range(-4, 5)] + [box(2.8, .2, .2, (0, .22, .22), b=.04)], B, 'metal')
    for e in (1, -1):
        for z in (-2.0, -3.7, -5.4): p.a([torus(.66, .1, (e * 1.27, .78, z), (0, H, 0), seg=s, m=6)] + [tube([(e * 1.27, .78, z), (e * 1.27, .78 + sin(a) * .62, z + cos(a) * .62)], .045, 5, 1) for a in np.arange(.2, 6.4, .7854)] + [cyl(.17, .17, .26, (e * 1.29, .78, z), (0, 0, H), 10)], R, 'metal')
        p.a([box(.09, .16, 3.8, (e * 1.44, .72, -3.7), b=.03), box(.09, .12, 1.6, (e * 1.44, .95, -1.4), (.12, 0, 0), b=.03)] + [cyl(.3, .3, .9, (e * 1.3, 1.05, -.95), (H, 0, 0), 14, .04)], '#c3ccd8', 'chrome')
        p.a([tube([(e * 1.18, 2.6, -1.2), (e * 1.2, 2.6, -5.6)], .04, 5, 1)], B, 'brass')
    for z, c, d in ((-11.4, '#2a6fd0', '#6aa8f0'), (-17.6, '#36904a', '#7ac88a')):
        p.a([box(2.8, 1.25, 5.4, (0, 1.55, z), b=.08)] + [box(2.8, .3, 5.4, (0, 3.0, z), b=.05)] + [box(2.8, 1.1, .22, (0, 2.4, z - 2.55 + i * 1.275), b=.03) for i in range(5)], c, 'paint').a([box(2.84, .1, 5.44, (0, y, z), b=.02) for y in (1.2, 2.05)], '#ffe7a8', 'paint').a(box(2.6, .9, 5.2, (0, 2.4, z), b=.02), '#ffd98a', 'glow').a(modded(lathe([(1.62, -2.95), (1.62, 2.95)], seg=6), ) if 0 else [box(3.1, .2, 5.9, (0, 3.24, z), b=.06), box(2.3, .24, 5.6, (0, 3.42, z), b=.09)], '#fff0cf', 'paint').a([box(.5, .24, .9, (0, .85, z + 3.05), b=.04), box(2.4, .28, 5.2, (0, .82, z), b=.05)], K, 'metal')
        for e in (1, -1): p.a([cyl(.55, .55, .2, (e * 1.18, .62, z + q), (0, 0, H), s // 2, .04) for q in (-1.9, -.7, .7, 1.9)], '#4a4e58', 'metal').a([cyl(.2, .2, .26, (e * 1.2, .62, z + q), (0, 0, H), 10) for q in (-1.9, -.7, .7, 1.9)], B, 'brass')
    if not far: [p.a(q, c, 'cloth') for q, c in ((ball((.24, .22, .22), (.55, 3.3, -6.0), seg=12), '#f0c096'), (lathe([(0, 0), (.3, 0), (.3, .16), (.24, .22), (0, .24)], (.55, 3.45, -6.0), seg=12), '#2f5fd0'))]
    return p
def crossing(v, far):
    p = P2(); s = 8 if far else 14; p.a(cyl(.13, .16, 4.5, (0, 2.25, 0), seg=s), '#f4f1ea', 'paint').a([cyl(.17, .17, .3, (0, y, 0), seg=s) for y in (.9, 1.7)], '#d8322c', 'paint').a(lathe([(0, 0), (.42, 0), (.38, .2), (0, .24)], seg=s), '#6f7a89', 'block').a([box(2.9, .44, .1, (0, 4.35, .08 * k), (0, 0, k * .7), b=.03) for k in (1, -1)], '#ffffff', 'paint').a([box(.8, .3, .11, (0, 4.35, .08 * k), (0, 0, k * .7), b=.02) for k in (1, -1)], '#d8322c', 'paint').a(box(2.0, .26, .2, (0, 3.05, 0), b=.05), '#22262e', 'metal').a([cyl(.5, .5, .08, (e * .75, 3.05, .1), (H, 0, 0), s * 2) for e in (1, -1)], '#15181e', 'paint').a([lathe([(.36, 0), (.42, 0), (.44, .4), (.38, .4)], (e * .75, 3.05, .16), (H, 0, 0), s, 40) for e in (1, -1)], '#15181e', 'paint').a(ball((.24, .16, .24), (0, 4.95, 0), seg=s), '#e8b93a', 'brass'); return p
def portal(v, far): # a timbered tunnel mouth in a red cliff: the opening looks along +z
    p = P2(); r = RS(491); [p.a(g.at((e * 8.4, -2, -4)), c, 'rock') for e, sd in ((1, 3), (-1, 5)) for g, c in strata(6.4, 4.9, 17, sd, RED_, far, 1, 8)]; [p.a(g.at((0, 7.6, -7)), c, 'rock') for g, c in strata(8.4, 6.2, 9.5, 7, RED_[2:] + RED_[:2], far, .8, 5)]
    p.a([box(1.0, 7.6, 1.2, (e * 3.4, 3.1, .3), (0, 0, e * .03), b=.06) for e in (1, -1)] + [box(9.0, 1.1, 1.4, (0, 7.2, .3), b=.07), box(.7, 2.8, .7, (-2.6, 6.1, .5), (0, 0, .75), b=.05), box(.7, 2.8, .7, (2.6, 6.1, .5), (0, 0, -.75), b=.05)], '#7a4e2a', 'wood', '#a87440').a(box(6.4, 7.4, .4, (0, 3.2, -1.2), b=0), '#0a0706', 'soil').a(text('GOLD RUSH', .7, .08, (0, 7.2, 1.03)), '#ffe08a', 'paint').a([box(.34, .5, .34, (e * 3.4, 5.4, 1.1), b=.04) for e in (1, -1)], '#ffc25a', 'glow').a([box(.44, .08, .44, (e * 3.4, y, 1.1), b=.02) for e in (1, -1) for y in (5.12, 5.7)], '#4a3a2a', 'metal'); [p.a(rock(.5 + r.rand() * .9, (1, .8, 1), i, 40 if far else 120).at(((4.4 + r.rand() * 4) * (1 if i % 2 else -1), .1, 1.6 + r.rand() * 2.2)), pal(RED_, r), 'rock', '#e0a066') for i in range(12)]; return p
def rails_(v, far): # eight metres of track along z
    p = P2(); r = RS(501); p.a([box(3.4, .2, .52, (0, 0, -3.5 + i), (0, (r.rand() - .5) * .06, 0), b=.03 if not far else 0) for i in range(8)], '#6a4628', 'wood', '#8a6440').a([box(.1, .14, 8.02, (e * 1.05, .2, 0), b=0) for e in (1, -1)], '#aab2bd', 'metal').a([box(.24, .05, 8.02, (e * 1.05, y, 0), b=0) for e in (1, -1) for y in (.14, .28)], '#c8d0da', 'chrome')
    if not far: p.a([box(.16, .1, .2, (e * 1.05 + q * .16, .13, -3.5 + i), b=0) for i in range(8) for e in (1, -1) for q in (1, -1)], '#6f6a66', 'metal')
    return p
def deck(v, far): p = P2(); p.a([box(.1, .05, 8.02, (e * 1.05, .02, 0), b=0) for e in (1, -1)], '#c8d0da', 'chrome').a([box(.62, .035, 8.02, (x, .012, 0), b=0) for x in (-1.6, -.62, 0, .62, 1.6)], '#7a5230', 'wood', '#a07446'); return p # flat pieces where the road crosses
# ------------------------------------------------------------ gadgets
def hand(v, far):
    p = P2(); C = '#ff4fa8'; p.a(fuse([ball((.6, .3, .62), (0, 0, .1)), cyl(.24, .32, .7, (0, 0, -.55), (H, 0, 0), 14)] + [tube([(sin((i - 1.5) * .3) * .5, 0, .4), (sin((i - 1.5) * .3) * .95, .05, cos((i - 1.5) * .3) * .98), (sin((i - 1.5) * .34) * 1.32, -.08, cos((i - 1.5) * .34) * 1.34)], [.19, .17, .15], 10, 6) for i in range(4)] + [tube([(.35, 0, -.05), (.8, .02, .15), (1.05, -.05, .5)], [.2, .18, .15], 10, 6)], 260 if far else 1300, .03, 5), C, 'wet', '#ff8cc8').a(torus(.36, .1, (0, 0, -.85), seg=18, m=7), '#ffd23a', 'smooth'); return p
def lid(v, far):
    p = P2(); s = 18 if far else 40; p.a(lathe([(0, .26), (.3, .29), (.36, .22), (.6, .19), (.66, .12), (.86, .06), (.94, -.04), (.94, -.14), (.88, -.14), (.86, -.04), (0, .14)], seg=s), '#c9d3dd', 'chrome').a([torus(q, .025, (0, y, 0), (H, 0, 0), seg=s, m=5) for q, y in ((.48, .215), (.76, .1))], '#aab4c2', 'metal').a(torus(.24, .065, (0, .28, 0), arc=pi, seg=14, m=8), '#e8432e', 'paint').a(torus(.93, .055, (0, -.09, 0), (H, 0, 0), seg=s, m=6), '#e8432e', 'paint'); return p.join(p, (0, 0, 0)) if 0 else p
def pogo(v, far):
    p = P2(); n = 40 if far else 120; p.a(tube([(sin(t * 12 * pi) * .42, -.1 - t * .92, cos(t * 12 * pi) * .42) for t in np.linspace(0, 1, n)], .07, 5 if far else 8, n, tip=False), '#d5dde6', 'chrome').a([cyl(.46, .46, .12, (0, -.03, 0), seg=20, b=.03)], '#f5b81f', 'paint').a(lathe([(0, -1.02), (.5, -1.02), (.58, -1.1), (.58, -1.2), (.3, -1.3), (0, -1.32)][::-1], seg=22), '#e8432e', 'smooth'); return p
def vacc(v, far):
    p = P2(); s = 12 if far else 26; p.a(lathe([(0, -.95), (.3, -.95), (.4, -.86), (.46, -.6), (.46, -.1), (.36, .2), (.2, .34), (0, .36)], (.95, 1.1, 0), (H, 0, 0), s), '#e8432e', 'paint').a([torus(.465, .04, (.95, 1.1, z), seg=s, m=6) for z in (-.6, -.12)], '#ffd23a', 'paint').a(lathe([(0, -1.02), (.24, -1.02), (.3, -.92), (0, -.9)], (.95, 1.1, 0), (H, 0, 0), s), '#2b3440', 'smooth').a(ball((.1, .1, .05), (1.32, 1.36, -.2), seg=10), '#8be04e', 'glow').a(torus(.24, .05, (.95, 1.5, -.35), (0, H, 0), arc=pi, seg=12, m=7), '#2b3440', 'smooth'); f = lambda t: (.95, 1.1 + sin(t * 3) * .2, .3 + t * 1.15); p.a(tube([f(t) for t in np.linspace(0, 1, 8)], .17, s // 2, 16, tip=False), '#39434f', 'smooth').a([torus(.185, .035, f(t), seg=s // 2 * 2, m=5) for t in np.linspace(.04, .96, 5 if far else 13)], '#6a7684', 'smooth').a(shell(lathe([(.17, 1.42), (.22, 1.6), (.5, 1.95), (.56, 2.05)], (.95, 1.14, 0), (H, 0, 0), s), .04), '#f5b81f', 'paint'); return p
LV = ('#352a32', '#5c4b55'); CD = ('#ff9cc8', '#ffe0ee'); MN = ('#858b9e', '#b0b6c6'); WT = ('#5a5670', '#8a86a4'); CN = ('#b85c30', '#e09a5e')
J.update({'lava.0': (basalt, 3), 'lava.1': (burnt, 2), 'lava.2': (vent, 1), 'lava.a': (rocks(*LV), 3), 'lava.b': (fissure, 1), 'lava.c': (logs('#211a1f', '#4a3d42', '#5a4c52', 'ash'), 1),
     'candy.0': (lolly, 3), 'candy.1': (gumdrop, 2), 'candy.2': (cane, 1), 'candy.3': (cupcake, 1), 'candy.a': (rocks(*CD), 3), 'candy.b': (sweets, 3), 'candy.c': (syrup, 1), 'candy.d': (flowers(['#ff5f9a', '#ffe14a', '#3fd0ff']), 1),
     'moon.0': (rocks(*MN), 3), 'moon.1': (crystal, 2), 'moon.2': (dome, 1), 'moon.3': (dish, 1), 'moon.a': (rocks(*MN), 3), 'moon.b': (crater, 1), 'moon.c': (beacon, 1),
     'witch.0': (spook, 2), 'witch.1': (toad, 2), 'witch.2': (jack, 2), 'witch.3': (grave, 2), 'witch.a': (rocks(*WT, mossy='#4f7a5a'), 3), 'witch.b': (fern, 1), 'witch.c': (flowers(['#c88aff', '#8affc0', '#ff8ad8']), 1), 'witch.d': (wisps, 1), 'witch.lamp': (lantern, 1),
     'canyon.0': (saguaro, 3), 'canyon.1': (rocks(*CN), 3), 'canyon.2': (mesa, 1), 'canyon.3': (saloon, 1), 'canyon.a': (rocks(*CN), 3), 'canyon.b': (tumble, 1), 'canyon.c': (skull, 1), 'canyon.d': (pear, 1), 'canyon.e': (wheel, 1),
     'ridge.lava': (peak(volc, volcc), 3), 'ridge.candy': (peak(scoop, scoopc), 3), 'ridge.moon': (peak(moonh, moonc), 3), 'ridge.witch': (peak(fang, fangc), 3), 'ridge.canyon': (peak(butte, buttec), 3),
     **{f'wall.{t}': (wildwall(t), 1) for t in ('lava', 'candy', 'moon', 'witch', 'canyon')}, 'mark.lava': (mvolcano, 1), 'mark.candy': (mcake, 1), 'mark.moon': (mrocket, 1), 'mark.witch': (mcastle, 1), 'mark.canyon': (mbutte, 1),
     'ft.ring': (ringg, 1), 'ft.vent': (ventrim, 1), 'ft.jelly': (jelly, 3), 'ft.gate': (gate, 2), 'ft.train': (train, 1), 'ft.crossing': (crossing, 1), 'ft.portal': (portal, 1), 'ft.rails': (rails_, 1), 'ft.deck': (deck, 1), 'gd.hand': (hand, 1), 'gd.lid': (lid, 1), 'gd.pogo': (pogo, 1), 'gd.vac': (vacc, 1)})
