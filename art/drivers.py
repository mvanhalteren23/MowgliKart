"""The drivers. Each function returns the named parts the game animates; see src/view/characters.js for the rig."""
from kit import *
INK = '#171b26'
fuse0 = fuse
def fuse(gs, tris=1200, vox=.022, smooth=6, k=.5, sharp=180): # the Xbox has room for finer skin than the browser did
    return fuse0(gs, int(tris * 2.1), vox * .76, int(smooth * 1.7), k, sharp)
sin, cos, pi = math.sin, math.cos, math.pi

def on(az, el, R=.34, c=(0, .08, -.02), s=(1, 1, 1)):
    """Point on the head: az 0 = front, +left; el up, both in degrees."""
    a, e = math.radians(az), math.radians(el); return (c[0] + sin(a) * cos(e) * R * s[0], c[1] + sin(e) * R * s[1], c[2] + cos(a) * cos(e) * R * s[2])
def lock(az, el, daz, del_, r=.07, L=.12, R=.31, lift=.05, flat=.6, n=6, c=(0, .08, -.02), seg=7):
    a = on(az, el, R, c); m = on(az + daz * .5, el + del_ * .5, R + lift, c); b = on(az + daz, el + del_, R + L, c); return tube([a, m, b], [r * .7, r, r * .75, .004], seg, n, flat)
def fall(az, el, end, r=.06, out=.03, wave=.02, R=.35, c=(0, .1, -.05), flat=.62, curl=.03, seg=8):
    """One lock of long hair: lies on the head, then hangs to the height `end`, with a flick at the tip."""
    a = math.radians(az); q = [on(az, el, R, c), on(az, el * .45 + 4, R + .022, c), on(az, -8, R + out, c)]; x, y, z = q[-1]; n = 3
    for i in range(1, n + 1): t = i / n; k = 1 + (.10 * sin(t * 5 + az * .3)) * wave * 10 * .3 + (curl * 2.2 if i == n else 0); q.append((x * k + cos(a) * wave * sin(t * 6 + az), y + (end - y) * t, z * k - sin(a) * wave * sin(t * 6 + az)))
    return tube(q, [r * .55, r, r * 1.05, r, r * .82, .006], seg, 16, flat)
def mane(p, cs, end, rows, r=.062, a0=78, a1=282, step=15, **kw):
    """Layer on layer of locks round the back of a head, so there is always hair to look at from behind."""
    for j, el in enumerate(rows):
        n = int((a1 - a0) / step)
        for i in range(n + 1): az = a0 + (a1 - a0) * (i + .5 * (j % 2)) / (n + .5); u = abs(az - 180) / 100; p.add(fall(az, el, end + .05 * sin(i * 2.7 + j) + .06 * u + j * .035, r * (1 + .15 * sin(i * 1.9 + j)), R=.352 - .006 * j + kw.get('puff', 0), **{k: v for k, v in kw.items() if k != 'puff'}), cs[(i * 2 + j) % len(cs)], 'hair', c2=cs[(i + j + 1) % len(cs)])
def shade_(c, k): v = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; return '#' + ''.join('%02x' % max(0, min(255, int(q * k + (255 * (k - 1) * .35 if k > 1 else 0)))) for q in v)
def eyes(x=.118, z=.262, r=.095, iris='#5a3a20', tall=1.16, turn=.2, lash=INK, sq=.6, white='#ffffff', pup=1):
    p = Part()
    for s in (1, -1):
        c = -.014 * s; q = Part(); q.add(ball((r, r * tall, r * sq), seg=20), white, 'wet').add(ball((r * .69, r * .79, r * .28), (c, 0, r * sq * .605), seg=24), shade_(iris, .42), 'wet').add(ball((r * .6, r * .7, r * .28), (c, 0, r * sq * .64), seg=24), iris, 'wet').add(ball((r * .46, r * .34, r * .2), (c, -r * .3, r * sq * .765), seg=18), shade_(iris, 1.45), 'wet').add(ball((r * .43 * pup, r * .52 * pup, r * .2), (c, 0, r * sq * .83), seg=18), INK, 'wet')
        q.add(ball((r * .17, r * .2, r * .08), (c + .026, r * .34, r * sq * 1.08), seg=12), '#ffffff', 'glow').add(ball((r * .09, r * .09, r * .06), (c - .024, -r * .3, r * sq * 1.07), seg=9), '#ffffff', 'glow')
        if lash: q.add(tube([(-s * r * .9, r * tall * .42, r * sq * .34), (-s * r * .35, r * tall * .93, r * sq * .42), (s * r * .4, r * tall * .93, r * sq * .42), (s * r * 1.12, r * tall * .4, r * sq * .22)], [.005, .012, .015, .006], 6, 9), lash)
        p.join(q, (s * x, 0, z), (0, s * turn, 0))
    return p
def mouth(y=-.125, z=.315, w=.085, d=.035, col='#7a2a28', teeth=True, lip=.012, scale=1):
    s, o = Part(), Part()
    s.add(tube([(-w, y + d, z - .035), (-w * .5, y + d * .15, z), (0, y, z + .008), (w * .5, y + d * .15, z), (w, y + d, z - .035)], [lip * .5, lip, lip * 1.15, lip, lip * .5], 6, 12), col, 'skin')
    o.add(ball((w * .95, w * .95, .035), (0, y - .01, z - .008), (.12, 0, 0), 14), '#5a141c', 'wet').add(ball((w * .55, w * .4, .03), (0, y - .055, z + .012), seg=10), '#f07a78', 'wet')
    if teeth: o.add(box(w * 1.15, w * .34, .03, (0, y + .045, z + .014), b=.012), '#ffffff', 'wet')
    return s, o
def brow(p, col, x=.12, y=.2, z=.335, w=.07, r=.02, tilt=.1, arch=.015):
    for s in (1, -1): p.add(tube([(s * (x - w), y - tilt * w, z), (s * x, y + arch, z - .01), (s * (x + w), y + tilt * w - .01, z - .05)], [r * .7, r, r * .4], 6, 6, .7), col, 'hair')
def head(p, skin, nose=.055, jaw=(.13, -.17, .14), cheek=.13, ear=.078, wide=1, tris=1500, flush='#f3a48c', nz=.33, lobe=0, shade=None):
    g = [ball((.315 * wide, .325, .31), (0, .06, 0)), ball(cheek, (.15, -.06, .17)), ball(cheek, (-.15, -.06, .17)), ball(jaw[0], (0, jaw[1], jaw[2])), ball((.15, .1, .1), (0, .16, .2)), ball((nose, nose * .92, nose * 1.1), (0, -.025, nz)), ball((nose * .55, nose * .8, nose), (0, .02, nz - .03)), cyl(.12, .14, .3, (0, -.24, -.02)), ball(nose * .55, (nose * .8, -.035, nz - .015)), ball(nose * .55, (-nose * .8, -.035, nz - .015))]
    for s in (1, -1): g += [ball((.035, ear, ear * .75), (s * .325 * wide, .02, .02), (0, s * .35, 0)), tube([(s * .33 * wide, .02 + ear * .8, .05), (s * .36 * wide, .02 + ear, 0), (s * .365 * wide, .02, -.03), (s * .34 * wide, .02 - ear * .9, .02)], .02, 6, 8)]
    p.add(fuse(g, tris, .017, 5), skin, 'skin', c2=shade)
    if flush:
        for s in (1, -1): p.add(ball((.062, .042, .022), (s * (.06 + cheek * 1.1), -.07, .175 + cheek * .72), (0, s * .75, 0), 12), flush, 'skin')
def freckle(p, col='#c9804f'):
    for s in (1, -1):
        for x, y, z in ((.13, -.03, .3), (.17, -.012, .285), (.165, -.055, .29), (.21, -.035, .262), (.1, -.06, .315)): p.add(ball((.011, .011, .006), (s * x, y, z + .004), (0, s * .6, 0), 6), col, 'skin')
def torso(col, fin='cloth', chest=(.27, .24, .2), belly=(.26, .2, .21), sh=.115, tris=1000, c2=None, extra=()):
    return fuse([ball(chest, (0, .36, 0)), ball(belly, (0, .12, .01)), ball(sh, (.24, .46, 0)), ball(sh, (-.24, .46, 0)), cyl(.12, .16, .16, (0, .56, 0)), *extra], tris, .02, 6)
def legs(p, col, shoe, sole='#fff3d6', fin='cloth', r=.105, bare=None, big=1, sock=None):
    for s in (1, -1):
        p.add(tube([(s * .1, .02, -.02), (s * .17, .1, .22), (s * .2, .1, .42)], [r * 1.15, r * 1.05, r * .95], 10, 6), col, fin); p.add(tube([(s * .2, .11, .4), (s * .205, 0, .5), (s * .2, -.12, .54)], [r * .95, r * .8, r * .7], 10, 5), bare or col, 'skin' if bare else fin)
        if sock: p.add(torus(r * .66, .022, (s * .2, -.1, .54), (H, 0, 0), seg=14, m=6), sock, 'cloth')
        p.add(fuse([ball((.075 * big, .06, .09), (s * .2, -.14, .56)), ball((.085 * big, .065 * big, .11 * big), (s * .205, -.155, .65))], 260, .018, 3), shoe, 'leather').add(box(.17 * big, .03, .27 * big, (s * .203, -.21, .615), b=.014), sole, 'rubber')
        for q in range(2): p.add(tube([(s * .2 - .045, -.095 - q * .012, .59 + q * .04), (s * .2, -.078 - q * .012, .6 + q * .04), (s * .2 + .045, -.095 - q * .012, .59 + q * .04)], .008, 5, 4), sole, 'cloth')
def hand(col, fin='skin', r=1, cuff=None, tris=620, fingers=4):
    """Left fist closed on a wheel rim; mirrored for the right."""
    g = [ball((.07, .06, .075), (0, 0, 0))]
    for q in range(fingers): x = (q - (fingers - 1) / 2) * .036 * (4 / fingers); g.append(tube([(x, .035, .03), (x, .045, .085), (x, -.005, .108), (x, -.035, .075)], .0235 * (4 / fingers) ** .6, 6, 7))
    g.append(tube([(-.055, .0, .0), (-.085, .03, .045), (-.055, .055, .085)], .025, 6, 5)); p = Part().add(fuse([q.at(sc=r * 1.18) for q in g], tris, .0125, 2, .4), col, fin)
    if cuff: p.add(torus(.062 * r, .02 * r, (0, 0, -.065 * r), seg=16, m=6), cuff, 'cloth')
    return p
def arm(col, r0=.095, r1=.07, fin='cloth', skin=None, c2=None):
    """Unit length along +z; the game stretches it to reach the hand."""
    p = Part().add(tube([(0, -.02, -.03), (0, .015, .3), (0, 0, .62 if skin else .97)], [r0, r0 * 1.04, r1], 12, 6), col, fin, c2=c2)
    if skin: p.add(tube([(0, 0, .55), (0, .005, .78), (0, 0, 1)], [r1 * .8, r1 * .86, r1 * .66], 10, 5), skin, 'skin').add(torus(r1 * .98, .013, (0, 0, .62), seg=16, m=6), col, fin)
    else: p.add(torus(r1 * .95, .016, (0, 0, .93), seg=16, m=6), col, fin)
    for q in (.36, .5): p.add(torus(r0 * .98, .008, (0, .005, q), (.25, 0, 0), arc=pi, seg=16, m=4), col, fin)
    return p
def strap(p, pts, w, col, fin='leather', t=.35): p.add(tube(pts, w, 8, 10, t), col, fin)
def shag(p, cs, n, c, R, r, L, seed=0, keep=lambda d: True, droop=.8, flat=.5):
    """Scruffy coat: broad tufts that lie down and back along the body."""
    for i in range(n):
        u = 1 - i / (n - 1) * 1.7; q = math.sqrt(max(0, 1 - u * u)); a = i * 2.39996 + seed; d = np.array([cos(a) * q, u, sin(a) * q])
        if not keep(d): continue
        R3 = np.array([R] * 3 if np.isscalar(R) else R); b = np.array(c) + d * R3 * .9; k = 1 + .3 * sin(i * 7.3); w = np.array([sin(i * 3.1) * .35, -droop, -.35 + cos(i * 2.3) * .3]); w = w - d * (w @ d); w /= np.linalg.norm(w) + 1e-6
        p.add(tube([b, b + (d * .55 + w * .35) * L * k, b + (d * .62 + w * 1.05) * L * k], [r, r * 1.05, .012], 6, 4, flat), cs[i % len(cs)], 'fur')

