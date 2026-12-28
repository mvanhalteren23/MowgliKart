"""What the four reworked courses have of their own: landmarks to drive through, and things that roll, swing, slam and spring. Names wu.*, read by scenery.py.
Everything stands on the road at y = 0 and faces whoever is coming along +z. The road there is up to 31 wide, so every doorway is 34."""
def gore(b, pick): # some of the faces of a shape, by where their middle is
    f = [q for q in b.f if pick(*np.mean([b.v[i] for i in q], axis=0))]; ids = sorted({i for q in f for i in q}); m = {i: n for n, i in enumerate(ids)}; return G(b.v[ids], [tuple(m[i] for i in q) for q in f], b.sharp)
def wball(v, far): # a beach ball, radius 1.35
    p = P2(); b = ball(1.35, seg=18 if far else 36); az = lambda x, z: int((math.atan2(z, x) + pi) / (pi / 3) + .001) % 6
    for k, c in enumerate(('#ff4a3a', '#ffffff', '#2f9be8', '#ffffff', '#ffd21f', '#ffffff')): p.a(gore(b, lambda x, y, z, k=k: az(x, z) == k), c, 'paint')
    return p.a([cyl(.34, .34, .06, (0, e * 1.33, 0), seg=16) for e in (-1, 1)], '#ff4a3a', 'paint')
def fib(n): return [(math.sqrt(1 - (1 - 2 * (i + .5) / n) ** 2) * cos(i * 2.39996), 1 - 2 * (i + .5) / n, math.sqrt(1 - (1 - 2 * (i + .5) / n) ** 2) * sin(i * 2.39996)) for i in range(n)]
def wlava(v, far): # a ball of rock with fire between its plates, radius 1.35
    p = P2(); r = RS(5); p.a(ball(1.14, seg=14 if far else 26), '#ff7a1e', 'glow')
    return p.a([ball((.46, .2, .42), (0, 0, 0), seg=8 if far else 12).warp(lambda x, y, z: (x, y, z)).at((0, 1.13, 0), (0, r.rand() * 3, 0)).at((0, 0, 0), (math.acos(max(-1, min(1, y))), 0, 0)).at((0, 0, 0), (0, math.atan2(x, z), 0)) for x, y, z in fib(26)], '#3a2a2c', 'rock', '#6d4a44')
def wdrum(v, far): # a great flat drum lying in the road, to be driven onto
    p = P2(); s = 20 if far else 44; p.a(lathe([(0, .62), (1.9, .62), (2.05, .56), (2.3, .3), (2.2, 0), (0, 0)], seg=s, sharp=50), '#c9302c', 'paint', '#ff6a4a').a(cyl(1.86, 1.86, .08, (0, .64, 0), seg=s), '#fff0d0', 'cloth', '#ffffff')
    p.a([torus(1.95, .11, (0, .62, 0), (H, 0, 0), seg=s, m=6), torus(2.36, .07, (0, .05, 0), (H, 0, 0), seg=s, m=5)], '#ffd24a', 'glow').a([ball(.1, (sin(a) * 2.16, .42, cos(a) * 2.16), seg=8) for a in np.arange(0, 6.2, .3927)], '#ffd24a', 'brass')
    for k in range(3): p.a(plate([(.12 + .5 * cos(a), .5 * sin(a)) for a in np.linspace(.3, 2.9, 8)] + [(.12 + .24 * cos(a), .1 + .24 * sin(a)) for a in np.linspace(2.9, .3, 8)], .03, (0, 0, .5), b=0).at((0, 0, 0), (-H, 0, 0)).at((0, .7, 0), (0, k * 2.094, 0)), '#c9302c', 'paint')
    return p
