"""The six newest rebuilt courses: a cog to drive through, a stamping press, a cake as high as a hill, the head of a mine, the coils of a dragon, a lighthouse, a wreck and a crooked castle.
Names si.*, read by scenery.py. Everything stands on the road at y = 0 and looks along +z, towards whoever is coming."""
def gearring(R0, R1, n, d, tooth): # a ring with teeth all round it, flat in x and y
    pts = []
    for i in range(n):
        a = i / n * 2 * pi; w = 2 * pi / n
        for q, r in ((-.32, R1 - tooth), (-.2, R1), (.2, R1), (.32, R1 - tooth)): pts.append((sin(a + q * w) * r, cos(a + q * w) * r))
    out = plate(pts, d, b=.25, seg=2); hole = cyl(R0, R0, d * 3, (0, 0, 0), (H, 0, 0), seg=64); return cut(out, hole)
def scog(v, far): # 0 the great wheel, turning about its middle: 17 clear inside. 1 the smaller one that drives it. 2 the two piers they hang between
    p = P2(); B, B2, I = '#d8932e', '#ffd98a', '#5a6678'
    if v == 0:
        p.a(gearring(17, 24, 26 if not far else 26, 3.2, 2.2), B, 'brass', B2).a([torus(17.4, .5, (0, 0, z), seg=60, m=8) for z in (-1.7, 1.7)], '#e8432e', 'paint').a([cyl(.7, .7, 3.7, (sin(a) * 19.4, cos(a) * 19.4, 0), (H, 0, 0), seg=10) for a in np.arange(0, 6.2, 6.283 / 13)], '#8a5a1a', 'metal'); return p
    if v == 1: return p.a(gearring(2.2, 8.4, 11, 3.0, 2.0), '#c3ccd8', 'metal', '#eef2f6').a([cut(cyl(5.4, 5.4, 3.3, (0, 0, 0), (H, 0, 0), seg=40), cyl(4.4, 4.4, 9, (0, 0, 0), (H, 0, 0), seg=40))], '#2f7de0', 'paint').a(cyl(1.6, 1.6, 5, (0, 0, 0), (H, 0, 0), seg=20), I, 'metal')
    for e in (-1, 1): p.a([box(4.2, 34, 5.4, (e * 28.4, 15, 0), b=.3, seg=2), box(5.6, 2.2, 7, (e * 28.4, .4, 0), b=.3), box(5.2, 1.4, 6.4, (e * 28.4, 32.4, 0), b=.25)], I, 'metal', '#8d9bb4').a([box(.5, 28, .4, (e * 28.4 + x, 16, 2.8), b=.08) for x in (-1.2, 1.2)], '#e8432e', 'paint').a([ball(.55, (e * 28.4, 4 + i * 4, 3.0), seg=10) for i in range(7)], '#ffd98a', 'glow')
    return p.a(box(62, 2.6, 3.4, (0, 34, 0), b=.3, seg=2), I, 'metal', '#8d9bb4').a([box(3.2, .5, .3, (x, 34, 1.8), (0, 0, .7), b=.05) for x in range(-26, 27, 4)], '#ffd21f', 'glow')
def spress(v, far): # 0 the stamp and its rod, foot at y = 0. 1 the beam it comes down out of, 34 wide
    p = P2()
    if v == 1: p.a(box(34, 2.6, 4.2, (0, 0, 0), b=.25, seg=2), '#4a566a', 'metal', '#7a889c').a([box(3.4, 20, 4.6, (e * 17.6, -7.2, 0), b=.25, seg=2) for e in (-1, 1)], '#4a566a', 'metal', '#7a889c').a([box(2.2, .5, .2, (x, 0, 2.14), (0, 0, .7), b=.04) for x in range(-15, 16, 3)], '#ffd21f', 'glow').a([ball(.5, (e * 17.6, y, 2.4), seg=10) for e in (-1, 1) for y in (-3, -7, -11)], '#ff5a4a', 'glow'); return p
    p.a(lathe([(0, 0), (2.5, 0), (2.7, .2), (2.7, 1.5), (2.4, 1.8), (1.5, 2.1), (1.2, 2.9), (0, 2.9)], seg=34), '#e8432e', 'paint', '#ff7a5a').a(torus(2.72, .13, (0, .85, 0), (H, 0, 0), seg=34, m=6), '#ffd21f', 'glow').a(cyl(.75, .75, 15, (0, 9.8, 0), seg=20), '#dfe6ee', 'chrome').a([torus(.95, .2, (0, 3.4 + i * .5, 0), (H, 0, 0), seg=20, m=6) for i in range(4)], '#5a6678', 'metal'); return p.a([ball(.24, (sin(a) * 1.9, 1.94, cos(a) * 1.9), seg=8) for a in np.arange(0, 6.2, .785)], '#ffd98a', 'brass')