# ---------------------------------------------------------------- the cast
def mowgli():  # explorer: wind-blown fair hair, brass goggles, satchel, long scarf
    b, h, sk = Part(), Part(), '#f6cfa8'
    b.add(torso('#138a7d'), '#138a7d', 'cloth', c2='#18a08f'); legs(b, '#b98d57', '#7a4b28', sock='#fff3d6')
    b.add(torus(.255, .028, (0, .06, .01), (H, 0, 0), sc=(1, .82, 1)), '#6a3d1e', 'leather').add(box(.09, .075, .03, (0, .06, .225), b=.014), '#e8b93a', 'brass')
    strap(b, [(-.2, .52, -.12), (-.2, .56, .06), (-.03, .36, .22), (.16, .16, .19), (.26, .06, .02)], .034, '#7a4b28'); b.add(box(.11, .19, .24, (.32, .05, -.02), (0, 0, .12), b=.03), '#8a5630', 'leather').add(box(.03, .11, .22, (.385, .1, -.02), (0, 0, .12), b=.012), '#7a4524', 'leather').add(ball(.018, (.403, .06, -.02), seg=8), '#e8b93a', 'brass')
    b.add(box(.36, .34, .17, (0, .3, -.27), b=.06, seg=3), '#8a5630', 'leather', c2='#a06a3c').add(box(.3, .13, .19, (0, .4, -.275), b=.04), '#7a4524', 'leather').add(cyl(.065, .065, .42, (0, .53, -.27), (0, 0, H), b=.02), '#4f7a3a', 'cloth')
    for x in (-.1, .1): b.add(box(.035, .3, .02, (x, .34, -.375), b=.006), '#5a3318', 'leather').add(box(.05, .04, .03, (x, .32, -.38), b=.01), '#e8b93a', 'brass').add(torus(.068, .012, (x, .53, -.27), (0, H, 0), seg=14, m=5), '#5a3318', 'leather')
    b.add(fuse([torus(.17, .075, (0, .57, .01), (H, 0, 0)), torus(.15, .055, (0, .62, 0), (H + .15, 0, 0)), ball(.06, (.09, .53, -.15))], 700, .02, 4), '#f5b81f', 'cloth', c2='#ffcf45')
    for x in (-.115, ): b.add(box(.12, .1, .025, (x, .33, .195), (-.25, -.3, 0), b=.012), '#0f7166', 'cloth')
    head(h, sk, .05); brow(h, '#c79a4a', tilt=.05); s, o = mouth(); hc, hd = '#f0cf7a', '#d9ad52'
    cap = [ball((.335, .3, .325), (0, .15, -.05)), ball((.3, .28, .24), (0, .02, -.13))]
    lk = [lock(-20, 52, 50, -8, .095, .1), lock(25, 50, 45, -12, .09, .12), lock(-55, 48, -25, -20, .085, .1), lock(60, 45, 22, -25, .08, .1), lock(0, 70, 15, 18, .1, .16), lock(-35, 70, -10, 22, .09, .17), lock(40, 72, 10, 25, .09, .15)]
    h.add(fuse(cap + lk, 1900, .0175, 1, .4), hd, 'hair', c2=hc); cs = (hc, '#e3ba60', '#f7dc94', '#d9ad52')
    for i, (az, el, da, de, r, L, lift) in enumerate([(-32, 50, 46, -26, .06, .13, .1), (8, 54, 44, -30, .062, .14, .11), (38, 48, 30, -30, .055, .12, .09), (-58, 44, -20, -26, .055, .12, .08), (-10, 78, -40, -14, .06, .2, .14), (30, 82, 60, -20, .06, .22, .15), (160, 80, 30, -22, .062, .18, .12), (-130, 78, -30, -24, .06, .18, .11)]): h.add(lock(az, el, da, de, r, L, .3, lift, .55, 9, seg=9), cs[i % 3], 'hair', c2=hc)
    for j, (el, n, r, L, de) in enumerate(((-24, 11, .058, .075, -20), (-8, 12, .064, .08, -26), (10, 13, .068, .08, -28), (28, 13, .07, .085, -30), (46, 11, .072, .09, -32), (63, 8, .072, .10, -34))): # rows from the neck up, each lying over the one below, so no gap shows from behind
        for i in range(n): az = 74 + 212 * (i + .5 * (j % 2)) / (n - .5); h.add(lock(az, el + 4 * sin(i * 2.3), 10 * sin(i * 1.7 + j), de, r * (1 + .12 * sin(i * 3.1)), L * (1 + .35 * sin(i * 2.1 + j)), .335, .035, .6, 9, seg=9), cs[(i * 3 + j) % 4], 'hair', c2=cs[(i + j) % 3])
    for x in (-1, 1): h.add(lathe([(.06, .035), (.085, .035), (.097, .015), (.1, -.03), (.08, -.04)], (x * .112, .285, .285), (H - .42, 0, 0), 20), '#b8782e', 'brass').add(ball((.075, .022, .075), (x * .112, .29, .3), (H - .42, 0, 0), 14), '#7fe4f5', 'glass')
    h.add(box(.05, .03, .04, (0, .29, .305), b=.01), '#7a4b28', 'leather').add(torus(.345, .026, (0, .235, -.035), (H * .86, 0, 0), sc=(1, 1, 1.6)), '#6a3d1e', 'leather')
    sc = []
    for i in range(4):
        q = Part().add(box(.19 - i * .008, .045, .28, (0, 0, -.12), b=.02), '#f5b81f', 'cloth')
        for z in (-.05, -.17): q.add(box(.196 - i * .008, .049, .035, (0, 0, z), b=.01), '#e2761f', 'cloth')
        if i == 3:
            for x in range(6): q.add(cyl(.009, .012, .09, (-.07 + x * .028, 0, -.29), (H, 0, 0), 5), '#e2761f', 'cloth')
        sc.append(q)
    return dict(body=b, head=h, eyes=eyes(iris='#3f8f5a', lash='#8a5a30'), smile=s, open=o, arm=arm('#138a7d', skin=sk), hand=hand('#7a4b28', 'leather', cuff='#5a3318'), scarf=sc)

def mads():  # little red head: a mop of curls, freckles, gappy grin, striped top and dungarees
    b, h, sk = Part(), Part(), '#fbd9bd'
    t = torso('#fff3d6', belly=(.27, .2, .22)); b.add(t, '#fff3d6', 'cloth')
    for y, r in ((.3, .272), (.4, .285), (.49, .27)): b.add(torus(r * 1.0, .024, (0, y, .0), (H, 0, 0), sc=(.96, .72, 1)), '#2f9e8f', 'cloth')
    b.add(fuse([ball((.285, .2, .235), (0, .1, .01)), box(.36, .24, .1, (0, .28, .165), (-.12, 0, 0), b=.04)], 800, .02, 3), '#3d6fb0', 'cloth', c2='#4a80c4'); legs(b, '#3d6fb0', '#e2561c', r=.11, sock='#2f9e8f'); b.add(box(.2, .12, .03, (0, .26, .225), (-.12, 0, 0), b=.014), '#335f9a', 'cloth').add(tube([(-.09, .315, .24), (0, .31, .246), (.09, .315, .24)], .006, 4, 4), '#f5b81f', 'cloth')
    for x in (-1, 1):
        strap(b, [(x * .14, .37, .205), (x * .17, .52, .1), (x * .16, .54, -.06), (x * .08, .34, -.22), (x * -.04, .16, -.23)], .036, '#3d6fb0', 'cloth'); b.add(cyl(.032, .032, .03, (x * .14, .375, .23), (H, 0, 0), 12, .008), '#e8b93a', 'brass'); b.add(torus(.112, .024, (x * .195, .1, .4), (0, 0, 0), seg=16, m=6), '#8fb8e8', 'cloth')
    head(h, sk, .043, cheek=.145, jaw=(.12, -.16, .15), nz=.325, ear=.085); freckle(h); brow(h, '#c24a18', r=.022, y=.21, tilt=.2); cs = ['#e2561c', '#f07a2e', '#d04a16']
    h.add(ball((.33, .31, .32), (0, .14, -.06)), '#cf4a18', 'hair')
    for q in range(38):  # each curl is a little coil
        u = 1 - q / 37 * 1.42; r = math.sqrt(max(0, 1 - u * u)); a = q * 2.39996; d = np.array([cos(a) * r, u, sin(a) * r])
        if d[2] > .3 and u < .62: continue
        c = np.array([0, .13, -.06]) + d * .335; e = np.cross(d, [0, 1, .2]); e /= np.linalg.norm(e); f = np.cross(d, e); w = .072 + .014 * sin(q * 5)
        h.add(tube([c + (e * cos(t * 1.5) + f * sin(t * 1.5)) * w * (1 - t * .13) + d * t * .022 for t in range(6)], [.045, .056, .05, .02], 11, 18), cs[q % 3], 'hair', c2=cs[(q + 1) % 3])
    s, o = mouth(w=.1, d=.045); s.add(ball((.062, .024, .02), (0, -.112, .312), seg=10), '#5a141c', 'wet').add(box(.036, .03, .02, (-.036, -.1, .322), b=.007), '#ffffff', 'wet').add(box(.034, .028, .02, (.04, -.1, .321), b=.007), '#ffffff', 'wet'); tip = Part()
    for q, (x, z, k) in enumerate(((0, 0, 1), (.09, -.03, .75), (-.08, .02, .8), (.02, -.09, .7))):
        tip.add(tube([(x * (.5 + t * .14) + sin(t * 1.5) * .035 * k, t * .034 * k, z * (.5 + t * .14) + cos(t * 1.5) * .035 * k) for t in range(6)], [.045 * k, .05 * k, .04 * k, .012], 11, 18), cs[q % 3], 'hair', c2=cs[(q + 1) % 3])
    return dict(body=b, head=h, eyes=eyes(iris='#3f86c8', r=.1, lash='#8a3a1c'), smile=s, open=o, arm=arm('#fff3d6', skin=sk), hand=hand(sk), tip=[tip])

def luna():  # scruffy dark wire terrier: shaggy brows and beard, red bandana, busy tail
    b, h = Part(), Part(); dk, md, lt = '#39343a', '#5f585d', '#a59c9e'
    b.add(torso(dk, 'fur', tris=700), dk, 'fur', c2='#454043'); shag(b, [dk, '#4a4548', md], 60, (0, .28, -.01), (.28, .33, .23), .062, .13, 1, lambda d: not (d[2] > .55 and d[1] > .1)); shag(b, [lt, '#827a7d'], 26, (0, .27, .1), (.17, .22, .15), .045, .1, 3, lambda d: d[2] > .2)
    for s in (1, -1):
        b.add(tube([(s * .12, .03, .02), (s * .2, .07, .2), (s * .2, -.02, .4)], [.12, .11, .075], 9, 5), dk, 'fur').add(fuse([ball((.08, .06, .11), (s * .2, -.05, .46))] + [ball(.035, (s * .2 + (q - 1) * .045, -.06, .55)) for q in range(3)], 260, .016, 2), md, 'fur')
    b.add(torus(.2, .05, (0, .55, 0), (H, 0, 0)), '#d8322c', 'cloth').add(plate([(-.19, .02), (.19, .02), (0, -.25)], .035, (0, .52, .215), (-.28, 0, 0), .014), '#d8322c', 'cloth').add(ball((.045, .035, .035), (0, .53, -.21), seg=9), '#b02420', 'cloth')
    for x, y in ((-.06, .46), (.06, .46), (0, .38), (0, .485)): b.add(ball((.017, .017, .008), (x, y, .238 + (.46 - y) * .28), seg=7), '#fff3d6', 'cloth')
    b.add(cyl(.036, .036, .012, (.0, .3, .3), (H - .2, 0, 0), 14, .004), '#e8b93a', 'brass')
    h.add(fuse([ball((.29, .3, .28), (0, .12, 0)), ball((.14, .11, .2), (0, .01, .3)), ball((.12, .07, .15), (0, -.09, .26)), ball(.1, (.1, .02, .22)), ball(.1, (-.1, .02, .22)), cyl(.13, .15, .3, (0, -.2, -.03))], 1100, .02, 5), dk, 'fur', c2='#454043'); h.add(ball((.075, .055, .055), (0, .085, .5), seg=14), '#0f0e11', 'wet').add(ball((.02, .012, .01), (.025, .115, .54), seg=6), '#ffffff', 'glow')
    shag(h, [dk, '#4a4449', '#544d52'], 78, (0, .13, -.02), (.29, .3, .28), .064, .14, 3, lambda d: d[2] < .5 and d[1] > -.75)
    for s in (1, -1):
        for q in range(6): x = .045 + q * .03; h.add(tube([(s * x, .24 + .01 * sin(q), .27 - q * .012), (s * (x + .015), .3, .33 - q * .015), (s * (x + .03), .26 - q * .006, .41 - q * .02)], [.024, .028, .003], 5, 4, .6), (lt, '#827a7d')[q % 2], 'fur')
        for q in range(8): z = .46 - q * .035; x = .03 + q * .016; h.add(tube([(s * x, -.02, z), (s * (x + .03), -.1, z + .02), (s * (x + .035), -.23 + q * .012, z + .01 - q * .012)], [.03, .036, .003], 5, 4, .6), (lt, '#827a7d', '#b4adae')[q % 3], 'fur')
    sm, _ = mouth(-.06, .455, .06, .03, '#0f0e11', False, .009); o = Part().add(ball((.07, .05, .06), (0, -.085, .4), seg=12), '#5a141c', 'wet').add(tube([(0, -.07, .4), (0, -.075, .48), (.01, -.17, .5)], [.035, .042, .035], 9, 6, .35), '#f08a90', 'wet')
    ears = []
    for s in (-1, 1):
        q = Part().add(fuse([tube([(0, -.02, 0), (s * .05, .09, 0), (s * .1, .1, .07), (s * .12, 0, .13)], [.08, .1, .085, .02], 9, 8, .4)], 260, .018, 2), '#262225', 'fur'); shag(q, ['#3a3638', '#4a4548'], 12, (s * .07, .06, .05), (.07, .06, .06), .026, .07, 2); ears.append(q)
    w = Part().add(tube([(0, 0, 0), (0, .17, -.02), (0, .34, .03)], [.055, .06, .02], 8, 6), dk, 'fur'); 
    for i in range(16): a = i * 2.4; y = .04 + i * .019; w.add(tube([(0, y, 0), (cos(a) * .07, y + .03, sin(a) * .07), (cos(a) * .1, y + .1, sin(a) * .1)], [.03, .032, .003], 5, 3, .6), (dk, '#4a4548', md)[i % 3], 'fur')
    a = Part().add(tube([(0, 0, 0), (0, .01, .4), (0, 0, 1)], [.1, .09, .065], 10, 6), dk, 'fur')
    for i in range(14): t = i / 14; an = i * 2.4; a.add(tube([(cos(an) * .06, sin(an) * .06, t), (cos(an) * .105, sin(an) * .1, t + .06), (cos(an) * .12, sin(an) * .11 - .02, t + .16)], [.03, .03, .003], 5, 3, .6), (dk, '#4a4548', md)[i % 3], 'fur')
    return dict(body=b, head=h, eyes=eyes(.122, .25, .083, '#7a4a22', 1.1, .25), smile=sm, open=o, arm=a, hand=hand(md, 'fur', 1.05, fingers=3), ears=ears, wag=[w])