def roofs(R, h, sx, sz): return lathe([(R, 0), (R * .98, .35), (R * .8, h * .22), (R * .62, h * .5), (R * .46, h), (0, h)], (0, 0, 0), (0, 0, 0), 4, 30).at((0, 0, 0), (0, pi / 4, 0)).at(sc=(sx * 1.414, 1, sz * 1.414)).warp(lambda x, y, z: (x, y + (.10 * R * (min(1, abs(x) / (R * sx)) * min(1, abs(z) / (R * sz))) ** 2), z))
def wpagoda(v, far): # the gate of the great pagoda: the road goes in under it, 34 wide and 12 high
    p = P2(); red, gold = '#c9302c', '#ffd24a'
    p.a([box(8, 13.4, 12, (e * 21.2, 6.7, 0), b=.2) for e in (-1, 1)], '#8d8578', 'block', '#c4b99c').a([cyl(1.0, 1.1, 13.4, (e * 16.6, 6.7, z), seg=10 if far else 20) for e in (-1, 1) for z in (-5.6, 5.6)], red, 'paint', '#ff6a4a')
    p.a([box(51, 1.9, 13, (0, 13.4, 0), b=.25)], red, 'wood', '#ff6a4a').a([box(51.4, .4, 13.4, (0, y, 0), b=.08) for y in (12.5, 14.4)], gold, 'brass', '#fff0a0')
    for y, R, h, wx, wh in ((14.6, 30, 5.6, 17, 6.2), (25.4, 22, 5.0, 12.5, 5.6), (35.6, 16, 6.6, 0, 0)):
        p.a(roofs(R, h, 1, .52).at((0, y, 0)), '#1f8f7a', 'tile', '#4fd0a8').a([ball((.9, .9, .9), (e * R * .985, y + .12 * R, z * R * .51), seg=10) for e in (-1, 1) for z in (-1, 1)], '#ffb52e', 'glow')
        if wx:
            p.a(box(wx * 2, wh, wx * .98, (0, y + h + wh / 2 - .6, 0), b=.15), red, 'wood', '#ff6a4a').a([cyl(.45, .45, wh, (x, y + h + wh / 2 - .6, e * wx * .5), seg=8) for x in np.linspace(-wx, wx, 6) for e in (-1, 1)], gold, 'brass', '#fff0a0')
            p.a([box(2.6, 2.9, .3, (x, y + h + wh / 2 - .7, e * (wx * .49 + .12)), b=.05) for x in np.linspace(-wx * .72, wx * .72, 4) for e in (-1, 1)], '#ffc25a', 'glow')
    p.a(lathe([(1.4, 0), (1.7, 1), (.9, 2.2), (1.2, 3.2), (.5, 4.6), (.12, 9), (0, 9)], (0, 42, 0), seg=14), gold, 'brass', '#fff0a0').a(ball(.8, (0, 51.4, 0), seg=12), '#fff0a0', 'glow')
    p.a([lathe([(0, 1.7), (.7, 1.6), (1.25, .9), (1.35, 0), (1.25, -.9), (.7, -1.6), (0, -1.7)], (x, 9.6, 6.2), seg=8 if far else 16) for x in (-12.6, 12.6)] + [lathe([(0, 1.7), (.7, 1.6), (1.25, .9), (1.35, 0), (1.25, -.9), (.7, -1.6), (0, -1.7)], (x, 10.6, 6.2), seg=8 if far else 16) for x in (-6.4, 0, 6.4)], '#ff5a2a', 'glow')
    return p.a(box(9, 2.6, .5, (0, 13.4, 6.7), b=.1), '#1f3f6a', 'paint').a([box(1.1, .22, .2, (x + d, 13.4 + q, 7.0), b=.02) for x in (-2.8, 0, 2.8) for d, q in ((0, .7), (0, 0), (0, -.7))] + [box(.22, 1.7, .2, (x, 13.4, 7.0), b=.02) for x in (-2.8, 0, 2.8)], '#ffe08a', 'glow')