def sspring(v, far): # to drive on to: a plate on a fat spring
    p = P2(); return p.a([torus(1.5 - .05 * i, .13, (0, .12 + .2 * i, 0), (H, 0, 0), seg=26, m=6) for i in range(4)], '#c3ccd8', 'chrome').a(lathe([(0, 1.12), (1.9, 1.1), (2.15, .95), (2.2, .78), (0, .8)], seg=36), '#2f7de0', 'paint', '#7fc0ff').a(torus(1.55, .1, (0, 1.12, 0), (H, 0, 0), seg=30, m=5), '#ffffff', 'glow').a(star(.95, .08, (0, 1.14, 0), (-H, 0, 0)), '#ffd21f', 'glow')
def snut(v, far): p = P2(); s = [(sin(i * pi / 3) * 1.5, cos(i * pi / 3) * 1.5) for i in range(6)]; return p.a(cut(plate(s, 1.2, (0, 1.32, 0), b=.12, seg=2), cyl(.78, .78, 4, (0, 1.32, 0), (H, 0, 0), seg=24)), '#c9992e', 'brass', '#ffe08a')
def sgum(v, far): return P2().a(ball(1.45, (0, 1.45, 0), seg=26), ('#ff4a7a', '#3fb8f0', '#ffd21f')[v], 'smooth').a(ball((.5, .3, .3), (-.5, 2.2, .85), seg=10), '#ffffff', 'smooth')
def scake(v, far): # five tiers high, candles alight. About 32 across at the foot, 46 tall
    p = P2(); r = RS(12); y = -3; C = (('#ffb0d2', '#fff6ea'), ('#fff0dc', '#ff7ab0'), ('#9fe0ff', '#ffffff'), ('#ffe08a', '#ff8ab8'), ('#c8a0ff', '#fff6ea'))
    for i, (R, h) in enumerate(((16, 12), (13, 9), (10, 8), (7, 7), (4.4, 6))):
        c, ice = C[i]; p.a(lathe([(0, 0), (R, 0), (R + .1, h * .5), (R, h - .6), (R - .6, h), (0, h)], (0, y, 0), seg=30 if far else 56), c, 'cloth')
        p.a(lathe([(0, h - .2), (R + .45, h - .5), (R + .6, h), (R - .3, h + .55), (0, h + .5)], (0, y, 0), seg=30 if far else 56), ice, 'snow'); n = int(R * 1.5)
        for j in range(n): a = j / n * 2 * pi; d = 1.2 + 2.4 * r.rand(); p.a(tube([(sin(a) * (R + .3), y + h - .3, cos(a) * (R + .3)), (sin(a) * (R + .45), y + h - .3 - d * .6, cos(a) * (R + .45)), (sin(a) * (R + .3), y + h - .3 - d, cos(a) * (R + .3))], [.5, .42, .5], 6, 3), ice, 'snow')
        far or p.a([ball(.8 if i < 3 else .6, (sin(a) * (R + .3), y + .7, cos(a) * (R + .3)), seg=10) for a in np.arange(0, 6.28, 2.1 / R)], '#ffffff', 'snow')
        p.a([ball((.75, .75, .75), (sin(a) * (R - 1.1), y + h + 1.1, cos(a) * (R - 1.1)), seg=12) for a in np.arange(.2, 6.28, 6.283 / max(5, int(R * .8)))], '#e8203a', 'smooth') if i < 4 else 0; y += h
    for j in range(5): a = j * 2 * pi / 5; x, z = sin(a) * 2.4, cos(a) * 2.4; p.a(cyl(.32, .32, 3.6, (x, y + 1.9, z), seg=12), ('#ff5a8a', '#3fb8f0', '#ffd21f', '#8be04e', '#ffffff')[j], 'smooth').a(ball((.42, .8, .42), (x, y + 4.4, z), seg=10), '#ffd24a', 'glow')
    return p