def robot():  # home-made robot: riveted panels, screen face, antenna, vacuum-hose arms
    b, h = Part(), Part(); g, dg, rd = '#c9d2dc', '#7d8896', '#e8432e'
    b.add(box(.56, .5, .42, (0, .3, 0), b=.07, seg=3), g, 'steel').add(box(.46, .16, .36, (0, .03, 0), b=.05), dg, 'steel').add(box(.38, .28, .03, (0, .33, .21), b=.014), '#1c2836', 'plastic').add(box(.43, .33, .02, (0, .33, .202), b=.012), rd, 'paint')
    for x, c in ((-.12, '#3fe0d0'), (-.03, '#ffd21f'), (.06, '#ff5f4a')): b.add(ball((.03, .03, .015), (x, .42, .228), seg=9), c, 'glow')
    b.add(cyl(.062, .062, .02, (-.09, .3, .23), (H, 0, 0), 18, .006), '#fff3d6').add(box(.01, .055, .01, (-.075, .32, .243), (0, 0, -.6), b=.003), rd)
    for q in range(4): b.add(box(.022, .03 + q * .022, .012, (.03 + q * .032, .26 + q * .011, .23), b=.004), '#3fe0d0', 'glow')
    for x in (-1, 1):
        for y in (.12, .48): b.add([ball((.016, .016, .01), (x * .235, y, .205), seg=7), ball((.016, .016, .01), (x * .235, y, -.205), seg=7)], dg, 'steel')
        b.add(cyl(.115, .115, .09, (x * .31, .45, 0), (0, 0, H), 20, .02), rd, 'paint').add(cyl(.06, .06, .05, (x * .35, .45, 0), (0, 0, H), 6, .01), dg, 'steel')
        for q in range(7): t = q / 6; b.add(torus(.07, .021, (x * (.13 + t * .07), .05 + .06 * sin(t * 2), .1 + t * .33), (.3 * t, 0, 0), seg=14, m=6), '#3a4452', 'rubber')
        b.add(box(.17, .1, .26, (x * .21, -.02, .52), b=.035), rd, 'paint').add(box(.18, .03, .28, (x * .21, -.075, .52), b=.01), '#22252e', 'rubber')
    for q in range(4): b.add(torus(.085 + .01 * (q % 2), .018, (0, .57 + q * .026, 0), (H, 0, 0), seg=18, m=6), '#3a4452', 'rubber')
    b.add(box(.36, .34, .1, (0, .3, -.24), b=.03), rd, 'paint')
    for y in (.2, .27, .34, .41): b.add(box(.25, .028, .02, (0, y, -.29), b=.006), '#5a1512')
    b.add(torus(.075, .02, (0, .3, -.33), (0, 0, 0), seg=16, m=7), '#e8b93a', 'brass').add(box(.05, .13, .025, (0, .3, -.35), b=.01), '#e8b93a', 'brass')  # wind-up key
    h.add(box(.7, .54, .52, (0, .13, 0), b=.09, seg=3), g, 'steel').add(box(.6, .42, .06, (0, .13, .25), b=.05), dg, 'steel').add(box(.55, .37, .04, (0, .13, .272), b=.03, seg=3), '#0e151e', 'glass')
    for x in (-1, 1):
        h.add(cyl(.115, .115, .08, (x * .375, .13, 0), (0, 0, H), 20, .02), rd, 'paint').add(cyl(.075, .05, .05, (x * .43, .13, 0), (0, 0, x * -H), 16, .008), dg, 'steel')
        for y in (-.09, .35): h.add([ball((.016, .016, .01), (x * .3, y, .262), seg=7), ball((.016, .016, .01), (x * .29, y, -.262), seg=7)], dg, 'steel')
    for y in (.02, .1, .18, .26): h.add(box(.34, .03, .02, (0, y, -.262), b=.006), '#24313f')
    h.add(box(.42, .05, .3, (0, .41, -.02), b=.02), dg, 'steel').add(cyl(.05, .07, .05, (.16, .43, -.05), seg=14, b=.012), '#22252e', 'rubber').add(torus(.1, .016, (-.1, .44, -.02), (0, H, 0), arc=pi, seg=18, m=6), rd, 'paint')
    e = Part()
    for x in (-1, 1): e.add(box(.13, .17, .012, (x * .14, 0, .296), b=.035), '#3fe0d0', 'glow').add(box(.04, .05, .014, (x * .14 - .025, .04, .298), b=.012), '#ffffff', 'glow')
    s = Part().add(tube([(-.11, -.0, .297), (-.05, -.03, .299), (.05, -.03, .299), (.11, -.0, .297)], .011, 6, 8, .5), '#3fe0d0', 'glow'); o = Part().add(box(.19, .11, .012, (0, -.012, .296), b=.03), '#ffd21f', 'glow')
    for x in (-.045, 0, .045): o.add(box(.008, .1, .014, (x, -.012, .298), b=0), '#0e151e')
    an = Part().add(cyl(.016, .022, .26, (0, .13, 0), seg=8), dg, 'steel').add(ball(.062, (0, .31, 0), seg=14), '#ff5f4a', 'glow')
    for q in range(5): an.add(torus(.03, .009, (0, .03 + q * .02, 0), (H, 0, 0), seg=12, m=5), '#e8b93a', 'brass')
    a = Part().add(tube([(0, 0, 0), (0, 0, 1)], .055, 10, 3), '#3a4452', 'rubber')
    for q in range(11): a.add(torus(.063, .024, (0, 0, .06 + q * .088), seg=14, m=6, sc=(1, 1, 1.5)), '#5a6573' if q % 2 else '#4a5462', 'rubber')
    k = Part().add(cyl(.075, .075, .08, (0, 0, -.03), (H, 0, 0), 16, .015), rd, 'paint').add(tube([(.05, 0, .01), (.085, .05, .06), (.03, .07, .12)], [.032, .034, .02], 8, 6), rd, 'paint').add(tube([(-.05, 0, .01), (-.085, .05, .06), (-.03, .07, .12)], [.032, .034, .02], 8, 6), rd, 'paint').add(tube([(0, -.03, .01), (0, -.06, .07), (0, -.02, .13)], [.032, .034, .02], 8, 6), rd, 'paint')
    return dict(body=b, head=h, eyes=e, smile=s, open=o, arm=a, hand=k, ant=[an])

def trex():  # big jaw, tiny arms, long tail
    b, h = Part(), Part(); g, dg, cr, sp = '#5fa83e', '#3d7a27', '#e9e4a8', '#e8703a'
    b.add(fuse([ball((.32, .32, .29), (0, .18, -.02)), ball((.25, .26, .23), (0, .42, .02)), cyl(.17, .22, .25, (0, .62, .02)), ball(.15, (.22, .08, .08)), ball(.15, (-.22, .08, .08))], 1100, .022, 6), g, 'skin', c2='#6cb848')
    b.add(fuse([ball((.23, .28, .22), (0, .2, .11)), ball((.17, .22, .17), (0, .42, .11))], 500, .022, 5), cr, 'skin')
    for q in range(6): y = .02 + q * .085; w = .2 - abs(q - 1.5) * .02; z = .318 - abs(y - .19) ** 1.6 * .32; b.add(tube([(-w, y + .03, z - .13), (-w * .5, y, z - .025), (0, y - .006, z), (w * .5, y, z - .025), (w, y + .03, z - .13)], .008, 5, 10), '#c9c27c', 'skin')
    for s in (1, -1):
        b.add(fuse([tube([(s * .2, .05, 0), (s * .3, .1, .2), (s * .27, -.02, .36)], [.15, .15, .09], 10, 6), ball((.12, .07, .15), (s * .27, -.08, .44)), *[ball((.045, .04, .06), (s * .27 + (q - 1) * .07, -.09, .57)) for q in range(3)]], 620, .02, 4), g, 'skin')
        for q in range(3): b.add(cyl(.002, .03, .08, (s * .27 + (q - 1) * .07, -.095, .64), (H, 0, 0), 7), '#fffaf0', 'wet')
        for i in range(7): a = i * 1.7; b.add(ball((.04, .035, .014), (s * (.2 + .06 * sin(a)), .16 + i * .055, -.2 - .03 * cos(a)), (0, s * -.7 + pi, 0), 8), dg, 'skin')
    def spine(p, y, z, r, sz): p.add(plate([(-sz * .75, 0), (0, sz * 1.25), (sz * .55, sz * .1)], sz * .45, (0, y, z), (r, -H, 0), sz * .12), sp, 'skin')
    for q in range(5): spine(b, .62 - q * .13, -.19 - q * .035, -.9 - q * .1, .11)
    h.add(cut(fuse([ball((.25, .22, .27), (0, .2, -.05)), ball((.21, .15, .25), (0, .17, .3)), ball((.17, .1, .12), (0, .15, .5)), ball(.1, (.17, .32, .1)), ball(.1, (-.17, .32, .1)), ball(.07, (.09, .23, .52)), ball(.07, (-.09, .23, .52)), ball(.13, (.18, .1, .02)), ball(.13, (-.18, .1, .02)), cyl(.17, .19, .3, (0, .0, -.12))], 1800, .02, 5), box(.6, .16, .7, (0, -.0, .42), b=0)), g, 'skin', c2='#74c04e')
    h.add(ball((.17, .03, .28), (0, .075, .28), seg=14), '#8a2530', 'wet')
    for x in (-1, 1):
        h.add(ball((.022, .016, .014), (x * .085, .262, .578), seg=8), '#23471a', 'skin'); h.add(tube([(x * .08, .365, .21), (x * .17, .41, .17), (x * .26, .36, .06)], [.02, .034, .015], 7, 6), dg, 'skin')
        for q in range(6): z = .1 + q * .075; w = .205 - max(0, q - 3) * .03; h.add(cyl(.024, .002, .075 + .02 * (q % 2), (x * w, .05, z), (0, 0, 0), 7), '#fffaf0', 'wet')
        for q in range(2): h.add(cyl(.024, .002, .08, (x * (.035 + q * .06), .05, .575 - q * .03), seg=7), '#fffaf0', 'wet')
        for i in range(4): h.add(ball((.012, .035, .03), (x * (.245 - i * .004), .2 + .05 * sin(i * 2), -.12 + i * .05), (0, 0, x * .1), 7), dg, 'skin')
    for y, z, r in ((.425, .02, -.15), (.41, -.12, -.45), (.33, -.25, -.95)): spine(h, y - .02, z, r, .12)
    e = Part()
    for x in (-1, 1): e.add(ball((.072, .085, .085), (x * .185, 0, .125), seg=16), '#ffe27a', 'wet').add(ball((.03, .062, .05), (x * .222, 0, .172), (0, x * .6, 0), 12), INK, 'wet').add(ball(.013, (x * .228, .035, .205), seg=6), '#ffffff', 'glow')
    j = Part().add(fuse([ball((.19, .075, .26), (0, -.07, .25)), ball((.15, .06, .1), (0, -.06, .46)), ball((.17, .08, .14), (0, -.05, .06))], 600, .02, 4), g, 'skin').add(ball((.16, .05, .24), (0, -.105, .25), seg=14), cr, 'skin').add(ball((.15, .02, .22), (0, -.012, .28), seg=12), '#8a2530', 'wet').add(tube([(0, .0, .14), (0, .02, .3), (0, .015, .43)], [.06, .07, .035], 9, 6, .3), '#f07a78', 'wet')
    for x in (-1, 1):
        for q in range(5): j.add(cyl(.002, .022, .07, (x * (.172 - max(0, q - 2) * .022), .02, .15 + q * .075), seg=7), '#fffaf0', 'wet')
    tl = []
    for r in (.24, .17, .11): q = Part().add(ball((r, r * .92, r * 1.55), (0, 0, -r * .7), seg=16), g, 'skin', c2='#6cb848').add(ball((r * .72, r * .7, r * 1.35), (0, -r * .28, -r * .66), seg=12), cr, 'skin'); spine(q, r * .82, -r * .5, -.2, r * .55); tl.append(q)
    return dict(body=b, head=h, eyes=e, arm=Part().add(tube([(0, 0, 0), (0, .02, .5), (0, 0, 1)], [.07, .062, .045], 9, 5), g, 'skin'), hand=Part().add(ball((.05, .045, .055), seg=10), g, 'skin').add([tube([(x, .02, .02), (x * 1.4, .035, .075), (x * 1.4, 0, .1)], [.024, .022, .018], 6, 4) for x in (-.03, .03)], g, 'skin').add([cyl(.002, .016, .045, (x * 1.4, -.02, .11), (2.4, 0, 0), 6) for x in (-.03, .03)], '#fffaf0', 'wet'), jaw=[j], tail=tl)

def feather(p, a, b, w, col, t=.012, rib='#d8ccb2'):
    a, b = np.array(a, float), np.array(b, float); m = (a + b) / 2; p.add(tube([a, a * .7 + b * .3, a * .3 + b * .7, b], [w * .5, w, w * .8, w * .12], 8, 7, t / w), col, 'fur')
def chicken():  # round white hen: comb, wattle, beak, feathered wings
    b, h = Part(), Part(); w, cr = '#fffaf0', '#eadfc8'
    b.add(fuse([ball((.35, .33, .36), (0, .24, 0)), ball((.24, .25, .22), (0, .48, .04)), ball((.2, .16, .2), (0, .3, .22)), ball((.17, .2, .2), (0, .36, -.26))], 1100, .024, 6), cr, 'fur', c2=w)
    for r in range(4):
        for q in range(7): a = (q - 3) * .36 + (r % 2) * .18; y = .5 - r * .105; R = .25 + .045 * r; b.add(tube([(sin(a) * R * .9, y + .04, cos(a) * R * .86 + .03), (sin(a) * (R + .035), y - .01, cos(a) * (R + .03) + .04), (sin(a) * (R + .03), y - .085, cos(a) * (R + .02) + .04)], [.03, .055, .012], 6, 4, .35), (w, '#f3ead6')[(q + r) % 2], 'fur')
    for x in range(5): t = (x - 2); feather(b, (t * .05, .4, -.36), (t * .15, .74 - abs(t) * .06, -.62), .085, (w, cr)[x % 2], .022)
    for x in range(4): t = (x - 1.5); feather(b, (t * .06, .36, -.36), (t * .19, .56, -.66), .075, (cr, w)[x % 2], .022)
    for s in (1, -1):
        b.add(tube([(s * .13, .02, .1), (s * .17, .02, .3), (s * .18, -.1, .42)], [.1, .06, .03], 9, 6), w, 'fur')
        for q in (-1, 0, 1): b.add(tube([(s * .18, -.1, .42), (s * .18 + q * .05, -.115, .5), (s * .18 + q * .085, -.13, .57)], [.026, .024, .008], 6, 4), '#f0962a', 'skin')
    h.add(fuse([ball((.27, .29, .27), (0, .11, 0)), ball(.12, (.12, .02, .13)), ball(.12, (-.12, .02, .13)), cyl(.17, .26, .3, (0, -.14, -.02))], 1000, .02, 5), cr, 'fur', c2=w)
    for q in range(12): a = q * pi / 6 + .2; h.add(tube([(sin(a) * .2, -.1, cos(a) * .2), (sin(a) * .27, -.17, cos(a) * .27), (sin(a) * .29, -.27, cos(a) * .29)], [.04, .06, .01], 6, 4, .4), (w, '#f3ead6')[q % 2], 'fur')
    h.add(fuse([tube([(0, .115, .22), (0, .11, .34), (0, .055, .46)], [.095, .075, .012], 10, 6), ball((.09, .05, .08), (0, .1, .25))], 420, .015, 2), '#f5a81f', 'plastic').add(tube([(0, .045, .22), (0, .035, .33), (0, .015, .39)], [.07, .05, .01], 8, 5), '#dd8a12', 'plastic').add([ball((.011, .008, .012), (x, .145, .34), seg=6) for x in (-.03, .03)], '#7a4a08')
    for x in (-1, 1): h.add(tube([(x * .035, .015, .25), (x * .05, -.05, .3), (x * .045, -.12, .3)], [.025, .05, .038], 8, 6, .55), '#e2382c', 'skin').add(ball((.05, .035, .02), (x * .19, .04, .2), (0, x * .75, 0), 9), '#ffb8a0', 'skin').add(ball((.085, .1, .02), (x * .155, .15, .2), (0, x * .55, 0), 12), '#f7c9b4', 'skin')
    t = Part().add(fuse([tube([(0, -.03, .16), (0, .04, .17), (0, .1, .13)], [.05, .06, .03], 8, 5, 1), tube([(0, -.03, .04), (0, .1, .05), (0, .2, .0)], [.06, .068, .03], 8, 5, 1), tube([(0, -.03, -.08), (0, .07, -.09), (0, .15, -.16)], [.06, .062, .03], 8, 5, 1), tube([(0, -.05, -.17), (0, -.0, -.22), (0, .04, -.29)], [.05, .05, .02], 8, 5, 1)], 620, .016, 2).at(sc=(.55, 1, 1)), '#d62f24', 'skin', c2='#f04a3a')
    a = Part().add(tube([(0, 0, 0), (0, 0, .5), (0, -.02, 1)], [.09, .085, .045], 9, 5), w, 'fur')
    for r in range(2):
        for q in range(7): z = .12 + q * .135; L = (.3 - q * .012) * (1 - r * .38); feather(a, (.01 + r * .035, -.02, z), (.02 + r * .05, -.02 - L, z + .09), .078, ((w, cr), (cr, w))[r][q % 2], .02)
    return dict(body=b, head=h, eyes=eyes(.155, .195, .078, '#e08a1a', 1.12, .5, lash=None), arm=a, hand=Part().add([tube([(x, -.02, -.05), (x * 1.5, .02, .05), (x * 1.2, .0, .13)], [.03, .036, .012], 6, 5, .6) for x in (-.04, 0, .04)], w, 'fur'), tip=[t])