def wmortar(v, far): # firework tubes set into the road
    p = P2(); s = 18 if far else 36; p.a(torus(2.3, .13, (0, .06, 0), (H, 0, 0), seg=s, m=6), '#ffd24a', 'glow').a(cyl(2.25, 2.25, .06, (0, .03, 0), seg=s), '#5a2a2c', 'wood'); r = RS(3)
    for i, c in enumerate(('#ff4a3a', '#3fa0ff', '#ffd21f', '#5fd06a', '#ff6fd0', '#ffffff', '#ff8a2e')): a = i * 1.047; q = 0 if i == 6 else 1.15; p.a(cyl(.4, .44, .5, (sin(a) * q, .25, cos(a) * q), seg=10 if far else 18), c, 'paint').a(cyl(.28, .28, .04, (sin(a) * q, .51, cos(a) * q), seg=10), '#ffb52e', 'glow')
    return p
BON = ('#d9c9a4', '#fff6dc')
def wrib(v, far): # one pair of ribs over the road, 35 wide and 12 high inside
    p = P2(); return p.a([tube([(e * 1.4, 12.9, 0), (e * 8.5, 12.6, .1), (e * 15.2, 9.2, .3), (e * 18.4, 4.0, .4), (e * 17.4, -1.4, .2)], [1.25, 1.1, .95, .8, .55], 7 if far else 12, 9 if far else 18, 1.25) for e in (-1, 1)], BON[0], 'plaster', BON[1])
def wvert(v, far): # one bone of the backbone, hanging under the road on its back
    p = P2(); return p.a(fuse([ball((2.6, 1.5, 1.9), (0, -1.3, 0)), ball((1.7, .8, 1.2), (3.3, -.9, 0)), ball((1.7, .8, 1.2), (-3.3, -.9, 0))], 200 if far else 1200, .16, 3), BON[0], 'plaster', BON[1]).a([tube([(e * 4.6, -.7, 0), (e * 6.0, .7, -.5), (e * 6.4, 2.6, -1.4)], [.62, .5, .06], 7, 8) for e in (-1, 1)], BON[0], 'plaster', BON[1])
def wskull(v, far): # a dragon's skull, mouth wide open: the road comes out between the teeth. 34 wide, 9.6 high, 14.6 at the top
    p = P2(); c, c2 = BON; top = [ball((3.6, 3.0, 4.6), (-cos(a) * 19.2, max(0, sin(a)) * 10.4 + .8, 0)) for a in np.linspace(0, pi, 13)] + [ball((13.5, 2.5, 7), (0, 12.0, 4)), ball((10.5, 2.1, 7), (0, 11.7, 11)), ball((7.6, 1.8, 4.6), (0, 11.5, 16.4))] + [ball((4.2, 2.6, 4.6), (e * 13.4, 12.8, 3)) for e in (-1, 1)]
    p.a(fuse(top, 1000 if far else 6000, .5, 3).warp(lambda x, y, z: (x, y + .2 * vn(x, y, z, .5), z)), c, 'plaster', c2)
    p.a(fuse([q for e in (-1, 1) for q in (ball((2.4, 1.7, 5), (e * 19, .8, 4)), ball((2.1, 1.5, 5), (e * 18.6, .6, 10)), ball((1.9, 1.3, 4), (e * 17.6, .5, 15)))], 160 if far else 900, .3, 3), c, 'plaster', c2)
    p.a([tube([(e * x, 10.6, z), (e * x, 8.0, z + .3), (e * x, 6.6 if x < 9 else 5.6, z)], [.85, .55, .05], 7 if far else 11, 7) for e in (-1, 1) for x, z in ((3.4, 18.4), (7.4, 15.4), (10.8, 11.0), (13.6, 6.6))] + [tube([(e * 18, 1.6, z), (e * 17.7, 4.6, z)], [.75, .05], 7, 3) for e in (-1, 1) for z in (5, 9.4, 13.6)], '#fffaf0', 'smooth', '#ffffff')
    p.a([ball((2.5, 1.9, 1.6), (e * 12.2, 13.0, 7.2), (0, e * .6, .2 * e), seg=16) for e in (-1, 1)], '#2a1210', 'smooth').a([ball((1.3, 1.1, .8), (e * 12.5, 13.0, 8.2), (0, e * .6, 0), seg=14) for e in (-1, 1)], '#ff7a1e', 'glow').a([ball((.8, .5, .5), (e * 2.6, 12.9, 19.8), seg=8) for e in (-1, 1)], '#2a1210', 'smooth')
    return p.a([tube([(e * 15.0, 13.6, 1), (e * 19, 19, -3), (e * 21.5, 25.5, -9), (e * 20, 31, -15)], [2.0, 1.6, 1.0, .06], 8 if far else 14, 16) for e in (-1, 1)] + [tube([(e * 20, 7, -1), (e * 25, 9.4, -5), (e * 28, 13.4, -9)], [1.3, .9, .05], 8, 10) for e in (-1, 1)], '#a8946c', 'plaster', '#d9c9a4')