def slolly(v, far): # a lollipop as tall as a tree, with a swirl
    p = P2(); c = ('#ff4a7a', '#3fb8f0', '#ffb52e')[v]; p.a(cyl(.28, .32, 9, (0, 4.2, 0), seg=12), '#ffffff', 'smooth').a(cyl(3.0, 3.0, .9, (0, 10.6, 0), (H, 0, 0), seg=24 if far else 44, b=.3), c, 'smooth')
    for e in (-1, 1): p.a(tube([(sin(t * 1.0) * (.25 + t * .19) * e, 10.6 + cos(t) * (.25 + t * .19), e * .5) for t in np.arange(0, 13.6, .45)], .26, 6, 2), '#ffffff', 'smooth')
    return p.a([plate([(0, 0), (1.5, .8), (1.5, -.8)], .2, (e * .1, 7.3, 0), (0, 0, 0 if e > 0 else pi), b=.04) for e in (-1, 1)], c, 'cloth')
def shead2(v, far): # the head of the mine, astride the road: 40 wide inside, 36 high. 1 the winding wheel on top
    p = P2(); W, W2 = '#7a5334', '#b98a5a'
    if v == 1: return p.a([torus(5.2, .34, (0, 0, z), seg=44, m=8) for z in (-.45, .45)], '#5a4a40', 'metal', '#8d7a6a').a([box(.3, 10.2, .3, (0, 0, 0), (0, 0, i * pi / 6), b=.05) for i in range(6)], '#c9992e', 'brass').a(cyl(.8, .8, 1.8, (0, 0, 0), (H, 0, 0), seg=18), '#c9302c', 'paint')
    leg = lambda a, b, t=.9: tube([a, b], t, 5 if far else 7, 1, tip=False)
    for z in (-7, 7):
        for e in (-1, 1): p.a([leg((e * 24, -2, z), (e * 5, 34, z * .45))], W, 'bark', W2)
        p.a([leg((-5 - 19 * (1 - u), 34 * u, z * (1 - .55 * u)), (5 + 19 * (1 - u), 34 * u, z * (1 - .55 * u)), .6) for u in (.5, .75, .97)], W, 'bark', W2).a([leg((s * -14.5, 17, z * .72), (s * 9.8, 25.5, z * .59), .4) for s in (-1, 1)], W, 'bark', W2)
    for e in (-1, 1): p.a([leg((e * (24 - 19 * u), 34 * u, -7 + 3.85 * u), (e * (24 - 19 * u), 34 * u, 7 - 3.85 * u), .5) for u in (.25, .5, .75)], W, 'bark', W2)
    p.a(box(13, .8, 9, (0, 34.6, 0), b=.12), '#8a5a36', 'wood', W2).a([box(12, .5, 5.4, (0, 45.4, e * 2.4), (e * .5, 0, 0), b=.08) for e in (-1, 1)], '#c9302c', 'metal').a([box(.6, 10.5, .6, (x, 40, z), b=.06) for x in (-5.4, 5.4) for z in (-3.6, 3.6)], W, 'wood').a(box(20, 3.6, .5, (0, 20.6, 5.2), b=.08), '#e8c27a', 'wood').a(text('LUCKY STRIKE', 1.9, .2, (0, 20.6, 5.5)), '#7a2a1a', 'paint'); return p.a([ball(.6, (x, 18.2, 5.4), seg=10) for x in (-8, -4, 0, 4, 8)], '#ffd98a', 'glow')
def scoil(v, far): # one coil of the dragon over the road: 40 clear, 24 high in the middle, scales, spines and a golden belly
    p = P2(); n = 14 if far else 30; R = 23.5; pts = [(cos(a) * R, sin(a) * (R - 1.5) - 3.5, sin(a * 2) * 2.2) for a in np.linspace(-.35, pi + .35, n)]
    p.a(tube(pts, 4.0, 10 if far else 20, 14 if far else 44, tip=False), '#1f9c78', 'skin', '#56d6a0').a(tube([(x * .9, y * .9 - .5, z) for x, y, z in pts], 3.1, 8 if far else 14, 14 if far else 44, tip=False), '#e8b84a', 'skin', '#ffe08a')
    for i, a in enumerate(np.linspace(-.1, pi + .1, 9 if far else 19)): x, y, z = cos(a) * (R + 3.6), sin(a) * (R + 2.1) - 3.5, sin(a * 2) * 2.2; p.a(plate([(-1.5, 0), (1.5, 0), (.5, 3.2)], .5, (x, y, z), (0, 0, a - H), b=.1), '#e8432e', 'skin', '#ffb04a')
    if not far:
        for a in np.linspace(-.2, pi + .2, 26):
            for q in np.arange(-1.1, 1.2, .55): cr, k = (R + cos(q) * 3.9), sin(q) * 3.9; p.a(ball((.95, .4, 1.1), (cos(a) * cr, sin(a) * (cr - 1.5) - 3.5, sin(a * 2) * 2.2 + k), (0, 0, a - H), seg=7), '#2fb88c', 'skin')
    return p