def nick():  # fire fighter: leather-front helmet, turnout coat with reflective tape, air tank
    b, h, sk = Part(), Part(), '#eebf98'; tan, ye, sv = '#c9a35a', '#e8ff5a', '#dfe5ea'
    b.add(torso(tan, chest=(.3, .25, .22), belly=(.295, .22, .23), sh=.13), '#b98f45', 'cloth', c2='#d3ae66'); legs(b, '#b98f45', '#22252e', '#f5c81f', r=.125, big=1.15)
    for s in (1, -1): b.add(torus(.112, .03, (s * .195, .1, .36), (0, .15 * s, 0), seg=18, m=6, sc=(1, 1, 1.4)), ye, 'cloth')
    for y, R in ((.08, .292), (.3, .298)): b.add(torus(R, .04, (0, y, .005), (H, 0, 0), seg=30, m=6, sc=(1, .78, 1)), ye, 'cloth').add(torus(R + .014, .017, (0, y, .005), (H, 0, 0), seg=30, m=6, sc=(1, .78, 1.2)), sv, 'steel')
    b.add(box(.06, .5, .03, (0, .27, .225), b=.01), '#22252e', 'cloth')
    for y in (.17, .38, .47): b.add(box(.13, .035, .03, (0, y, .245 - max(0, y - .3) * .25), (-.1, 0, 0), b=.01), sv, 'steel')
    b.add(fuse([torus(.16, .06, (0, .585, 0), (H, 0, 0)), torus(.18, .05, (0, .54, 0), (H, 0, 0))], 420, .02, 3), '#22252e', 'cloth').add(box(.11, .13, .06, (.19, .42, .19), (-.15, .4, 0), b=.015), '#22252e', 'plastic').add(cyl(.008, .012, .12, (.225, .53, .17), seg=6), '#22252e').add(ball(.012, (.17, .45, .225), seg=6), '#ff3b30', 'glow')
    b.add(cyl(.125, .125, .4, (0, .3, -.32), seg=22, b=.05), '#f5c81f', 'paint').add(ball((.12, .07, .12), (0, .5, -.32)), '#f5c81f', 'paint').add(cyl(.035, .04, .08, (0, .58, -.32), seg=12, b=.01), sv, 'steel').add(cyl(.05, .05, .03, (0, .62, -.32), seg=8, b=.008), '#22252e')
    for y in (.2, .4): b.add(torus(.128, .018, (0, y, -.32), (H, 0, 0), seg=20, m=6), '#22252e', 'cloth')
    b.add(tube([(0, .58, -.36), (.18, .56, -.3), (.27, .44, -.1), (.22, .35, .14), (.16, .4, .2)], .019, 7, 14), '#22252e', 'rubber')
    for x in (-1, 1): strap(b, [(x * .15, .53, .16), (x * .17, .585, .03), (x * .16, .52, -.18)], .034, '#22252e', 'cloth')
    head(h, sk, .062, jaw=(.155, -.17, .12), cheek=.13, wide=1.02); br = '#6b4326'; brow(h, br, r=.028, tilt=-.05, y=.185)
    h.add(fuse([ball((.33, .27, .3), (0, .1, -.05)), *[tube([(s * .315, .12, .1), (s * .325, .0, .1), (s * .3, -.1, .13)], [.035, .04, .02], 7, 5) for s in (1, -1)]], 500, .02, 3), br, 'hair'); h.add(tube([(-.11, -.095, .3), (-.05, -.07, .345), (0, -.078, .355), (.05, -.07, .345), (.11, -.095, .3)], [.014, .034, .028, .034, .014], 8, 10, .8), br, 'hair')
    r = '#d8262c'; h.add(lathe([(0, .29), (.12, .275), (.23, .21), (.31, .1), (.345, 0), (.35, -.04), (.33, -.05)], (0, .26, -.03), (-.04, 0, 0), 30).at(sc=(1, 1, 1.07)), r, 'paint')
    br_ = lathe([(.3, .02), (.4, .0), (.46, -.035), (.462, -.055), (.4, -.03), (.3, -.01)], (0, 0, 0), (0, 0, 0), 32).warp(lambda x, y, z: (x * .95, y - (max(0, -z) ** 2) * .55, z * (1.28 if z < 0 else 1.0) - .03)); h.add(br_.at((0, .23, 0), (-.03, 0, 0)), r, 'paint').add(torus(.462, .012, (0, 0, 0), (H, 0, 0), seg=32, m=5).warp(lambda x, y, z: (x * .95, y - .045 - (max(0, -z) ** 2) * .55, z * (1.28 if z < 0 else 1.0) - .03)).at((0, .23, 0), (-.03, 0, 0)), '#22252e', 'rubber')
    for a in (-1.05, -.52, 0, .52, 1.05): h.add(tube([(sin(a) * q[0] , .26 + q[1], cos(a) * q[0] * 1.07 - .03) for q in ((.345, .0), (.31, .115), (.225, .225), (.1, .29), (0, .3))], .015, 6, 8), '#a81a20', 'paint').add(tube([(-sin(a) * q[0], .26 + q[1], -cos(a) * q[0] * 1.07 - .03) for q in ((.345, .0), (.31, .115), (.225, .225), (.1, .29), (0, .3))], .015, 6, 8), '#a81a20', 'paint')
    sh = [(-.1, .13), (0, .17), (.1, .13), (.105, -.02), (.06, -.1), (0, -.135), (-.06, -.1), (-.105, -.02)]; h.add(plate(sh, .035, (0, .385, .325), (-.42, 0, 0), .012), '#f5c81f', 'brass').add(star(.062, .03, (0, .41, .345), (-.42, 0, 0)), r, 'paint').add(text('5', .085, .02, (0, .33, .366), (-.42, 0, 0)), '#22252e').add(torus(.36, .016, (0, .245, -.03), (H, 0, 0), sc=(1, 1.07, 1.8)), ye, 'cloth')
    for s in (1, -1): h.add(tube([(s * .34, .22, .03), (s * .335, .0, .09), (s * .18, -.2, .18), (0, -.262, .2)], .012, 6, 9, .6), '#22252e', 'cloth')
    s, o = mouth(-.14, .312, .08); p = Part().add(cyl(.105, .115, .03, (0, -.035, 0), seg=18, b=.008), sv, 'steel').add(lathe([(.09, -.03), (.088, .02), (.06, .06), (0, .072)], seg=16), '#ff3b30', 'glow').add(box(.07, .1, .04, (.07, .01, 0), b=.01), '#4aa8ff', 'glow')
    a = arm(tan, .115, .085, c2='#d3ae66'); a.add(torus(.108, .026, (0, 0, .5), seg=18, m=6, sc=(1, 1, 1.6)), ye, 'cloth').add(torus(.12, .012, (0, 0, .5), seg=18, m=5, sc=(1, 1, 1.6)), sv, 'steel').add(torus(.094, .022, (0, 0, .82), seg=18, m=6, sc=(1, 1, 1.6)), ye, 'cloth')
    return dict(body=b, head=h, eyes=eyes(iris='#4a7fae', r=.086, lash='#8a5a3c'), smile=s, open=o, arm=a, hand=hand('#2b2f38', 'leather', 1.15, cuff='#f5c81f'), prop=[p])

def patrick():  # bohemian German: long wild hair, beard, round purple specs, feathered felt hat, patchwork coat, beads
    b, h, sk = Part(), Part(), '#f0c8a4'; cs = ['#e8a02e', '#2f9e8f', '#c2468a', '#e2543f', '#3d6fb0', '#8fb83a']
    b.add(torso('#7a4fb0'), '#6a42a0', 'cloth', c2='#8a5cc4'); legs(b, '#8a6a3a', '#5a3a20', '#d9b98a', big=1.1)
    for q in range(18):
        a = q * .698 + (q > 8) * .35; y = .39 if q > 8 else .15; R = (.268, .205) if q > 8 else (.268, .222); b.add(box(.15, .16, .022, (sin(a) * R[0], y, cos(a) * R[1]), (0, a, .1 * (q % 3 - 1)), b=.009), cs[(q * 5) % 6], 'cloth')
        for d in (-1, 1): b.add(tube([(sin(a + d * .2) * R[0] * 1.045, y - .05, cos(a + d * .2) * R[1] * 1.045), (sin(a + d * .2) * R[0] * 1.045, y + .05, cos(a + d * .2) * R[1] * 1.045)], .006, 4, 2), '#fff3d6', 'cloth')
    for s in (1, -1): b.add(tube([(s * .13, .58, .06), (s * .1, .48, .19), (s * .05, .3, .235), (s * .05, .02, .24)], [.04, .05, .035, .035], 8, 9, .45), '#5a3690', 'cloth')
    b.add(box(.1, .3, .03, (0, .36, .2), (-.08, 0, 0), b=.01), '#fff3d6', 'cloth')
    for q in range(13): a = -1.5 + q * .25; b.add(ball(.026, (sin(a) * .16, .5 - cos(a) * .15, .19 + cos(a) * .05), seg=8), cs[q % 6], 'wood')
    b.add(torus(.045, .011, (0, .29, .25), seg=16, m=6), '#e8b93a', 'brass').add([tube([(0, .33, .25), (0, .25, .25)], .007, 5, 2), tube([(0, .29, .25), (.03, .262, .25)], .007, 5, 2), tube([(0, .29, .25), (-.03, .262, .25)], .007, 5, 2)], '#e8b93a', 'brass')
    head(h, sk, .068, cheek=.12, jaw=(.13, -.18, .13), ear=.04); hc, l = '#7a4c26', '#b07a44'; brow(h, hc, r=.026, y=.195, tilt=.15)
    lk = [ball((.335, .3, .31), (0, .1, -.07))]
    for s in (1, -1):
        for q in range(6): x = .29 + .035 * (q % 2); z = .13 - q * .07; lk.append(tube([(s * .27, .14, z), (s * (x + .05), -.05, z + .02), (s * (x + .01), -.24, z - .01), (s * (x + .08), -.42 + (q % 3) * .04, z + .03)], [.06, .075, .06, .008], 7, 9))
    h.add(fuse(lk, 1500, .019, 1, .4), hc, 'hair', c2='#94612f')
    bd = [tube([(x * .075, -.13 - .01 * abs(x), .27 - abs(x) * .028), (x * .085, -.26, .3 - abs(x) * .03), (x * .055 + .02 * sin(x * 3), -.42 + abs(x) * .045, .27 - abs(x) * .015)], [.05, .06, .006], 7, 6) for x in range(-3, 4)] + [ball((.2, .1, .12), (0, -.18, .17))]
    h.add(fuse(bd, 900, .017, 1, .4), hc, 'hair', c2=l); h.add([tube([(0, -.075, .345), (s * .06, -.07, .35), (s * .12, -.1, .32), (s * .165, -.07, .29)], [.02, .034, .026, .006], 7, 8) for s in (1, -1)], l, 'hair')
    for x in (-1, 1): h.add(torus(.1, .013, (x * .122, .05, .338), (0, x * .16, 0), seg=26, m=6), '#e8b93a', 'brass').add(ball((.092, .092, .02), (x * .122, .05, .336), (0, x * .16, 0), 18), '#8a5af0', 'glass', c2='#c9a8ff').add(ball((.02, .035, .006), (x * .122 - .035, .085, .358), (0, x * .16, -.5), 7), '#ffffff', 'glow').add(tube([(x * .22, .06, .325), (x * .31, .06, .2), (x * .335, .05, .03)], .009, 5, 6), '#e8b93a', 'brass')
    h.add(tube([(-.025, .06, .352), (0, .075, .36), (.025, .06, .352)], .01, 5, 4), '#e8b93a', 'brass')
    fg = '#4f7a3a'; h.add(lathe([(.25, .02), (.36, .0), (.47, .02), (.5, .045), (.485, .03), (.36, -.022), (.25, -.012)], seg=34).warp(lambda x, y, z: (x, y + .05 * sin(math.atan2(x, z) * 2 + 1) * (math.hypot(x, z) / .5) ** 3, z * 1.04)).at((0, .25, -.04), (-.06, 0, .03)), fg, 'cloth')
    h.add(fuse([lathe([(0, .28), (.13, .3), (.2, .26), (.25, .1), (.3, 0), (.29, -.03), (0, -.03)], seg=26)], 700, .02, 2).warp(lambda x, y, z: (x * (1 - .25 * max(0, y - .15) * (abs(z) < .15)), y - .22 * max(0, .13 - abs(x)) * (y > .18), z)).at((0, .28, -.05), (-.08, 0, .03)), '#46702f', 'cloth', c2='#6a9a4e').add(torus(.295, .03, (0, .305, -.05), (H - .08, 0, 0), sc=(1, 1, 1.4)), '#c2468a', 'cloth').add(box(.09, .08, .03, (.27, .32, .1), (0, 1.2, 0), b=.012), '#e8b93a', 'brass')
    mane(h, (hc, '#94612f', l, '#6a3f1e'), -.46, (26, 12), .058, 84, 276, 14, wave=.035, curl=.05)
    f = Part(); f.add(tube([(0, 0, 0), (0, .16, 0), (0, .36, -.05)], [.007, .007, .003], 5, 6), '#fff3d6')
    for q in range(8):
        for s in (1, -1): t = q / 8; f.add(tube([(0, .07 + t * .25, -.03 * t), (0, .1 + t * .25, s * .05 * (1 - t * .5) - .03 * t), (0, .15 + t * .25, s * .065 * (1 - t * .6) - .04 * t)], [.014, .02, .003], 5, 3, .4), '#e2543f' if q > 5 else '#f7f2ea', 'fur')
    hr = Part(); g = [tube([(q * .07, .02, .02), (q * .095, -.22, -.03), (q * .085, -.42, .01), (q * .12, -.62 + abs(q) * .05, -.02)], [.06, .075, .062, .006], 7, 9) for q in range(-3, 4)]; hr.add(fuse(g, 900, .018, 1, .4), hc, 'hair', c2='#94612f').add(torus(.016, .02, (.24, -.4, 0), (H, 0, 0), seg=10, m=6), '#3fc0ff', 'plastic').add(torus(.016, .02, (-.17, -.44, 0), (H, 0, 0), seg=10, m=6), '#e8a02e', 'plastic')
    s, o = mouth(-.135, .325, .055, .02); a = arm('#c2468a'); a.add(box(.1, .015, .14, (0, .088, .32), b=.005), '#e8a02e', 'cloth').add(box(.1, .015, .12, (0, .075, .62), (0, .2, 0), b=.005), '#2f9e8f', 'cloth').add(torus(.085, .022, (0, 0, .92), seg=16, m=6), '#5a3690', 'cloth')
    return dict(body=b, head=h, smile=s, open=o, arm=a, hand=hand(sk).add(torus(.03, .008, (.02, .05, .1), (0, H, 0), seg=10, m=5), '#e8b93a', 'brass'), tip=[f], hair=[hr])