def wclock(v, far): # the clock tower: the road runs through its foot, 34 wide and 13 high
    p = P2(); st, s2 = '#5a5478', '#8d86b4'; wall_hole(p, 24, 18, st, 'block', s2, hw=17.2, hh=13.2, d=10); s = 10 if far else 18
    p.a(torus(12.4, 1.0, (0, 6.0, 5.2), arc=pi, seg=20, m=6).at(sc=(1.36, 1.0, 1)), s2, 'block').a([box(26, 23, 13, (0, 29.4, 0), b=.25)], st, 'block', s2).a([box(28.4, 1.4, 15.4, (0, y, 0), b=.2) for y in (18.4, 40.9)] + [box(2.2, 23, 2.2, (e * 13, 29.4, z), b=.15) for e in (-1, 1) for z in (-6.4, 6.4)], s2, 'block')
    for e in (-1, 1):
        z = e * 6.9; p.a(cyl(7.0, 7.0, .5, (0, 30.6, z), (H, 0, 0), seg=20 if far else 44), '#ffe9a0', 'glow').a(torus(7.2, .6, (0, 30.6, z), seg=20 if far else 44, m=7), '#c9992e', 'brass', '#ffe08a').a([box(.34, 1.3, .3, (sin(a) * 5.9, 30.6 + cos(a) * 5.9, z + e * .35), (0, 0, -a), b=.03) for a in np.arange(0, 6.2, pi / 6)] + [box(.5, 5.4, .3, (e * .9, 32.8, z + e * .4), (0, 0, -.38 * e), b=.05), box(.6, 3.8, .3, (-e * 1.3, 31.6, z + e * .4), (0, 0, .95 * e), b=.05)], '#2a2140', 'paint').a(ball((.7, .7, .4), (0, 30.6, z + e * .5), seg=10), '#c9992e', 'brass')
    p.a(lathe([(18.6, 0), (17, .8), (9.5, 8), (4, 18), (0, 29)], (0, 41.4, 0), (0, pi / 4, 0), 4, 30).at(sc=(1, 1, .62)), '#4a2f86', 'tile', '#8a5cf0').a(ball(1.1, (0, 71, 0), seg=12), '#8affa0', 'glow')
    for e in (-1, 1): p.a(cyl(2.6, 2.9, 14, (e * 21, 24.6, 0), seg=s), st, 'block', s2).a(cyl(0, 3.9, 9, (e * 21, 36, 0), seg=s), '#4a2f86', 'tile', '#8a5cf0'); window(p, e * 21, 26, 1.6, 3.2, 2.9, '#ffb52e', '#2a2140'); window(p, e * 20.8, 8, 2.4, 4, 5.2, '#8affa0', '#2a2140')
    return p.a([box(1.6, 1.6, 9.0, (0, 15.2, 8.4), b=.15), box(3.4, 1.0, 3.4, (0, 14.4, 11.8), b=.15)], '#c9992e', 'brass', '#ffe08a')
def wpend(v, far): # its pendulum, hanging from y = 0, 12.6 long
    p = P2(); s = 18 if far else 40; return p.a(cyl(.22, .22, 11.4, (0, -5.7, 0), seg=10), '#c9992e', 'brass', '#ffe08a').a(lathe([(0, .5), (1.6, .42), (2.0, .16), (2.05, 0), (2.0, -.16), (1.6, -.42), (0, -.5)], (0, -11.2, 0), (H, 0, 0), s), '#ffc23a', 'brass', '#fff0a0').a(torus(2.06, .13, (0, -11.2, 0), seg=s, m=6), '#8affa0', 'glow').a([star(.95, .16, (0, -11.2, e * .52)) for e in (-1, 1)], '#ffffff', 'glow')