def slight(v, far): # the lighthouse: 0 the tower, 44 high. 1 the beam of light
    p = P2()
    if v == 1: return p.a(lathe([(.5, 0), (3.6, 30)], (0, 0, 0), (H, 0, 0), seg=16), '#fff0b0', 'glow')
    s = 22 if far else 44; bands = 7
    for i in range(bands): a, b = i / bands, (i + 1) / bands; p.a(lathe([(5.4 - 2.2 * a, -2 + 34 * a), (5.4 - 2.2 * b, -2 + 34 * b)], seg=s), ('#ffffff', '#e8432e')[i % 2], 'paint')
    p.a(lathe([(3.2, 32), (4.6, 32.4), (4.6, 33), (0, 33)], seg=s), '#ffffff', 'paint').a(torus(4.5, .12, (0, 34.4, 0), (H, 0, 0), seg=s, m=5), '#1d3f72', 'metal').a([cyl(.09, .09, 1.5, (sin(a) * 4.5, 33.7, cos(a) * 4.5), seg=5) for a in np.arange(0, 6.2, .42)], '#1d3f72', 'metal').a(cyl(2.3, 2.3, 4.4, (0, 35.2, 0), seg=16), '#ffe9a0', 'glow').a([cyl(.13, .13, 4.4, (sin(a) * 2.45, 35.2, cos(a) * 2.45), seg=5) for a in np.arange(0, 6.2, .785)], '#1d3f72', 'metal').a(lathe([(3.1, 37.3), (2.6, 38.2), (.4, 40.6), (.4, 41.6), (0, 41.8)], seg=s), '#e8432e', 'paint')
    return p.a([rock(3.6 + r2, (1, .55, 1), i, 90 if far else 340).at((sin(i * 1.3) * 7, -1.4, cos(i * 1.3) * 7)) for i, r2 in enumerate((0, .8, -.4, 1.2, .3))], '#7a7f86', 'rock', '#a9b0b4').a([box(1.9, 3.2, .4, (0, 1.6, 5.3), b=.1)], '#1d3f72', 'wood').a([box(.9, 1.4, .3, (0, y, 5.35 - y * .066), b=.08) for y in (9, 16, 23)], '#ffe9a0', 'glow')
def swreck(v, far): # 0 the bow, a hole broken through it to drive in at: 30 wide, 26 high. 1 a broken mast with a rag of sail. 2 the stern with its windows, open underneath
    p = P2(); W, W2 = '#7a5334', '#b9885a'
    if v == 1: return p.a(tube([(0, -1, 0), (.3, 9, 0), (.9, 18, .4)], [.75, .62, .45], 8, 3), W, 'bark', W2).a(tube([(-7, 13.2, 0), (0, 13.6, .1), (7.5, 14.8, 0)], [.2, .32, .2], 6, 4), W, 'bark').a(modded(plate([(-6.4, 0), (6.6, 1.2), (6, -5), (3.4, -4.2), (1.6, -8), (-1.2, -5.6), (-3, -8.6), (-5.8, -6)], .08, (0, 13.2, .5), b=0), ('TRIANGULATE', {})), '#f4ead2', 'cloth').a(plate([(0, 0), (2.6, .5), (0, 1.4)], .08, (.9, 17.6, .4), b=0), '#1a1f2a', 'cloth')
    hole = [(sin(a) * (9.6 + .9 * sin(a * 7)), 5 + cos(a) * (6.6 + .8 * sin(a * 5 + 1))) for a in np.arange(0, 6.28, .3)]
    if v == 0:
        out = [(-15.5, -3), (-16.4, 4), (-15, 11), (-10.5, 16), (-3, 20.5), (0, 22), (3, 20.5), (10.5, 16), (15, 11), (16.4, 4), (15.5, -3)]; p.a(cut(plate(out, 2.4, b=.2), plate(hole, 9), box(18.4, 14, 9, (0, -2, 0), b=0)), W, 'wood', W2)
        p.a([box(17, .5, .5, (e * 8.2, 13.8 - 2.2 * i, 1.3), (0, 0, -e * .5), b=.1) for e in (-1, 1) for i in range(2)], '#c9992e', 'wood').a(tube([(0, 20, 0), (0, 24.5, 5), (0, 27, 11)], [.8, .6, .3], 8, 3), W, 'bark', W2).a([ball((1.1, 1.5, 1.1), (0, 19.5, 2.6), seg=14), ball((.9, .9, .9), (0, 21.4, 3.0), seg=14)], '#e8b84a', 'brass').a([box(.3, 3 + i % 3, .3, (sin(a) * 9.2, 5 + cos(a) * 6.4, .8), (0, 0, -a), b=.05) for i, a in enumerate(np.arange(-1.7, 1.8, .38))], W2, 'wood'); return p
    out = [(-14.5, -3), (-15, 8), (-13.4, 16), (-12, 24), (12, 24), (13.4, 16), (15, 8), (14.5, -3)]; p.a(cut(plate(out, 2.2, b=.2), box(23, 24, 9, (0, 0, 0), b=0)), W, 'wood', W2).a([box(3.0, 3.6, .4, (x, 18.0, -1.1), b=.1) for x in (-8, -4, 0, 4, 8)], '#ffd98a', 'glow').a([box(27, .6, .8, (0, y, -1.2), b=.12) for y in (15, 21, 24)], '#c9992e', 'brass')
    return p.a([ball((1.1, 1.5, 1.1), (e * 12.5, 26, -.6), seg=12) for e in (-1, 1)], '#ffe08a', 'glow')