def adam():  # body builder: huge arms and chest, headband, and those feet
    b, h, sk = Part(), Part(), '#e2a878'; v = '#ff5f4a'; dk = '#d08f60'
    b.add(fuse([ball((.17, .13, .13), (.13, .4, .1), (0, .25, 0)), ball((.17, .13, .13), (-.13, .4, .1), (0, -.25, 0)), ball((.2, .22, .17), (0, .14, 0)), ball(.14, (.29, .47, -.01)), ball(.14, (-.29, .47, -.01)), tube([(.28, .52, -.04), (.1, .62, -.03), (0, .64, -.02)], [.08, .1, .1]), tube([(-.28, .52, -.04), (-.1, .62, -.03), (0, .64, -.02)], [.08, .1, .1]), ball((.16, .2, .12), (.15, .36, -.1)), ball((.16, .2, .12), (-.15, .36, -.1)), cyl(.12, .13, .2, (0, .64, .0))], 1500, .019, 4), sk, 'skin')
    vt = fuse([ball((.176, .142, .142), (.125, .375, .105), (0, .25, 0)), ball((.176, .142, .142), (-.125, .375, .105), (0, -.25, 0)), ball((.215, .24, .185), (0, .14, 0)), ball((.165, .215, .15), (.12, .315, -.1)), ball((.165, .215, .15), (-.12, .315, -.1))], 1100, .019, 4); b.add(vt.at((0, -.016, 0), sc=1.045), v, 'cloth')
    for x in (-1, 1): strap(b, [(x * .14, .46, .185), (x * .165, .58, .08), (x * .15, .585, -.08), (x * .1, .47, -.2)], .045, v, 'cloth')
    b.add(text('BIG', .13, .02, (0, .36, .247), (-.05, 0, 0)), '#fff3d6', 'cloth').add(torus(.215, .042, (0, -.01, 0), (H, 0, 0), sc=(1, .84, 1.2)), '#22252e', 'leather').add(box(.15, .1, .035, (0, -.01, .2), b=.015), '#e8b93a', 'brass').add(star(.035, .02, (0, -.01, .222)), '#d8322c', 'paint')
    for s in (1, -1): b.add(tube([(s * .12, 0, -.02), (s * .24, .08, .22), (s * .3, .02, .44)], [.15, .15, .1], 12, 6), '#2b3a55', 'cloth').add(torus(.105, .018, (s * .297, .025, .425), (0, s * .2, 0), seg=16, m=6), '#fff3d6', 'cloth').add(tube([(s * .3, .02, .42), (s * .31, .03, .52), (s * .31, .05, .64)], [.085, .1, .06], 10, 5), sk, 'skin')
    head(h, sk, .06, jaw=(.17, -.18, .1), cheek=.115, wide=.97, tris=1500); h.add(fuse([box(.3, .14, .16, (0, -.2, .15), b=.06)], 400, .018, 3), sk, 'skin').add(ball((.008, .02, .006), (0, -.235, .272), seg=6), dk, 'skin'); hr = '#3a2414'; brow(h, hr, r=.03, tilt=.22, y=.175, arch=.02)
    h.add(fuse([ball((.32, .27, .3), (0, .12, -.05)), box(.44, .16, .4, (0, .37, -.03), b=.05), *[box(.05, .12, .05, (-.18 + (i % 6) * .072, .455, -.18 + (i // 6) * .11), (0, .3 * i, 0), b=.015) for i in range(24)]], 1100, .02, 2), hr, 'hair', c2='#5a3a22')
    h.add([lock(a, -2, 0, -20, .034, .02, .325, .01, .5, 6) for a in range(118, 243, 12)], hr, 'hair', c2='#5a3a22'); h.add(torus(.322, .035, (0, .205, -.015), (H - .1, 0, 0), sc=(1, 1, 1.35)), '#ffffff', 'cloth').add(torus(.345, .012, (0, .205, -.015), (H - .1, 0, 0), sc=(1, 1, 1.4)), v, 'cloth'); s, o = mouth(-.12, .315, .09, .04); s.add(box(.11, .03, .02, (0, -.1, .318), b=.008), '#ffffff', 'wet')
    ft = []
    for x in (-1, 1):
        g = [box(.24, .4, .13, (0, .16, 0), b=.06, seg=3), ball((.11, .1, .1), (0, -.04, -.02)), ball((.135, .1, .085), (0, .33, .01)), tube([(0, -.02, -.02), (0, -.03, -.15), (0, -.05, -.38)], [.09, .085, .1])]
        for q in range(5): g.append(ball((.052 - q * .006, .075 - q * .007, .055 - q * .005), (x * (-.098 + q * .05), .455 - q * .024, .01)))
        p = Part().add(fuse(g, 1000, .0165, 3), sk, 'skin').add(ball((.08, .1, .02), (0, .3, .065), seg=12), dk, 'skin').add(ball((.065, .075, .02), (0, -.02, .07), seg=12), dk, 'skin')
        for q in range(5): p.add(ball((.026 - q * .003, .024 - q * .002, .012), (x * (-.098 + q * .05), .488 - q * .026, -.035), seg=8), '#f7d3b4', 'wet')
        ft.append(p)
    a = Part().add(fuse([ball((.14, .145, .17), (0, .02, .06)), ball((.135, .16, .22), (0, .035, .33)), ball((.12, .11, .2), (0, -.03, .33)), ball((.125, .12, .18), (0, 0, .64)), tube([(0, 0, .6), (0, 0, 1)], [.1, .066], 10, 5)], 620, .022, 3), sk, 'skin').add(torus(.082, .03, (0, 0, .9), seg=16, m=7, sc=(1, 1, 1.6)), '#ffffff', 'cloth').add(torus(.1, .01, (0, 0, .9), seg=16, m=5, sc=(1, 1, 1.6)), v, 'cloth')
    return dict(body=b, head=h, eyes=eyes(iris='#4a8a4a', r=.082, lash='#7a4a2c'), smile=s, open=o, arm=a, hand=hand(sk, r=1.3), feet=ft)

def bluejay():  # blue betta in a bowl of water: long rippling fins
    b, h = Part(), Part(); bl, dk, lt, vi = '#2f6df0', '#1f49c0', '#6fc4ff', '#7a4ff0'
    b.add(fuse([ball((.27, .33, .25), (0, .27, 0)), ball((.2, .16, .2), (0, .5, .02)), ball((.18, .14, .2), (0, .06, -.04))], 900, .022, 5), dk, 'wet', c2=bl).add(ball((.18, .26, .13), (0, .27, .15), seg=16), lt, 'wet', c2='#a8dcff')
    for r in range(6):
        for q in range(9): a = pi + (q - 4) * .42 + (r % 2) * .21; y = .5 - r * .085; R = .19 + .085 * sin((r + 1) * .55); b.add(ball((.05, .045, .02), (sin(a) * R, y, cos(a) * R * .95), (-.25, a, 0), 7), (bl, '#3f86ff', dk)[(q + r) % 3], 'wet')
    b.add(torus(.24, .04, (0, .57, 0), (H, 0, 0), seg=26), '#e8b93a', 'brass').add(torus(.26, .014, (0, .61, 0), (H, 0, 0), seg=26, m=6), '#c98f1f', 'brass')
    for q in range(8): a = q * pi / 4; b.add(ball(.02, (sin(a) * .28, .57, cos(a) * .28), seg=7), '#fff3d6', 'brass')
    def fin(p, pts, w, n, cs, f=.12):  # rayed fin: a fan of flattened rays
        for i in range(n): p.add(tube([np.array(q) for q in pts(i / (n - 1))], [w * .4, w, w * 1.15, w * .25], 7, 8, f), cs[i % len(cs)], 'wet')
    for s in (1, -1): fin(b, lambda t: ((s * .16, .02, .02), (s * (.24 + t * .1), .0 + t * .05, .22), (s * (.24 + t * .22), -.06 + t * .08, .44)), .055, 4, [bl, vi, lt])
    h.add(fuse([ball((.25, .28, .32), (0, .08, .0)), ball((.12, .1, .13), (0, -.0, .26)), ball((.15, .2, .2), (0, .12, -.16))], 1000, .02, 5), dk, 'wet', c2='#3f86ff').add(ball((.17, .13, .2), (0, -.05, .14), seg=14), '#8fcfff', 'wet').add(torus(.052, .028, (0, -.0, .372), seg=18, m=8, sc=(1.15, .85, 1)), '#ff8ab0', 'wet').add(ball((.045, .03, .02), (0, 0, .372), seg=9), '#7a1f3a', 'wet')
    for s in (1, -1):
        h.add(ball((.02, .035, .012), (s * .06, .06, .34), seg=6), dk, 'wet'); h.add(tube([(s * .235, .16, -.04), (s * .275, .05, -.03), (s * .235, -.08, -.02)], [.012, .02, .01], 6, 7), lt, 'wet'); h.add([tube([(s * .24, .1 - q * .05, -.08), (s * .34, .1 - q * .06, -.17), (s * .4, .08 - q * .09, -.3)], [.03, .05, .012], 7, 6, .45) for q in range(4)], vi, 'wet')
        for r in range(4):
            for q in range(3): h.add(ball((.018, .04, .038), (s * (.235 - r * .018 - q * .004), .16 - q * .075, -.1 - r * .055), (0, s * r * .1, 0), 6), (bl, '#3f86ff')[(q + r) % 2], 'wet')
    fin(h, lambda t: ((0, .3 - t * .05, .12 - t * .32), (0, .42 + .06 * sin(t * 3), .1 - t * .4), (.01, .5 + .05 * sin(t * 3), .02 - t * .5)), .05, 9, [vi, bl, lt], .2)
    c = Part(); L = .95
    for i in range(11): t = (i / 10 - .5) * 2.5; k = .82 + .18 * cos(t); c.add(tube([(0, 0, 0), (sin(t) * L * .35, .03 * (-1) ** i, -cos(t) * L * .35), (sin(t * 1.06) * L * .7 * k, .05 * (-1) ** (i + 1), -cos(t * 1.06) * L * .7 * k), (sin(t * 1.12) * L * k * 1.05, .03 * (-1) ** i, -cos(t * 1.12) * L * k * 1.05)], [.035, .08, .115, .02], 7, 10, .13), (bl, vi, lt)[i % 3], 'wet', c2=(dk, bl, bl)[i % 3], ax=2)
    a = Part(); fin(a, lambda t: ((0, 0, 0), (0, .02 - t * .08, .35), (0, .02 - t * .2, .7), (0, .02 - t * .3, 1 - t * .22)), .062, 5, [lt, bl, vi], .25)
    return dict(body=b, head=h, eyes=eyes(.185, .165, .1, '#ffd21f', 1.1, .75, lash=None, sq=.7), arm=a, hand=Part().add([tube([(x * .5, 0, -.03), (x, .02, .05), (x * 1.3, -.01, .12)], [.03, .034, .01], 6, 5, .4) for x in (-.04, 0, .04)], lt, 'wet'), cape=[c])

def bear():  # teddy bear: round ears, stitched seams, waistcoat patch, bow tie, button nose
    b, h = Part(), Part(); f, l, dk = '#b67c45', '#e6c096', '#7a4b22'
    b.add(fuse([ball((.32, .3, .3), (0, .17, 0)), ball((.25, .22, .23), (0, .43, 0)), cyl(.14, .18, .15, (0, .57, 0)), ball(.1, (0, .1, -.29))], 900, .024, 6), '#a56c38', 'fur', c2='#c48a52').add(fuse([ball((.215, .22, .15), (0, .18, .17)), ball((.16, .15, .12), (0, .38, .13))], 420, .022, 5), l, 'fur')
    for q in range(8): y = .02 + q * .06; z = .321 - abs(y - .18) ** 1.7 * .5; b.add(tube([(-.026, y - .008, z), (0, y, z + .008), (.026, y + .008, z)], .0065, 5, 3), dk, 'cloth')
    b.add(tube([(0, -.02, .28), (0, .18, .326), (0, .42, .255)], .005, 4, 8), dk, 'cloth')
    b.add(box(.14, .13, .02, (.19, .33, .2), (-.25, .7, .15), b=.008), '#5f8fd0', 'cloth')
    for s in (1, -1):
        b.add(fuse([tube([(s * .16, .06, .02), (s * .24, .06, .22), (s * .25, .05, .4)], [.14, .135, .115], 12, 6), ball((.125, .145, .085), (s * .25, .06, .47))], 520, .022, 4), f, 'fur').add(ball((.09, .105, .03), (s * .25, .055, .54), seg=14), l, 'fur').add([ball((.022, .026, .014), (s * .25 + x, .145 + (x == 0) * .015, .55), seg=7) for x in (-.05, 0, .05)], l, 'fur')
        b.add(plate([(0, .012), (s * .06, .062), (s * .16, .085), (s * .175, 0), (s * .16, -.085), (s * .06, -.062), (0, -.012)], .06, (0, .545, .225), (-.15, s * -.2, 0), .024), '#d8322c', 'cloth', c2='#f04a40')
        for x, y in ((.09, .02), (.13, -.03), (.13, .045)): b.add(ball((.012, .012, .008), (s * x, .545 + y, .27), seg=6), '#fff3d6', 'cloth')
    b.add(box(.06, .07, .06, (0, .545, .25), b=.024), '#b02420', 'cloth').add(torus(.175, .024, (0, .56, .0), (H, 0, 0), seg=20, m=6), '#b02420', 'cloth')
    h.add(fuse([ball((.36, .33, .32), (0, .11, 0)), ball(.15, (.17, .0, .1)), ball(.15, (-.17, .0, .1))], 1000, .024, 5), '#a56c38', 'fur', c2='#c48a52').add(fuse([ball((.17, .13, .13), (0, -.01, .26)), ball(.075, (.055, -.045, .33)), ball(.075, (-.055, -.045, .33))], 420, .018, 4), l, 'fur')
    h.add(fuse([ball((.07, .045, .04), (0, .055, .385)), ball((.035, .035, .035), (0, .03, .39))], 220, .012, 3), '#2f1c10', 'wet').add(ball((.022, .01, .01), (.02, .083, .412), seg=6), '#ffffff', 'glow').add(tube([(0, .02, .405), (0, -.03, .405)], .008, 5, 3), dk, 'cloth')
    for q in range(7): t = q / 6; h.add(tube([(-.022, .43 - t * .13, .02 + t * .27 - (1 - t) * .02), (.022, .435 - t * .13, .025 + t * .27 - (1 - t) * .02)], .006, 4, 2), dk, 'cloth')
    for x in (-1, 1): h.add(ball((.05, .032, .015), (x * .245, .0, .205), (0, x * .8, 0), 9), '#ee8a78', 'fur'); brow(h, dk, .125, .245, .285, .045, .016, .05)
    s, o = mouth(-.05, .392, .06, .025, dk, False, .008); o = Part().add(ball((.055, .055, .03), (0, -.075, .385), (.4, 0, 0), 12), '#5a141c', 'wet').add(ball((.035, .025, .02), (0, -.1, .4), seg=9), '#f07a78', 'wet'); ea = []
    for x in (-1, 1): ea.append(Part().add(fuse([torus(.095, .05, (x * .04, .08, 0)), ball((.11, .11, .04), (x * .04, .08, -.02))], 420, .02, 4), f, 'fur').add(ball((.088, .088, .03), (x * .04, .08, .015), seg=14), l, 'fur'))
    a = Part().add(tube([(0, 0, 0), (0, .02, .45), (0, 0, 1)], [.13, .125, .09], 12, 6), f, 'fur').add([tube([(-.02, .13 - abs(q - .45) * .03, q), (.02, .13 - abs(q - .45) * .03, q + .01)], .006, 4, 2) for q in (.2, .35, .5, .65, .8)], dk, 'cloth')
    return dict(body=b, head=h, eyes=eyes(.13, .285, .062, '#3a2414', 1.1, .3, lash=None, white='#2a1a10', sq=.6), smile=s, open=o, arm=a, hand=Part().add(ball((.115, .1, .11), (0, 0, .02), seg=16), f, 'fur').add(ball((.075, .035, .075), (0, .075, .03), seg=12), l, 'fur').add(ball((.045, .045, .05), (-.09, .04, .03), seg=9), f, 'fur'), ears=ea)

def sarah():  # the boss: big blonde blow-dry, sharp pink suit, gold hoops, shades pushed up in her hair
    b, h, sk = Part(), Part(), '#f7d2b4'; pk, dk, gd = '#e0418c', '#b82c6e', '#e8b93a'
    b.add(torso(pk, chest=(.255, .24, .195), belly=(.215, .2, .185), sh=.118), pk, 'cloth', c2='#ee5a9e'); legs(b, '#b82c6e', '#1d1f28', '#e0418c')
    b.add(plate([(-.075, .1), (.075, .1), (.012, -.15), (-.012, -.15)], .03, (0, .44, .185), (-.14, 0, 0), .008), '#ffffff', 'cloth').add(ball((.085, .07, .05), (0, .56, .1), seg=14), sk, 'skin')
    for s in (1, -1):
        b.add(plate([(0, .13), (s * .1, .1), (s * .125, .015), (s * .085, .03), (0, -.19), (-s * .005, -.02)], .026, (s * .045, .43, .203), (-.12, s * .18, 0), .008), dk, 'cloth')
        b.add(box(.11, .03, .02, (s * .13, .15, .185), (-.1, s * .5, 0), b=.008), dk, 'cloth').add(ball((.13, .05, .1), (s * .22, .515, 0), (0, 0, -s * .35), 12), '#ee5a9e', 'cloth')
    for y in (.2, .1): b.add(cyl(.018, .018, .014, (0, y, .215), (H, 0, 0), 12, .004), gd, 'brass')
    for q in range(11): a = -1.25 + q * .25; b.add(ball(.017, (sin(a) * .13, .525 - cos(a) * .06, .11 + cos(a) * .055), seg=8), gd, 'brass')
    b.add(ball((.024, .03, .014), (0, .445, .175), seg=8), '#e8432e', 'wet').add(star(.03, .014, (.16, .43, .2), (-.1, .5, 0)), gd, 'brass')
    head(h, sk, .042, cheek=.128, jaw=(.105, -.17, .15), ear=.05, wide=.95, nz=.32); brow(h, '#b98a3e', r=.017, y=.205, tilt=.3, arch=.025); s, o = mouth(w=.075, d=.034, col='#d8245a', lip=.02)
    hc, hl = '#f2cc5e', '#ffe9a0'; g = [ball((.35, .33, .33), (0, .13, -.06))]
    for sd in (1, -1):
        g += [tube([(sd * .04, .36, .2), (sd * .2, .4, .19), (sd * .33, .24, .16), (sd * .36, .02, .1)], [.05, .1, .1, .06], 9, 10), tube([(sd * .3, .2, .06), (sd * .4, -.02, .06), (sd * .36, -.22, .08), (sd * .43, -.36, .1), (sd * .33, -.42, .15)], [.1, .115, .105, .085, .02], 9, 12), tube([(sd * .26, .16, -.12), (sd * .38, -.1, -.1), (sd * .33, -.3, -.08), (sd * .4, -.44, -.04)], [.12, .12, .1, .02], 9, 10)]
    h.add(fuse(g, 1700, .02, 2, .4), hc, 'hair', c2=hl); mane(h, (hc, '#f7d878', '#ecc557', '#f5d26a'), -.40, (30, 58, 82), .07, 70, 290, 15, wave=.04, curl=.10, puff=.03)
    for sd in (1, -1): h.add(torus(.052, .011, (sd * .335, -.13, .08), (0, 1.1, 0), seg=20, m=7), gd, 'brass').add(ball((.105, .078, .03), (sd * .115, .405, .235), (-.75, sd * .2, 0), 16), '#1b1d29', 'glass', c2='#5a3a78').add(torus(.093, .013, (sd * .115, .4, .232), (-.75, sd * .2, 0), sc=(1.1, .84, 1), seg=22, m=6), gd, 'brass')
    h.add(tube([(-.03, .41, .255), (0, .42, .262), (.03, .41, .255)], .012, 5, 4), gd, 'brass')
    hr = Part().add(fuse([ball((.24, .14, .1), (0, .02, 0))] + [tube([(q * .075, .0, .01), (q * .1, -.2, -.05), (q * .09, -.38, 0), (q * .13, -.54 + abs(q) * .045, -.04)], [.075, .09, .075, .01], 8, 9) for q in range(-2, 3)], 900, .02, 2, .4).at(sc=(1.3, 1, 1)), hc, 'hair', c2=hl)
    a = arm(pk); a.add(torus(.082, .02, (0, 0, .95), seg=16, m=6), '#ffffff', 'cloth').add(cyl(.05, .05, .02, (0, .07, .9), (0, 0, 0), 14, .005), gd, 'brass')
    hd = hand(sk, r=.94); hd.add([ball((.016, .012, .02), ((q - 1.5) * .038, -.03, .125), seg=7) for q in range(4)], '#e0245e', 'wet').add(torus(.03, .01, (-.02, .05, .1), (0, H, 0), seg=10, m=5), gd, 'brass')
    return dict(body=b, head=h, eyes=eyes(iris='#3f86c8', r=.094, lash='#2a1c1c'), smile=s, open=o, arm=a, hand=hd, hair=[hr])
def naomi():  # friendly witch: tall bent hat, long chestnut waves, purple dress, star cape
    b, h, sk = Part(), Part(), '#f3cdb0'; pu, dp, lm = '#6b34c4', '#3c1f7a', '#8fe04a'
    b.add(torso(dp, chest=(.245, .235, .19), belly=(.22, .2, .19), sh=.11), dp, 'cloth', c2='#4d2a98'); legs(b, '#2a1a4e', '#1d1630', lm, sock=lm)
    for s in (1, -1): b.add([torus(.082, .013, (s * .202, .0 + q * .045, .505 - q * .03), (H - .5, 0, 0), seg=14, m=5) for q in range(2)], lm, 'cloth')
    b.add(cut(lathe([(.2, .12), (.25, .04), (.33, -.1), (.36, -.13), (.33, -.14), (.22, -.02), (.18, .1)], seg=30), box(1, .6, .5, (0, -.1, -.36), b=0)).warp(lambda x, y, z: (x * (1 + .06 * sin(math.atan2(x, z) * 9) * max(0, .1 - y) * 6), y, z * (1 + .06 * sin(math.atan2(x, z) * 9) * max(0, .1 - y) * 6))), pu, 'cloth', c2='#8247e0')
    b.add(torus(.222, .03, (0, .13, 0), (H, 0, 0), sc=(1, .86, 1.2)), '#1d1630', 'leather').add(box(.1, .085, .03, (0, .13, .2), b=.012), '#e8b93a', 'brass').add(box(.055, .042, .036, (0, .13, .203), b=.006), '#1d1630', 'leather')
    for q in range(4): y = .23 + q * .06; b.add([tube([(-.05, y, .2 - q * .004), (.05, y + .045, .2 - q * .004)], .007, 5, 3), tube([(.05, y, .2 - q * .004), (-.05, y + .045, .2 - q * .004)], .007, 5, 3)], lm, 'cloth')
    b.add(fuse([torus(.19, .05, (0, .54, -.01), (H + .1, 0, 0))], 420, .02, 3), pu, 'cloth').add(star(.05, .025, (0, .52, .2)), '#ffd21f', 'glow').add(ball((.13, .05, .1), (.23, .5, 0), (0, 0, -.4), 12), pu, 'cloth').add(ball((.13, .05, .1), (-.23, .5, 0), (0, 0, .4), 12), pu, 'cloth')
    b.add(cyl(.035, .042, .08, (.2, .06, .1), (0, 0, .1), 12, .012), '#6fe0c8', 'glass').add(cyl(.015, .018, .03, (.194, .115, .1), (0, 0, .1), 8), '#a8683a', 'wood')
    head(h, sk, .043, cheek=.135, jaw=(.108, -.17, .15), ear=.05, wide=.96, nz=.32); freckle(h, '#cf8f66'); brow(h, '#3a1f10', r=.019, y=.2, tilt=.15); s, o = mouth(w=.09, d=.045, col='#a82a4a', lip=.014); hc, hl = '#432412', '#6b3f20'
    g = [ball((.345, .3, .32), (0, .1, -.06))]
    for sd in (1, -1):
        for q in range(4): x = .29 + .03 * (q % 2); z = .15 - q * .1; g.append(tube([(sd * .24, .18, z), (sd * (x + .07), -.04, z + .02), (sd * (x + .02), -.24, z - .01), (sd * (x + .1), -.42 + (q % 2) * .06, z + .04)], [.075, .09, .08, .01], 8, 10))
        g.append(tube([(sd * .02, .25, .27), (sd * .15, .23, .28), (sd * .28, .1, .2)], [.03, .06, .03], 8, 7))
    h.add(fuse(g, 1500, .019, 2, .4), hc, 'hair', c2=hl); mane(h, (hc, hl, '#55301a', '#7d4c28'), -.50, (24, 10), .064, 80, 280, 14, wave=.045, curl=.07, puff=.01)
    ht = '#2a1a4e'; tl = (-.09, 0, .04); h.add(lathe([(.24, .03), (.36, .012), (.52, .03), (.545, .045), (.52, .012), (.36, -.016), (.24, -.01)], seg=36).warp(lambda x, y, z: (x, y + .045 * sin(math.atan2(x, z) * 2 + .6) * (math.hypot(x, z) / .54) ** 3, z)).at((0, .27, -.04), tl), ht, 'cloth', c2='#3c2670')
    h.add(lathe([(.295, 0), (.27, .1), (.2, .24), (.15, .34), (0, .36), (0, 0)], seg=24).at((0, .28, -.045), tl), ht, 'cloth', c2='#4a3088').add(torus(.288, .036, (0, .325, -.045), (H + tl[0], tl[2], 0), sc=(1, 1, 1.4)), pu, 'cloth').add(box(.11, .1, .03, (0, .335, .245), (-.12, 0, 0), b=.014), '#e8b93a', 'brass').add(box(.06, .05, .036, (0, .335, .248), (-.12, 0, 0), b=.006), pu, 'cloth')
    h.add([star(.03, .012, (sin(a) * .24, .48 + .03 * sin(a * 3), -.055 + cos(a) * .19), (-.4, a, 0)) for a in (.7, -.75, 2.4)], '#ffd21f', 'glow')
    tip = Part().add(tube([(0, -.02, 0), (.0, .12, -.01), (.05, .24, -.06), (.15, .27, -.1), (.22, .2, -.1)], [.155, .115, .075, .045, .012], 12, 12), ht, 'cloth', c2='#5a3aa0').add([torus(.118 - q * .035, .012, (.004 + q * .035, .1 + q * .1, -.012 - q * .035), (H - .2, .1 + q * .5, 0), seg=16, m=5) for q in range(2)], pu, 'cloth').add(star(.05, .03, (.235, .15, -.1)), '#ffd21f', 'glow')
    hr = Part().add(fuse([ball((.24, .13, .1), (0, .02, 0))] + [tube([(q * .08, .02, .01), (q * .11, -.22, -.05), (q * .09, -.44, .01), (q * .14, -.68 + abs(q) * .05, -.05)], [.075, .09, .075, .008], 8, 10) for q in range(-2, 3)], 950, .02, 2, .4).at(sc=(1.25, 1, 1)), hc, 'hair', c2=hl).add(tube([(.12, -.3, .07), (.17, -.33, .08)], .02, 6, 3), lm, 'cloth')
    cp = Part(); n = 9; v = []; f = []
    for i in range(n + 1):
        for j in range(8): u = i / n * 2 - 1; t = j / 7; w = .2 + t * .3; v.append((sin(u * 1.25) * w, -t * .62 - (.05 * (i % 2) if j == 7 else 0), .03 + (.05 + t * .1) * cos(u * 2.6) * -1 + .1 * (1 - cos(u * 1.25))))
    for i in range(n):
        for j in range(7): a = i * 8 + j; f.append((a, a + 1, a + 9, a + 8))
    cp.add(shell(G(v, f, 60), .02), dp, 'cloth', c2=pu).add([star(.035, .012, (x, y, -.115 + abs(x) * .22), (0, pi, 0)) for x, y in ((0, -.4), (.14, -.28), (-.15, -.32), (.08, -.54), (-.1, -.5))], '#ffd21f', 'glow')
    a = arm('#4d2a98', r1=.085); a.add(lathe([(.07, 0), (.12, .16), (.125, .17), (.1, .16), (.06, 0)], (0, 0, .8), (H, 0, 0), 18), pu, 'cloth').add(torus(.118, .013, (0, 0, .97), seg=18, m=5), lm, 'cloth')
    hd = hand(sk, r=.94); hd.add([ball((.015, .011, .019), ((q - 1.5) * .038, -.03, .125), seg=7) for q in range(4)], lm, 'wet')
    return dict(body=b, head=h, eyes=eyes(iris='#4a9a3a', r=.097, lash='#2a1c1c'), smile=s, open=o, arm=a, hand=hd, tip=[tip], hair=[hr], cape=[cp])
def horse():  # Jet: glossy black horse, flying mane, white blaze, red bridle, gold hooves
    b, h = Part(), Part(); k1, k2, mn, rd, gd = '#23202a', '#3d3846', '#0f0e14', '#c9242c', '#e8b93a'
    b.add(fuse([ball((.29, .3, .25), (0, .2, -.01)), ball((.25, .26, .21), (0, .4, .02)), tube([(0, .42, 0), (0, .62, .02), (0, .76, .02)], [.2, .17, .15]), ball(.13, (.2, .44, .02)), ball(.13, (-.2, .44, .02))], 1100, .021, 6), k1, 'paint', c2=k2)
    for s in (1, -1): b.add(fuse([tube([(s * .12, .03, 0), (s * .21, .09, .2), (s * .2, .02, .4)], [.14, .125, .075], 11, 6), tube([(s * .2, .02, .4), (s * .2, -.08, .5)], [.08, .07], 10, 4)], 520, .019, 4), k1, 'paint', c2=k2).add(tube([(s * .2, -.03, .44), (s * .2, -.11, .53)], [.082, .1], 10, 4), '#f4f1ea', 'fur').add(cyl(.085, .115, .12, (s * .2, -.15, .59), (.9, 0, 0), 16, .02), gd, 'brass')
    b.add(torus(.2, .032, (0, .5, .03), (H - .25, 0, 0), sc=(1, 1, 1.5)), rd, 'leather').add(cyl(.055, .055, .025, (0, .42, .235), (H - .25, 0, 0), 18, .008), gd, 'brass').add(text('J', .085, .02, (0, .42, .252), (-.25, 0, 0)), rd, 'paint')
    for q in range(7): a = -1.2 + q * .4; b.add(ball(.017, (sin(a) * .215, .49 - cos(a) * .05, .04 + cos(a) * .2), seg=7), gd, 'brass')
    h.add(fuse([ball((.24, .27, .26), (0, .14, -.04)), ball((.17, .17, .2), (0, .07, .18)), tube([(0, .1, .14), (0, .02, .34), (0, -.05, .5)], [.17, .135, .135], 14, 8), ball((.135, .11, .12), (0, -.055, .52)), ball(.1, (.12, .02, .1)), ball(.1, (-.12, .02, .1)), ball((.05, .04, .05), (.08, 0, .58)), ball((.05, .04, .05), (-.08, 0, .58)), cyl(.16, .17, .34, (0, -.14, -.06))], 1700, .019, 5), k1, 'paint', c2=k2)
    h.add(tube([(0, .3, .19), (0, .2, .29), (0, .12, .38), (0, .065, .5)], [.02, .055, .045, .06], 10, 9, .3), '#f7f4ee', 'fur').add(ball((.115, .07, .075), (0, -.07, .575), seg=16), '#4a4350', 'skin')
    for s in (1, -1): h.add(ball((.024, .03, .016), (s * .075, .005, .628), (0, s * .5, s * .3), 10), '#0a090d', 'wet').add(tube([(s * .16, .27, .1), (s * .2, .285, .06), (s * .215, .25, 0)], [.012, .026, .01], 7, 5), k2, 'paint')
    h.add(torus(.158, .02, (0, -.0, .39), (.35, 0, 0), sc=(1, .98, 1.3), seg=26, m=7), rd, 'leather')
    for s in (1, -1): h.add(tube([(s * .155, .0, .38), (s * .215, .1, .14), (s * .23, .24, .02)], .017, 6, 8), rd, 'leather').add(torus(.034, .011, (s * .165, -.01, .39), (0, H, 0), seg=14, m=6), gd, 'brass')
    h.add(tube([(.21, .3, .08), (.1, .345, .15), (0, .35, .17), (-.1, .345, .15), (-.21, .3, .08)], .017, 6, 12), rd, 'leather')
    h.add(fuse([tube([(x * .05, .4, -.06), (x * .06 + .02, .42, .1), (x * .055 + .03, .27, .235), (x * .06 + .05, .15 + .02 * abs(x), .26)], [.04, .06, .045, .006], 7, 9, .6) for x in range(-2, 3)], 620, .017, 1, .4), mn, 'hair', c2='#3a3350')
    e = Part()
    for s in (1, -1): q = Part().add(ball((.055, .075, .06), seg=18), '#ffffff', 'wet').add(ball((.046, .062, .045), (s * .012, 0, .022), seg=16), '#7a4a1e', 'wet').add(ball((.028, .045, .03), (s * .016, 0, .042), seg=12), INK, 'wet').add(ball(.013, (s * .016 + .012, .024, .07), seg=7), '#ffffff', 'glow').add(tube([(-s * .045, .035, .04), (0, .076, .045), (s * .055, .035, .02)], [.006, .014, .006], 6, 7), INK); e.join(q, (s * .155, 0, .185), (0, s * .62, 0))
    sm, _ = mouth(-.105, .605, .07, .03, '#17141c', False, .01); o = Part().add(ball((.075, .045, .05), (0, -.12, .585), seg=12), '#5a141c', 'wet').add(box(.1, .03, .03, (0, -.085, .615), b=.008), '#fffaf0', 'wet').add(box(.085, .025, .03, (0, -.15, .605), b=.008), '#fffaf0', 'wet')
    ears = []
    for s in (-1, 1): ears.append(Part().add(tube([(0, -.03, 0), (s * .015, .1, .0), (s * .02, .21, .02)], [.06, .062, .006], 10, 8, .6), k1, 'paint').add(tube([(0, .02, .03), (s * .012, .1, .034), (s * .018, .17, .03)], [.03, .034, .004], 8, 6, .35), '#8a5a68', 'skin'))
    hr = Part().add(fuse([tube([(sin(q * 2.1) * .02, .28 - q * .075, .02), (sin(q * 1.7) * .09, .3 - q * .09, -.12), (sin(q * 1.3 + 1) * .14, .16 - q * .1, -.22), (sin(q * 1.9) * .17, .0 - q * .1, -.24)], [.06, .085, .065, .006], 8, 9, .7) for q in range(7)], 1100, .019, 1, .4), mn, 'hair', c2='#3a3350')
    w = Part().add(fuse([tube([(0, 0, 0), (sin(q * 1.6) * .05, .16, -.06), (sin(q * 1.6) * .1, .34, .0 + cos(q * 1.6) * .05), (sin(q * 1.6) * .08, .5, .08 + cos(q * 1.6) * .06)], [.04, .06, .06, .006], 7, 9) for q in range(5)], 700, .018, 1, .4), mn, 'hair', c2='#3a3350')
    a = Part().add(tube([(0, 0, 0), (0, .015, .4), (0, 0, .75), (0, 0, 1)], [.105, .09, .07, .075], 12, 8), k1, 'paint', c2=k2).add(tube([(0, 0, .74), (0, 0, 1)], [.078, .088], 12, 4), '#f4f1ea', 'fur')
    return dict(body=b, head=h, eyes=e, smile=sm, open=o, arm=a, hand=Part().add(cyl(.085, .1, .13, (0, 0, .03), (H, 0, 0), 18, .022), gd, 'brass').add(torus(.072, .014, (0, -.01, .1), (0, 0, pi), arc=4.4, seg=20, m=6), '#8a6a1a', 'steel'), ears=ears, hair=[hr], wag=[w])
def grandpa():  # crazy bald one: shiny dome with a single hair, wild side tufts, mismatched googly eyes, loud holiday shirt
    b, h, sk = Part(), Part(), '#f2c3a0'; tq, wt = '#22a7a0', '#f4f4f2'; cs = ['#ff7a3c', '#ffd21f', '#ff5f9a', '#fff3d6']
    b.add(torso(tq, chest=(.265, .24, .205), belly=(.3, .235, .265), sh=.115), tq, 'cloth', c2='#2cc0b6'); legs(b, '#c9a26a', '#8a4a3a', '#5a2a20', bare=sk, big=1.15, sock='#ffffff')
    for q in range(16):  # hibiscus flowers all over the shirt
        a = q * 2.39996; y = .06 + (q % 8) * .062; r = .3 - abs(y - .14) * .12; z = cos(a) * (r - .035); p = (sin(a) * r, y, z)
        if abs(sin(a)) < .2 and z > 0: continue
        for t in range(5): e = t * 1.2566; b.add(ball((.027, .027, .013), (p[0] + cos(a) * cos(e) * .032, p[1] + sin(e) * .032, p[2] - sin(a) * cos(e) * .032), (0, a, 0), 7), cs[q % 4], 'cloth')
        b.add(ball(.014, (p[0] * 1.05, p[1], p[2] * 1.05), seg=6), '#ffd21f' if q % 4 != 1 else '#e8432e', 'cloth')
    b.add(tube([(0, .5, .205), (0, .3, .245), (0, .08, .28), (0, -.03, .245)], .012, 6, 9), '#157a76', 'cloth').add([cyl(.015, .015, .012, (0, y, z), (H, 0, 0), 10, .004) for y, z in ((.42, .232), (.28, .262), (.14, .287))], '#ffffff', 'plastic')
    for s in (1, -1): b.add(plate([(0, .02), (s * .12, .06), (s * .13, -.03), (s * .035, -.1)], .025, (s * .015, .55, .15), (-.6, s * .15, 0), .008), '#2cc0b6', 'cloth'); strap(b, [(s * .16, .02, .25), (s * .15, .3, .245), (s * .15, .53, .1), (s * .14, .5, -.12), (s * .08, .2, -.22), (s * .03, .02, -.23)], .032, '#e8432e', 'cloth')
    head(h, sk, .078, cheek=.13, jaw=(.135, -.18, .14), ear=.1, wide=.98, nz=.345, flush='#ef8f78', tris=1700); h.add(ball((.312, .285, .3), (0, .125, -.02), seg=36), sk, 'skin', c2='#fbdcc4').add(ball((.05, .03, .012), (.11, .36, .14), (-.95, .3, .3), 10), '#ffffff', 'glow')
    for y, z in ((.235, .288), (.275, .26)): h.add(tube([(-.13, y, z - .02), (0, y + .014, z + .012), (.13, y, z - .02)], .007, 5, 8), '#dba583', 'skin')
    for s in (1, -1):
        for q in range(9): z = .06 - (q % 5) * .06; y = .1 - (q // 5) * .09; an = q * 1.9; h.add(tube([(s * .29, y, z), (s * (.39 + .03 * sin(an)), y + .06 + .05 * cos(an), z - .02), (s * (.47 + .05 * sin(an * 2)), y + .04 + .1 * sin(an), z - .05 + .05 * cos(an))], [.055, .05, .004], 7, 6, .8), (wt, '#dcdcdc', '#ffffff')[q % 3], 'hair')
        h.add([tube([(s * (.05 + q * .035), .2 + .012 * q, .325 - q * .014), (s * (.06 + q * .04), .27 + .02 * sin(q * 2), .37 - q * .015), (s * (.09 + q * .05), .3 + .03 * cos(q * 3), .37 - q * .02)], [.026, .03, .004], 6, 5) for q in range(5)], wt, 'hair')
        h.add([tube([(s * .015, -.075, .375), (s * .07, -.08 - q * .008, .385 - q * .01), (s * .15, -.085 + q * .022, .345), (s * .23, -.03 + q * .04, .29 - q * .02)], [.02, .038, .028, .004], 7, 8) for q in range(3)], wt, 'hair', c2='#ffffff')
    e = Part()
    for s, r in ((1, .118), (-1, .088)):  # one eye much bigger than the other, looking different ways
        q = Part().add(ball((r, r * 1.06, r * .7), seg=22), '#ffffff', 'wet').add(ball((r * .36, r * .36, r * .2), (s * r * .16, r * .12 * s, r * .58), seg=14), '#3f9ad0', 'wet').add(ball((r * .19, r * .19, r * .14), (s * r * .17, r * .12 * s, r * .69), seg=10), INK, 'wet').add(ball((r * .1, r * .1, r * .06), (s * r * .17 + .012, r * .12 * s + .016, r * .8), seg=7), '#ffffff', 'glow'); e.join(q, (s * .118, .02, .262), (0, s * .18, 0))
        h.add(torus(r * 1.12, .015, (s * .12, .066, .335), (0, s * .16, 0), seg=26, m=7), '#2b2f3a', 'plastic').add(tube([(s * .24, .08, .3), (s * .32, .08, .16), (s * .335, .05, .0)], .011, 5, 6), '#2b2f3a', 'plastic')
    h.add(tube([(-.03, .075, .352), (0, .09, .36), (.02, .075, .352)], .013, 5, 4), '#2b2f3a', 'plastic').add(box(.05, .05, .02, (0, .09, .368), (0, 0, .4), b=.006), '#ffffff', 'cloth')
    s, o = mouth(-.155, .315, .1, .05, lip=.012); s.add(ball((.085, .04, .02), (0, -.135, .315), seg=12), '#5a141c', 'wet').add([box(.035, .034, .02, (x, -.12, .327), b=.007) for x in (-.055, .02)], '#fffaf0', 'wet'); o.add(tube([(.02, -.17, .3), (.05, -.2, .38), (.07, -.26, .4)], [.035, .042, .03], 9, 6, .35), '#f07a78', 'wet')
    tip = Part().add(tube([(0, 0, 0), (.015, .09, -.01), (-.03, .17, .01), (.02, .22, .04), (.05, .18, .05)], [.011, .01, .009, .007, .003], 6, 14), wt, 'hair')
    a = arm(tq, r0=.105, r1=.09, skin=sk); a.add([ball((.025, .012, .025), (.02 + cos(t * 1.2566) * .028, .1, .3 + sin(t * 1.2566) * .028), seg=6) for t in range(5)], '#ff7a3c', 'cloth').add(ball(.013, (.02, .11, .3), seg=6), '#ffd21f', 'cloth').add(torus(.062, .014, (0, 0, .9), seg=16, m=6), '#e8b93a', 'brass').add(cyl(.035, .035, .02, (0, .062, .9), seg=14, b=.005), '#ffffff', 'plastic')
    return dict(body=b, head=h, eyes=e, smile=s, open=o, arm=a, hand=hand(sk), tip=[tip])

def matt():  # chilled-out thrill seeker: sandy shag under a backwards cap, sleepy grin, hoodie, board shorts, snowboard on his back
    b, h, sk = Part(), Part(), '#eebb90'; hc, l = '#cfa050', '#ecca80'; tl, ck, og = '#1f8fa0', '#22303c', '#ff8a2a'
    b.add(torso(tl, chest=(.275, .24, .205), belly=(.265, .21, .215), sh=.12), tl, 'cloth', c2='#2aa7b8'); legs(b, '#e8702a', '#f4f1ea', '#22303c', bare=sk, big=1.18, sock='#ffffff')
    for s in (1, -1):  # flowers on the shorts, a knee pad, hoodie strings
        b.add([ball((.026, .012, .026), (s * (.17 + .05 * cos(q * 1.2566)), .205, .26 + .05 * sin(q * 1.2566)), seg=7) for q in range(5)], '#fff3d6', 'cloth').add(ball(.017, (s * .17, .212, .26), seg=6), '#ffd21f', 'cloth'); b.add(ball((.08, .085, .05), (s * .205, .06, .5), (-.5, 0, 0), 14), ck, 'plastic').add(ball((.045, .05, .03), (s * .205, .07, .54), (-.5, 0, 0), 10), og, 'plastic')
        b.add(tube([(s * .06, .54, .185), (s * .07, .44, .215), (s * .062, .33, .222)], .012, 6, 7), '#fff3d6', 'cloth').add(ball(.018, (s * .062, .325, .222), seg=8), '#fff3d6', 'cloth')
    b.add(fuse([torus(.165, .07, (0, .575, -.02), (H - .15, 0, 0)), ball((.17, .13, .08), (0, .5, -.2))], 520, .02, 4), '#1a7f90', 'cloth').add(fuse([box(.3, .14, .05, (0, .09, .205), (.06, 0, 0), b=.03)], 160, .018, 3), '#1a7f90', 'cloth')
    b.add(plate([(-.12, -.06), (-.035, .075), (.0, .03), (.04, .06), (.12, -.06)], .02, (0, .285, .214), (-.03, 0, 0), .008), '#fff3d6', 'cloth').add(ball((.03, .03, .012), (.085, .345, .206), seg=12), '#ffd21f', 'cloth')
    for s in (1, -1): strap(b, [(s * .15, .5, .17), (s * .165, .585, .03), (s * .14, .5, -.2)], .03, ck, 'cloth')
    n = 15; end = lambda t: [(cos(a) * .125, t * .5 + sin(a) * .125) for a in [pi * q / (n - 1) + (0 if t > 0 else pi) for q in range(n)]]; bd = Part()  # the snowboard
    bd.add(plate(end(1) + end(-1), .036, b=.012), og, 'paint').add(plate([(x * .8, y * .95) for x, y in end(1) + end(-1)], .012, (0, 0, -.018), b=.004), '#ffb347', 'paint')
    for q, c in enumerate(('#e8432e', '#fff3d6', tl)): bd.add(plate([(-.1, -.1), (.1, .02), (.1, .09), (-.1, -.03)], .01, (0, .2 - q * .12, -.027), b=.003), c, 'paint')
    bd.add(star(.06, .016, (0, .47, -.028)), '#ffffff', 'paint'); bd.add([box(.17, .1, .05, (0, y, .035), b=.018) for y in (-.24, .24)], ck, 'plastic'); b.join(bd, (.06, .36, -.4), (.1, 0, .62))
    head(h, sk, .06, cheek=.122, jaw=(.137, -.185, .135), ear=.075, flush='#ee9c78'); brow(h, '#b98a3e', y=.187, z=.332, tilt=-.12, r=.021)
    h.add(ball((.115, .06, .05), (0, -.245, .215), seg=16), '#dcae7c', 'skin')  # a day of stubble
    for s in (1, -1):  # hair flicking out from under the cap
        for q in range(6): z = .13 - q * .075; h.add(tube([(s * .285, .17, z), (s * (.345 + .012 * (q % 2)), .04, z + .01), (s * (.355 + .02 * (q % 3)), -.045 - .02 * (q % 2), z - .03), (s * (.43 + .02 * (q % 2)), -.06 + .03 * (q % 3), z - .05)], [.05, .062, .045, .004], 7, 8, .75), (hc, l, '#dcb264')[q % 3], 'hair')
    for q in range(-3, 4): h.add(tube([(q * .075, .12, -.27 + abs(q) * .015), (q * .088, -.05, -.345 + abs(q) * .02), (q * .1, -.13, -.33 + abs(q) * .02), (q * .125, -.17 + (q % 2) * .03, -.4 + abs(q) * .02)], [.055, .068, .05, .004], 7, 8, .8), (hc, '#dcb264', l)[(q + 3) % 3], 'hair')
    h.add(fuse([ball((.31, .2, .29), (0, .16, -.03))], 300, .025, 2), hc, 'hair')
    cap = Part().add(lathe([(0, .245), (.1, .238), (.2, .195), (.285, .11), (.328, .02), (.334, -.03), (.322, -.035)], seg=34).at(sc=(1, 1, 1.03)), ck, 'cloth', c2='#2c3e4d').add(ball(.022, (0, .248, 0), seg=10), og, 'cloth').add(torus(.332, .014, (0, -.022, 0), (H, 0, 0), seg=34, m=6, sc=(1, 1.03, 1.3)), og, 'cloth')
    for q in range(6): a = q * pi / 3 + pi / 6; cap.add(tube([(sin(a) * r, y, cos(a) * r * 1.03) for r, y in ((.333, -.01), (.29, .112), (.205, .197), (.1, .242), (0, .25))], .006, 5, 9), '#151f28', 'cloth')
    cap.add(plate([(cos(a) * .235, sin(a) * .27) for a in [pi * q / 16 for q in range(17)]], .028, (0, -.02, -.235), (-H - .2, 0, 0), .01), og, 'cloth')  # the peak, pointing backwards
    cap.add(ball((.115, .078, .03), (0, .03, .318), (-.28, 0, 0), 18), hc, 'hair').add(torus(.112, .013, (0, .0, .327), (-.28, 0, 0), arc=pi, seg=26, m=6), og, 'cloth').add(tube([(sin(a) * .345, -.02, cos(a) * .355) for a in (-.42, -.2, 0, .2, .42)], .021, 7, 9, .7), ck, 'plastic').add([ball(.009, (sin(a) * .356, -.018, cos(a) * .372), seg=6) for a in (-.24, -.12, 0, .12, .24)], '#fff3d6', 'plastic')
    h.join(cap, (0, .245, -.02), (-.13, 0, .03))
    e = eyes(iris='#3f86b8', r=.088, lash='#7a5426')
    for s in (1, -1): e.add(fuse([ball((.094, .062, .066), (s * .118, .062, .268), (-.15, s * .2, -s * .06), 16)], 160, .014, 2), '#e3ab7e', 'skin')  # sleepy lids
    s, o = mouth(-.14, .318, .1, .04); s.add(tube([(.085, -.108, .3), (.115, -.088, .282)], [.013, .004], 6, 4), '#7a2a28', 'skin'); s.add(box(.1, .026, .02, (.022, -.125, .322), (0, .1, .16), b=.008), '#ffffff', 'wet')
    tip = Part()
    for q, (x, y) in enumerate(((-.07, -.015), (-.02, .01), (.035, .0), (.075, -.02))): tip.add(tube([(x * .7, .0, -.03), (x, .055 + y, .04), (x * 1.3 + .02, .02 + y, .105), (x * 1.5 + .045, -.04 + y, .1)], [.03, .038, .028, .003], 7, 8, .7), (hc, l, '#dcb264', l)[q], 'hair')
    a = arm(tl, .105, .085, c2='#2aa7b8'); a.add([torus(.107, .014, (0, .005, z), seg=18, m=6, sc=(1, 1, 1.5)) for z in (.44, .52)], '#fff3d6', 'cloth').add(torus(.082, .024, (0, 0, .93), seg=16, m=6), '#1a7f90', 'cloth')
    hd = hand(sk).add(fuse([ball((.082, .068, .062), (0, .002, -.012)), torus(.066, .018, (0, 0, -.055))], 240, .014, 3), ck, 'leather')
    return dict(body=b, head=h, eyes=e, smile=s, open=o, arm=a, hand=hd, tip=[tip])

def wheelpart():
    p = Part().add(torus(.195, .03, seg=30, m=9), '#1d2029', 'rubber').add(cyl(.05, .06, .05, (0, 0, .0), (H, 0, 0), 18, .012), '#e8432e', 'paint').add(star(.032, .02, (0, 0, .03)), '#fff3d6')
    for a in (0, 2.3, -2.3): p.add(tube([(0, 0, 0), (sin(a) * .1, -cos(a) * .1, -.01), (sin(a) * .19, -cos(a) * .19, 0)], [.03, .022, .026], 7, 5, .4), '#b9c0cc', 'chrome')
    for a in (.35, 1.2, 1.94, 2.79): p.add(torus(.195, .034, arc=.3, r=(0, 0, a), seg=60, m=8), '#e8432e', 'leather')
    return p
# ---- standing versions for the character select: the seated legs come off, a hip and one leg + one foot (mirrored in the game) go on
def shoe(col, sole, big=1):
    p = Part(); p.add(fuse([ball((.078 * big, .07, .09), (0, .005, 0)), ball((.088 * big, .062 * big, .12 * big), (0, -.022, .1))], 300, .016, 3), col, 'leather').add(box(.175 * big, .032, .31 * big, (0, -.078, .06), b=.014), sole, 'rubber')
    for q in range(2): p.add(tube([(-.045, .03 - q * .014, .05 + q * .04), (0, .05 - q * .014, .06 + q * .04), (.045, .03 - q * .014, .05 + q * .04)], .008, 5, 4), sole, 'cloth')
    return p
def trouser(col, r=.105, fin='cloth', cuff=None):  # unit length along +z, hip to ankle
    p = Part().add(tube([(0, 0, -.06), (0, .012, .45), (0, 0, 1)], [r * 1.18, r * 1.02, r * 1.0], 12, 7), col, fin); p.add(torus(r * .97, .018, (0, 0, .95), seg=18, m=6), cuff or col, fin); return p
def shorts(col, skin, sock='#ffffff', r=.12):
    return Part().add(tube([(0, 0, -.06), (0, .01, .25), (0, 0, .52)], [r * 1.12, r * 1.12, r * 1.18], 12, 6), col, 'cloth').add(torus(r * 1.12, .014, (0, 0, .51), seg=18, m=5), col, 'cloth').add(tube([(0, 0, .4), (0, .02, .7), (0, 0, 1)], [.072, .078, .058], 11, 6), skin, 'skin').add(tube([(0, 0, .8), (0, 0, 1)], [.068, .068], 11, 3), sock, 'cloth').add(torus(.068, .012, (0, 0, .8), seg=16, m=5), sock, 'cloth')
def beast(col, r, fin='fur', c2=None, r1=None): return Part().add(tube([(0, 0, -.08), (0, .01, .45), (0, 0, 1)], [r * 1.25, r, r1 or r * .82], 12, 7), col, fin, c2=c2)
def pawfoot(col, pad, w=.1, fin='fur', nails=None):
    p = Part().add(fuse([ball((w, .07, w * 1.3), (0, -.015, .04))] + [ball((w * .42, .045, w * .5), ((q - 1) * w * .62, -.035, .04 + w * 1.15)) for q in range(3)], 420, .016, 3), col, fin)
    if nails: p.add([cyl(.002, .028, .07, ((q - 1) * w * .66, -.045, .05 + w * 1.75), (H, 0, 0), 7) for q in range(3)], nails, 'wet')
    return p
def under(n):
    """(hip part or None, leg, foot, extra parts)"""
    hip = lambda c, w=.235, fin='cloth': Part().add(ball((w, .15, .195), (0, -.03, 0), seg=20), c, fin); q = {}
    if n == 'mowgli': r = hip('#b98d57'), trouser('#b98d57', cuff='#fff3d6'), shoe('#7a4b28', '#fff3d6')
    elif n == 'mads': r = hip('#3d6fb0', .25), trouser('#3d6fb0', .112, cuff='#2f9e8f'), shoe('#e2561c', '#fff3d6')
    elif n == 'nick': t = trouser('#b98f45', .125); t.add(torus(.124, .034, (0, 0, .62), seg=18, m=6, sc=(1, 1, 1.4)), '#e8ff5a', 'cloth').add(torus(.138, .013, (0, 0, .62), seg=18, m=5, sc=(1, 1, 1.4)), '#dfe5ea', 'steel'); r = hip('#b98f45', .27), t, shoe('#22252e', '#f5c81f', 1.2)
    elif n == 'patrick': t = trouser('#8a6a3a', .11); t.add(lathe([(.1, .5), (.115, .7), (.165, 1.0), (.15, 1.0), (.1, .72)], (0, 0, 0), (H, 0, 0), 20), '#8a6a3a', 'cloth'); r = hip('#8a6a3a'), t, shoe('#5a3a20', '#d9b98a', 1.1)
    elif n == 'adam': f = Part(); f.join(CAST['adam']()['feet'][0], (0, .02, .02), (H, 0, 0), sc=(.92, .92, .92)); r = hip('#2b3a55', .26), trouser('#2b3a55', .14, cuff='#fff3d6'), f
    elif n == 'sarah': r = hip('#b82c6e', .225), trouser('#b82c6e', .098), shoe('#1d1f28', '#e0418c', .95)
    elif n == 'naomi': t = trouser('#2a1a4e', .092); t.add([torus(.098, .014, (0, 0, .5 + k * .16), seg=16, m=5) for k in range(3)], '#8fe04a', 'cloth'); r = hip('#2a1a4e', .22), t, shoe('#1d1630', '#8fe04a')
    elif n == 'grandpa': r = hip('#c9a26a', .275), shorts('#c9a26a', '#f2c3a0'), shoe('#8a4a3a', '#5a2a20', 1.15)
    elif n == 'matt':
        r = hip('#e8702a', .25), shorts('#e8702a', '#eebb90'), shoe('#f4f1ea', '#22303c', 1.18); r[1].add([ball((.02, .012, .02), (sin(a) * .125, cos(a) * .125, .3), seg=6) for a in (0, 1.2, 2.4, 3.6, 4.8)], '#fff3d6', 'cloth')
        bd = Part(); m = 15; end = lambda t: [(cos(a) * .15, t * .62 + sin(a) * .15) for a in [pi * k / (m - 1) + (0 if t > 0 else pi) for k in range(m)]]; bd.add(plate(end(1) + end(-1), .04, b=.012), '#ff8a2a', 'paint').add(plate([(x * .8, y * .95) for x, y in end(1) + end(-1)], .012, (0, 0, -.02), b=.004), '#ffb347', 'paint').add([box(.22, .13, .03, (0, y, -.03), b=.012) for y in (-.27, .27)], '#22303c', 'plastic').add(star(.07, .016, (0, 0, -.03)), '#ffffff', 'paint'); b2 = Part(); b2.join(bd, (0, .03, 0), (H, 0, H)); q['board'] = b2
    elif n == 'luna': r = None, beast('#39343a', .1, c2='#454043'), pawfoot('#5f585d', None, .088)
    elif n == 'bear': r = None, beast('#b67c45', .135, c2='#c48a52'), pawfoot('#c48a52', None, .125)
    elif n == 'trex': r = None, beast('#5fa83e', .15, 'skin', '#6cb848', .11), pawfoot('#5fa83e', None, .125, 'skin', '#fffaf0')
    elif n == 'chicken':
        t = Part().add(tube([(0, 0, -.1), (0, 0, .2), (0, 0, .42)], [.12, .11, .05], 10, 5), '#fffaf0', 'fur').add(tube([(0, 0, .3), (0, .01, .7), (0, 0, 1)], [.032, .028, .03], 8, 5), '#f0962a', 'skin'); f = Part().add([tube([(0, .0, 0), (sin(a) * .09, -.055, cos(a) * .09), (sin(a) * .19, -.08, cos(a) * .19)], [.034, .032, .01], 7, 5) for a in (-.6, 0, .6, pi)], '#f0962a', 'skin'); r = None, t, f
    elif n == 'horse':
        t = beast('#23202a', .115, 'paint', '#3d3846', .075); t.add(tube([(0, 0, .78), (0, 0, 1.0)], [.078, .105], 11, 3), '#f4f1ea', 'fur'); r = None, t, Part().add(cyl(.09, .125, .13, (0, -.03, .02), seg=18, b=.02), '#e8b93a', 'brass')
    elif n == 'robot':
        t = Part().add([torus(.075, .024, (0, 0, k / 8), seg=16, m=6) for k in range(9)], '#3a4452', 'rubber').add(cyl(.05, .05, 1, (0, 0, .5), (H, 0, 0), 10), '#22252e', 'rubber'); f = Part().add(box(.2, .11, .3, (0, -.01, .05), b=.035), '#e8432e', 'paint').add(box(.21, .035, .32, (0, -.075, .05), b=.01), '#22252e', 'rubber').add([ball((.018, .018, .012), (x, .0, .2), seg=7) for x in (-.06, .06)], '#7d8896', 'steel'); r = None, t, f
    elif n == 'bluejay':
        f = Part()
        for k in range(5): a = (k - 2) * .34; f.add(tube([(0, .02, 0), (sin(a) * .1, -.05, .07), (sin(a) * .26, -.09, .1 + cos(a) * .16)], [.03, .055, .014], 7, 7, .16), ['#2f6df0', '#7a4ff0', '#6fc4ff'][k % 3], 'wet')
        r = None, beast('#1f49c0', .1, 'wet', '#2f6df0', .035), f
    return (*r, q)
CAST = dict(mowgli=mowgli, mads=mads, luna=luna, robot=robot, trex=trex, chicken=chicken, nick=nick, patrick=patrick, adam=adam, bluejay=bluejay, bear=bear, sarah=sarah, naomi=naomi, horse=horse, grandpa=grandpa, matt=matt)
# proportions, shared with the game's rig
SIZE = dict(mowgli=(1, 1), mads=(.9, .84), luna=(.88, .86), robot=(1.02, .98), trex=(1.12, 1.08), chicken=(1.12, .86), nick=(1.12, 1.1), patrick=(1, 1.14), adam=(1.28, 1.06), bluejay=(.92, .94), bear=(1.12, .92), sarah=(.95, 1.02), naomi=(.94, 1), horse=(1.08, 1.02), grandpa=(1.06, .96), matt=(1.0, 1.09))
EYE = dict(mowgli=.045, mads=.045, luna=.15, robot=.17, trex=.3, chicken=.16, nick=.045, patrick=.045, adam=.045, bluejay=.13, bear=.12, sarah=.045, naomi=.045, horse=.17, grandpa=.045, matt=.045)
PIV = dict(tip=dict(mads=(.04, .46, .02), chicken=(0, .39, .02), patrick=(.29, .33, .02), naomi=(-.015, .61, -.075), grandpa=(.02, .405, -.02), matt=(0, .3, .3)), prop=dict(nick=(0, .57, -.03)), ears=dict(luna=(.19, .33, -.02), bear=(.25, .34, -.02), horse=(.12, .37, -.04)), hair=dict(patrick=(0, .08, -.27), sarah=(0, .1, -.27), naomi=(0, .08, -.27), horse=(0, .1, -.2)), cape=dict(bluejay=(0, .32, -.22), naomi=(0, .5, -.2)), ant=dict(robot=(.16, .44, -.05)))