GHO = ('#7fd8a8', '#e8fff0')
def bone(L, r0, r1, far, knob=1.5): # along +y from the origin
    s = 7 if far else 14; return fuse([tube([(0, .1, 0), (0, L * .3, .02), (0, L * .7, .02), (0, L - .1, 0)], [r0, r0 * .72, r1 * .72, r1], s, 6)] + [ball((r * knob, r * knob * .92, r * knob), (e * r * .62, y, 0), seg=s) for y, r in ((.06, r0), (L - .06, r1)) for e in (-1, 1)], 70 if far else 420, .055, 4)
def whand(v, far): # the hand of something very old. 0 palm and wrist, standing on its wrist with the palm towards +z; 1 2 3 the bones of a finger, from the knuckle out; 4 the hole it comes out of; 5 its sleeve
    p = P2(); c, c2 = GHO; r = RS(21); s = 8 if far else 16
    if v in (1, 2): L, r0, r1 = ((2.2, .36, .31), (1.6, .31, .26))[v - 1]; return p.a(bone(L, r0, r1, far), c, 'plaster', c2).a(ball((r0 * 1.25, r0 * .8, r0 * 1.25), (0, -.1, 0), seg=s), '#3dffa0', 'glow')
    if v == 3: return p.a(bone(.7, .27, .25, far, 1.35), c, 'plaster', c2).a(ball((.31, .22, .31), (0, -.08, 0), seg=s), '#3dffa0', 'glow').a(tube([(0, .6, 0), (0, 1.15, .06), (0, 1.75, .3)], [.27, .2, .02], s, 7), '#3a2f5c', 'smooth', '#7a68b0')
    if v == 4:
        n = 11; p.a(lathe([(0, .10), (2.3, .10), (2.75, .06)], seg=14 if far else 30), '#1f0f38', 'smooth').a(torus(2.1, .16, (0, .14, 0), (H, 0, 0), seg=14 if far else 34, m=5), '#5affb0', 'glow').a(torus(1.35, .1, (0, .15, 0), (H, 0, 0), seg=12 if far else 28, m=5), '#a0ffd0', 'glow')
        for i in range(n): a = i / n * 2 * pi + r.rand() * .3; q = 2.9 + .5 * r.rand(); w = .55 + .4 * r.rand(); p.a(box(w * 1.6, .34, w, (sin(a) * q, .16, cos(a) * q), (.42 + .2 * r.rand(), a, .2 * r.randn()), b=.06), '#4a4064', 'rock', '#7a6e98')
        for i in range(0 if far else 9): a = r.rand() * 6.28; p.a(tube([(sin(a) * 2.6, .07, cos(a) * 2.6), (sin(a + .12) * 3.8, .07, cos(a + .12) * 3.8), (sin(a - .05) * (4.4 + r.rand()), .07, cos(a - .05) * (4.4 + r.rand()))], [.1, .07, .01], 4, 6), '#5affb0', 'glow')
        return p
    if v == 5:
        f = lambda x, y, z: (lambda a: (x * (1 + .10 * sin(a * 7)), y - (.9 * abs(sin(a * 4 + 1)) + .3 * sin(a * 9)) * (y > 1.2), z * (1 + .10 * sin(a * 7))))(math.atan2(z, x)); g = lathe([(1.9, -5), (1.75, -2.6), (1.55, -.8), (1.7, .6), (2.25, 2.0), (2.1, 2.02), (1.5, .7), (1.35, -.8), (1.5, -5)], seg=14 if far else 44).warp(f); p.a(g, '#3f2878', 'cloth', '#8a5cf0'); p.a(torus(1.62, .16, (0, -.75, 0), (H, 0, 0), seg=14 if far else 30, m=6), '#ffc23a', 'brass', '#fff0a0')
        return p.a([ball((.24, .3, .2), (sin(a) * 1.7, -.75, cos(a) * 1.7), seg=8) for a in np.arange(0, 6.2, 1.047)], '#ff5ad0', 'glow')
    M = ((-1.75, 3.5), (-.62, 3.95), (.55, 3.85), (1.62, 3.35)) # knuckles
    p.a([tube([(x * .42, .55, -.05), (x * .8, 1.9, -.16), (x, y, 0)], [.36, .27, .37], s, 9) for x, y in M] + [ball((.46, .42, .46), (x, y, 0), seg=s) for x, y in M], c, 'plaster', c2).a(fuse([ball((.5, .42, .42), (x, y, z), seg=10) for x, y, z in ((-.62, .5, 0), (-.1, .62, -.08), (.45, .5, 0), (-.4, .1, 0), (.25, .1, 0), (.8, .72, .1))], 120 if far else 700, .07, 3), c, 'plaster', c2)
    p.a([tube([(e * .42, .1, 0), (e * .52, -1.6, 0), (e * .4, -4.4, 0)], [.36, .26, .34], s, 8) for e in (-1, 1)], c, 'plaster', c2).a(tube([(.85, .7, .1), (1.7, 1.25, .34), (2.35, 1.95, .5)], [.38, .29, .36], s, 7), c, 'plaster', c2) # forearm, and the root of the thumb
    return p.a([ball((.3, .3, .2), ((M[i][0] + M[i + 1][0]) / 2 * .8, 1.7, -.05), seg=8) for i in range(3)] + [ball((.5, .5, .3), (0, .55, .22), seg=12)], '#3dffa0', 'glow').a(torus(.47, .13, (M[2][0], M[2][1] - .55, 0), (H, 0, 0), seg=16, m=6), '#ffc23a', 'brass', '#fff0a0').a(ball((.34, .3, .26), (M[2][0], M[2][1] - .55, .55), seg=10), '#ff5ad0', 'glow')