def stower(v, far): # 0 a crooked tower for the corners of the wall, 30 high. 1 the keep, a cluster of them, 62 high. 2 a length of battlements, 8 long
    p = P2(); S, S2, T, T2 = '#6f6a86', '#a49fc0', '#5a3f8f', '#9a78d8'; s = 16 if far else 30
    def tw(x, z, R, h, lean, k, c=T, c2=T2):
        q = P2(); f = lambda X, Y, Z: (X + lean * Y * Y / h + .5 * sin(Y * .2 + k), Y, Z + .4 * cos(Y * .23 + k))
        q.a(lathe([(R * 1.15, -4), (R, 2), (R * .9, h * .6), (R * 1.0, h * .84), (R * 1.22, h * .87), (R * 1.22, h), (0, h)], seg=s), S, 'block', S2).a([box(R * .5, 1.5, R * .42, (sin(a) * R * 1.08, h + .6, cos(a) * R * 1.08), (0, a, 0), b=.08) for a in np.arange(0, 6.2, .785)], S, 'block', S2).a(lathe([(R * 1.35, h + .8), (R * .75, h + R * 1.2), (R * .3, h + R * 2.6), (0, h + R * 3.6)], seg=s), c, 'tile', c2).a([box(1.0, 2.0, .5, (sin(a) * R * .96, y, cos(a) * R * .96), (0, a, 0), b=.12) for a, y in ((0, h * .5), (.4, h * .72), (-1.4, h * .6), (1.7, h * .4), (3.1, h * .66), (-.2, h * .24))], '#ffb52e', 'glow').a(plate([(0, 0), (2.4, .6), (0, 1.4)], .1, (0, h + R * 3.5, 0), b=0), '#e8432e', 'cloth')
        for g, *o in q.l: p.l.append((g.warp(f).at((x, 0, z)), *o))
    if v == 0: tw(0, 0, 4.6, 24, .1, 0); return p
    if v == 1:
        for a in ((0, 0, 7.5, 44, .06, 1), (-11, 3, 4.6, 30, -.12, 2, '#8f3f6a', '#d878a8'), (10, 5, 5, 33, .14, 3), (3, -11, 4.4, 36, .1, 5, '#3f5f8f', '#78a0d8'), (-6, -9, 3.6, 26, -.1, 7)): tw(*a)
        return p.a(box(26, 14, 18, (0, 5, 0), b=.3, seg=2), S, 'block', S2).a([box(1.6, 3.4, .5, (x, 8, 9.1), b=.2) for x in (-8, -3, 3, 8)], '#ffb52e', 'glow')
    return p.a(box(8, 5.4, 1.5, (0, -.6, 0), b=.1), S, 'block', S2).a([box(1.25, 1.2, 1.6, (x, 2.6, 0), b=.1) for x in (-3.2, -.65, 1.9)], S, 'block', S2)
J.update({'si.' + k: q for k, q in dict(cog=(scog, 3), press=(spress, 2), spring=(sspring, 1), nut=(snut, 1), gum=(sgum, 3), cake=(scake, 1), lolly=(slolly, 3), head=(shead2, 2), coil=(scoil, 1), light=(slight, 2), wreck=(swreck, 3), tower=(stower, 3)).items()})