def wtrunk(v, far): # a giant tree to hang a path in: the path lies at y = 0, the tree goes down 26
    p = P2(); r = RS(9 + v); p.a(tube([(0, -27, 0), (.4, -18, .2), (-.2, -9, 0), (0, -.9, 0)], [3.6, 2.4, 2.0, 1.7], 8 if far else 14, 14).warp(lambda x, y, z: (x * (1 + .1 * vn(x, y * .3, z, .9)), y, z * (1 + .1 * vn(z, y * .3, x, .9)))), '#4a3a4c', 'bark', '#7a6478')
    p.a([tube([(0, -5, 0), (e * 4, -2.6, d), (e * 7.4, 1.4, d * 1.6), (e * 8.6, 5.4, d * 2)], [1.1, .85, .6, .2], 6 if far else 10, 9) for e, d in ((-1, -.8), (1, .9))], '#4a3a4c', 'bark', '#7a6478').a([box(12, .4, 5.2, (0, -.75, 0), b=.08)], '#7a5a3c', 'wood', '#a8804c')
    return p.a([ball((2.6 + r.rand(), 1.7 + .5 * r.rand(), 2.4 + r.rand()), (e * (8.2 + 1.6 * r.rand()), 6 + 2.4 * r.rand(), (r.rand() - .5) * 7), seg=9 if far else 15).warp(lambda x, y, z: (x + .3 * vn(x, y, z, 1.1), y + .3 * vn(y, z, x, 1.1), z)) for e in (-1, 1) for i in range(3)], '#5a3f8f', 'leaf', '#a07ae0').a([ball(.42, (e * (7.6 + r.rand() * 2), 3.6 + r.rand(), (r.rand() - .5) * 5), seg=10) for e in (-1, 1) for i in range(2)], '#ffb52e', 'glow')
J.update({'wu.' + k: (q, 6 if k == 'hand' else 1) for k, q in dict(ball=wball, lava=wlava, drum=wdrum, pagoda=wpagoda, mortar=wmortar, rib=wrib, vert=wvert, skull=wskull, clock=wclock, pend=wpend, hand=whand, trunk=wtrunk).items()})
