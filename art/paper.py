"""Mowgli Kart 3's world: everything here is cut, folded and glued from sheets of card, at the size of a real pop-up book.
Read by scenery.py into its own names. Surfaces: card = painted sheet, dye = white card the course colours, pale = the same colour let down with white, lamp = thin paper with a light behind it, foil = gold leaf."""
SURF.update(card=(16, 'cloth'), lamp=(17, 'cloth'), dye=(18, 'cloth'), pale=(19, 'cloth'), foil=(20, 'steel'))
EDGE, INKC, KRAFT = '#fdf7ea', '#2b3350', '#a87b52'
def rect(w, h, x=0, y=0): return [(x - w / 2, y), (x + w / 2, y), (x + w / 2, y + h), (x - w / 2, y + h)]
def blob(r, bumps, depth=.16, sx=1, sy=1, n=40): return [(cos(i / n * 2 * pi) * r * (1 - depth + depth * abs(sin(i / n * pi * bumps)) * 1.6) * sx, sin(i / n * 2 * pi) * r * (1 - depth + depth * abs(sin(i / n * pi * bumps)) * 1.6) * sy) for i in range(n)]
def ring(r, n=14, x=0, y=0): return [(x + cos(i / n * 2 * pi) * r, y + sin(i / n * 2 * pi) * r) for i in range(n)]
def starry(r, q=.45, n=5): return [(cos(i / n * pi + pi / 2) * r * (q if i % 2 else 1), sin(i / n * pi + pi / 2) * r * (q if i % 2 else 1)) for i in range(2 * n)]
def hexd(c, k): return '#' + ''.join(f'{int(int(c[i:i + 2], 16) * k):02x}' for i in (1, 3, 5))
def area(p): return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))
def inset(p, d):
    n = len(p); s = 1 if area(p) > 0 else -1; o = []
    for i in range(n):
        a, q, b = p[i - 1], p[i], p[(i + 1) % n]; u = (q[0] - a[0], q[1] - a[1]); v = (b[0] - q[0], b[1] - q[1]); lu = math.hypot(*u) or 1; lv = math.hypot(*v) or 1; nx = -(u[1] / lu + v[1] / lv); ny = u[0] / lu + v[0] / lv; l = math.hypot(nx, ny) or 1; m = min(2.2, 2 / l); o.append((q[0] + nx / l * d * s * m, q[1] + ny / l * d * s * m))
    return o
def thin(p, k): return p[::k] if len(p) / k >= 8 else p
def bend(g, fn, lv=2): return modded(g, ('TRIANGULATE', {}), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=1 if FAR else lv, render_levels=1 if FAR else lv))).warp(fn)
def card(p, pts, col, pos=(0, 0, 0), r=(0, 0, 0), th=.12, border=.12, surf='card', c2=None, warp=None, lv=1, edge=EDGE):
    """A cut-out: a sheet of white board with a coloured sheet glued on both sides, a little smaller all round, so a pale edge shows."""
    if area(pts) < 0: pts = pts[::-1]
    if FAR: pts = thin(pts, 2)
    f = lambda q, d, b: plate(q, d, (0, 0, 0), (0, 0, 0), 0 if FAR or warp else b, 1); a = [(f(pts, th, min(.018, th * .3)), edge, 'card', None)] if border > 0 else []; a.append((f(inset(pts, border) if border > 0 else pts, th + (.05 if border > 0 else 0), min(.012, th * .3)), col, surf, c2))
    for g, c, s, d in a:
        if warp: g = bend(g, warp, lv)
        p.a(g.at(pos, r), c, s, d)
    return p
def sheet(p, pts, col, surf='card', th=.04, back=None, rim=True):
    """One flat facet of folded paper, with real thickness."""
    P = [np.array(q, float) for q in pts]; n = unit(np.cross(P[1] - P[0], P[2] - P[0])); k = len(P); F = [tuple(q + n * th / 2) for q in P]; B = [tuple(q - n * th / 2) for q in P]
    p.a(G(F, [tuple(range(k))], 1), col, surf); p.a(G(B, [tuple(range(k))[::-1]], 1), back or col, 'card' if back else surf)
    if rim: p.a(G(F + B, [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)], 1), EDGE, 'card')
    return p
def carton(p, w, h, d, col, pos=(0, 0, 0), r=(0, 0, 0), surf='card', c2=None, flap=0): # a folded box: rounded creases, and a glued flap if there's room
    p.a(box(w, h, d, (0, h / 2, 0), b=.035, seg=2).at(pos, r), col, surf, c2)
    if flap and not FAR: p.a(box(w * .5, .03, d * .9, (0, h + .02, 0), b=0).at(pos, r), c2 or col, surf)
    return p
def can(p, col, r0, r1, h, n, pos=(0, 0, 0), col2=None, surf='card', r=(0, 0, 0)): # faceted tube, every other panel a second colour
    for k in range(2 if col2 else 1):
        V = []; F = []
        for i in range(n):
            if col2 and i % 2 != k: continue
            a, b = i / n * 2 * pi, (i + 1) / n * 2 * pi; j = len(V); V += [(sin(a) * r0, 0, cos(a) * r0), (sin(b) * r0, 0, cos(b) * r0), (sin(b) * r1, h, cos(b) * r1), (sin(a) * r1, h, cos(a) * r1)]; F.append((j, j + 1, j + 2, j + 3))
            if r1 > .01: V += [(0, h, 0)]; F.append((j + 3, j + 2, j + 4))
        p.a(G(V, F, 1).at(pos, r), col2 if k else col, surf)
    if not FAR and r1 > .05: p.a(torus(1, .018 / max(r1, .1), seg=n * 2, m=4, r=(H, 0, 0)).at((0, 0, 0), (0, 0, 0), (r1, r1, r1)).at((pos[0], pos[1] + h, pos[2])), EDGE, 'card')
    return p
def lantern(p, c, y=0, s=1, pos=(0, 0, 0), lit='lamp'): # concertina lantern: many small folds, warm from inside
    n = 8 if FAR else 14; Y = np.linspace(0, 1.3, 4 if FAR else 9); 
    for k in range(2):
        V = []; F = []
        for i in range(n):
            if i % 2 != k: continue
            for j in range(len(Y) - 1):
                R = lambda m, z: ((.34 + .42 * math.sin(pi * (Y[m] / 1.3)) ** .7) * (1 + (.0 if FAR else .05) * (m % 2)) * (1.04 if z % 2 else .96)); q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; b = len(V); V += [(sin(a / n * 2 * pi) * R(m, a), Y[m], cos(a / n * 2 * pi) * R(m, a)) for a, m in q]; F.append((b, b + 1, b + 2, b + 3))
        p.a(G(V, F, 1).at((pos[0], pos[1] + y, pos[2]), (0, 0, 0), s), c if k else '#ffe3a0', lit)
    for yy in (0, 1.3): p.a(cyl(.36, .36, .08, (0, yy, 0), seg=n).at((pos[0], pos[1] + y, pos[2]), (0, 0, 0), s), '#5b3a2a', 'card')
    return p
# ------------------------------------------------------------ trees and things that grow
def crown(p, r, bumps, col, c2, pos, ry, border, cup, sx=1, sy=1.05):
    card(p, blob(r, bumps, .16, sx, sy, 34), col, pos, (0, ry, 0), .1, border, c2=c2, warp=lambda x, y, z: (x, y, z + cup * (x * x + y * y * .6) / r))
def ptree(v, far):
    p = P2(); a, b, c = [('#6cc873', '#4aa869', '#98dc8a'), ('#84cf6a', '#57b268', '#b5e07f'), ('#ff9f5a', '#ef7a44', '#ffc27a'), ('#f7bf4a', '#ee9a3c', '#ffe08a')][v]; card(p, [(-.34, -.4), (.34, -.4), (.2, 1.4), (.24, 3.2), (-.24, 3.2), (-.2, 1.4)], KRAFT, th=.24, border=0, c2='#c69a6c'); card(p, [(-.3, -.4), (.3, -.4), (.17, 1.5), (.2, 3), (-.2, 3), (-.17, 1.5)], '#97694a', r=(0, H, 0), th=.24, border=0)
    crown(p, 2.25, 7, a, c, (0, 4.2, .3), 0, .12, -.16); crown(p, 2.05, 6, b, a, (.1, 4.0, -.35), .35, .12, .14); crown(p, 1.95, 6, b, a, (0, 4.1, 0), H + .15, .12, .1)
    if not far:
        crown(p, 1.2, 5, c, None, (-.55, 4.7, .72), -.15, .09, -.2); r = RS(v + 5)
        for i in range(9): t = i * 2.4; q = .5 + r.rand() * 1.2; card(p, [(0, 0), (.16, .13), (.4, .02), (.16, -.1)], c, (sin(t) * q, 4.2 + cos(t) * q * .95, .52 - .2 * q * q / 2.2 + r.rand() * .2), (0, -.4, t * 1.7), .03, 0) # punched leaves, glued on
    return p
def ppine(v, far): # one square, pleated: every tier is a cone of sharp folds
    p = P2(); T = (4, 5)[v]; H0 = (6.6, 8.2)[v]; card(p, rect(.5, 2, 0, -.4), KRAFT, th=.4, border=0); m = 10 if far else 16; cs = [('#2f8f78', '#46b08a'), ('#3a9c74', '#63c391')][v]
    for t in range(T):
        u = t / (T - 1); y = 1 + (H0 - 2.6) * u; R = 2.2 * (1 - u * .68); h = 2.6 - u * .5; V = [(0, y + h, 0)]; F = [[], []]
        for i in range(2 * m): a = i / (2 * m) * 2 * pi + t * .4; q = R * (1 if i % 2 else .74); V.append((sin(a) * q, y - (.28 if i % 2 else 0) + .1 * u, cos(a) * q))
        for i in range(2 * m): F[i % 2].append((0, 1 + i, 1 + (i + 1) % (2 * m)))
        for k in range(2): p.a(G(V, F[k], 1), cs[k], 'card', cs[1] if not k else '#a5e0ae')
        if not far: V2 = [tuple(np.array(q) * (1.012 if i else 1) - np.array([0, .05 if i else 0, 0])) for i, q in enumerate(V)]; p.a(G([(V2[1 + i][0] * k, V2[1 + i][1] + (1 - k) * h * .9, V2[1 + i][2] * k) for i in range(2 * m) for k in (.985, 1.0)], [(2 * i, 2 * i + 1, 2 * ((i + 1) % (2 * m)) + 1, 2 * ((i + 1) % (2 * m))) for i in range(2 * m)], 1), EDGE, 'card')
    if not far: gem(p, .28, (0, H0 + .22, 0), '#ffd873', 'foil')
    return p
def gem(p, r, pos, col, surf='card'): # a puffy little folded star
    V = [(0, 0, .42 * r), (0, 0, -.42 * r)] + [(x, y, 0) for x, y in starry(r, .5)]; p.a(G([tuple(np.array(q) + np.array(pos)) for q in V], [(0, 2 + i, 2 + (i + 1) % 10) for i in range(10)] + [(1, 2 + (i + 1) % 10, 2 + i) for i in range(10)], 1), col, surf); return p
def pbush(v, far):
    p = P2(); a, b, c = [('#7ccf74', '#4fb27a', '#a9e08c'), ('#f2a2b6', '#d8708f', '#ffd0d8')][v]; f = lambda r, n, s, up: [(x, max(-.1, y + up)) for x, y in blob(r, n, .18, s, 1, 24)]
    card(p, f(1.1, 5, 1.4, .45), a, (0, 0, .22), th=.08, border=.08, c2=c, warp=lambda x, y, z: (x, y, z - .16 * x * x)); card(p, f(.95, 5, 1.2, .6), b, (.7, 0, -.25), (0, .3, 0), .08, .08, c2=a, warp=lambda x, y, z: (x, y, z + .2 * x * x)); card(p, f(.9, 5, 1.1, .5), b, (-.6, 0, -.1), (0, 1.1, 0), .08, .08, c2=a)
    if not far: [gem(p, .13, (sin(i * 2.4) * .9, .5 + .5 * abs(cos(i * 1.7)), .42 - .12 * (sin(i * 2.4) * .9) ** 2), '#ffe28a' if v == 0 else '#ffffff') for i in range(6)]
    return p
# ------------------------------------------------------------ the town
def phouse(v, far):
    p = P2(); roof, w, h, d, tall = [('#e4553c', 5, 4.2, 4.4, 0), ('#2f7fae', 4.6, 6.4, 4.6, 1), ('#3f9c7a', 6.4, 3.8, 5, 0)][v]; p.a(box(w, h + .5, d, (0, h / 2 - .25, 0), b=.05), '#ffffff', 'dye'); Z, X, r = d / 2 + .34, w / 2 + .4, w * .52
    for z in (d / 2, -d / 2): p.a(plate([(-w / 2, h - .02), (w / 2, h - .02), (0, h + r * .96)], .08, (0, 0, z - .04 * np.sign(z)), b=0), '#ffffff', 'dye')
    for s in (-1, 1): # the roof is pleated card, creased along the ridge
        n = 5 if far else 11; V = []; F = []
        for i in range(n + 1): z = -Z + 2 * Z * i / n; o = .07 * (1 if i % 2 else -1) if not far else 0; V += [(0, h + r + .1 + o, z), (s * X, h - .26 + o, z), (0, h + r + o, z), (s * X, h - .36 + o, z)]
        for i in range(n): a = i * 4; q = [(a, a + 4, a + 5, a + 1), (a + 2, a + 3, a + 7, a + 6), (a + 1, a + 5, a + 7, a + 3)]; F += q if s > 0 else [t[::-1] for t in q]
        F += [(0, 1, 3, 2), (4 * n, 4 * n + 2, 4 * n + 3, 4 * n + 1)] if s > 0 else [(0, 2, 3, 1), (4 * n, 4 * n + 1, 4 * n + 3, 4 * n + 2)]; p.a(G(V, F, 1), roof, 'card', '#ff8a66' if v == 0 else None)
    card(p, rect(.34, 2 * Z + .1, 0, -Z - .05), EDGE, (0, h + r + .14, 0), (H, 0, 0), .06, 0)
    if v != 1: carton(p, .8, 1.7, .8, '#fff3dc', (w * .24, h + r * .35, -d * .15)); carton(p, 1.0, .2, 1.0, roof, (w * .24, h + r * .35 + 1.7, -d * .15))
    def win(x, y, z, a, s=1.): q = np.array(rot((0, a, 0)) @ Vector((x, y, z))) if False else (cos(a) * x + sin(a) * z, y, -sin(a) * x + cos(a) * z); card(p, rect(1.1 * s, 1.25 * s, 0, 0), '#ffd873', q, (0, a, 0), .05, .1, 'lamp'); far or (card(p, rect(.07, 1.2 * s, 0, .02), EDGE, tuple(np.array(q) + np.array([sin(a), 0, cos(a)]) * .06), (0, a, 0), .05, 0), card(p, rect(1.05 * s, .07, 0, .6 * s), EDGE, tuple(np.array(q) + np.array([sin(a), 0, cos(a)]) * .06), (0, a, 0), .05, 0), [card(p, rect(.38, 1.3 * s, e * .78 * s, -.02), roof, tuple(np.array(q) + np.array([sin(a), 0, cos(a)]) * .05), (0, a, 0), .05, .04) for e in (-1, 1)])
    for a in (0, pi):
        for y in ((.42, .74) if tall else (.42,)): [win(e * w * .28, h * y, d / 2, a) for e in (-1, 1)]
        q = (sin(a) * d / 2, 0, cos(a) * d / 2); card(p, rect(1.25, 2, 0, 0), roof, q, (0, a, 0), .08, .08); far or p.a(ball(.07, (q[0] + cos(a) * .38, 1, q[2] + (.1 if a == 0 else -.1) - sin(a) * 0)), '#ffd873', 'foil'); tall and card(p, [(-1.5, 2.3), (1.5, 2.3), (1.7, 1.95), (-1.7, 1.95)], '#fff3dc', (q[0], 0, q[2] + (.3 if a == 0 else -.3)), (-.7 if a == 0 else .7, a, 0), .05, .06)
    for a in (H, -H): [win(e * d * .24, h * .42, w / 2, a, .9) for e in (-1, 1)]
    return p
def pcrate(v, far):
    p = P2(); carton(p, 1.6, 1.6, 1.6, '#c9935f', flap=1, c2='#e8bd88'); carton(p, 1.3, 1.3, 1.3, '#f3b229', (1.7, 0, .3), (0, .3, 0), c2='#ffd873'); carton(p, 1.3, 1.2, 1.3, '#b8784a', (.5, 1.62, .1), (0, -.2, 0), flap=1, c2='#d9a676'); can(p, '#2f8fd0', .55, .55, 1.5, 12, (-1.6, 0, .2), '#8cc8ea')
    if not far:
        for x, y, w in ((0, 0, 1.6), (1.7, 0, 1.3)): p.a(box(.26, w + .03, w + .03, (0, w / 2, 0), b=0).at((x, y, .3 if x else 0), (0, .3 if x else 0, 0)), '#f7ead0', 'card') # brown tape
        card(p, starry(.34), '#f2553c', (0, .8, .83), th=.03, border=0)
    return p
def psail(v, far): # the boat everybody folds once in their life
    p = P2(); c, sl = [('#e4553c', '#fff3dc'), ('#fffaf0', '#f3b229'), ('#3fae7a', '#ffc2a8')][v]; k = ['#ff8468', '#ffffff', '#74cfa0'][v]; bow, stern, kf, kb = (2.35, 1.25, 0), (-2.35, 1.2, 0), (1.2, -.3, 0), (-1.2, -.3, 0)
    for s in (-1, 1): rim = (0, .98, s * 1.0); sheet(p, [bow, rim, kf] if s > 0 else [bow, kf, rim], c); sheet(p, [kf, rim, kb] if s > 0 else [kf, kb, rim], k); sheet(p, [kb, rim, stern] if s > 0 else [kb, stern, rim], c); sheet(p, [bow, (0, .5, s * .35), rim] if s > 0 else [bow, rim, (0, .5, s * .35)], k); sheet(p, [stern, rim, (0, .5, s * .35)] if s > 0 else [stern, (0, .5, s * .35), rim], c)
    p.a(tube([(0, .3, 0), (0, 6.2, 0)], [.07, .05], 6, 2), KRAFT, 'card'); card(p, [(.2, 1.5), (2.6, 1.55), (.2, 5.9)], sl, th=.05, border=.1, warp=lambda x, y, z: (x, y, z + .55 * math.sin(max(0, x) / 2.6 * pi) * (1 - y / 7))); card(p, [(-.2, 1.7), (-2, 1.75), (-.2, 5.1)], EDGE, th=.05, border=0, warp=lambda x, y, z: (x, y, z + .4 * math.sin(max(0, -x) / 2 * pi) * (1 - y / 7)))
    far or card(p, [(0, 6.2), (.9, 5.95), (0, 5.65)], c, th=.03, border=0, warp=lambda x, y, z: (x, y, z + .1 * sin(x * 6))); return p
def pwave(v, far): # storm waves: three curling layers of blue
    p = P2(); W = [(-4.6, -1.5), (4.6, -1.5), (3.4, .6), (2.2, 2.6), (1.4, 3.35), (.6, 3.7), (-.3, 3.75), (-1.1, 3.4), (-1.75, 2.7), (-1.75, 2.1), (-1.3, 1.8), (-.95, 2.2), (-.5, 2.35), (0, 2.1), (.1, 1.6), (-.4, .8), (-2.6, .2)]
    for z, s, c, d in ((0, 1, '#2f86b8', '#7cc7e2'), (.7, .84, '#4fa9d2', '#a7dcec'), (1.3, .66, '#86cbe4', '#e2f5fa')): card(p, [(x * s, y * s) for x, y in W], c, (0, 0, z), th=.12, border=.16, c2=d, warp=lambda x, y, z: (x, y, z + .1 * (y - 1) ** 2 * .5))
    if not far: [p.a(ball(.1 + .05 * (i % 3), (-1.6 - .25 * i % 1.1, 2.6 + (i * .37) % 1.5, .3 + (i * .53) % 1.1), seg=8), EDGE, 'card') for i in range(9)]
    return p
def pbuoy(v, far): p = P2(); can(p, '#f2553c', .8, .5, 1.1, 10, (0, -.25, 0), EDGE); can(p, '#ffe08a', .42, .03, 1.0, 8, (0, .87, 0), '#fff3c4', 'lamp'); p.a(torus(.8, .1, (0, -.2, 0), (H, 0, 0), seg=20, m=6), EDGE, 'card'); return p
def plamp(v, far):
    p = P2(); can(p, '#5b6a86', .2, .1, 4.4, 6, (0, -.3, 0), '#7384a4'); can(p, '#46536e', .42, .26, .35, 8, (0, 0, 0)); p.a(tube([(0, 3.9, 0), (.1, 4.5, 0), (.7, 4.8, 0), (1.3, 4.55, 0)], [.08, .07, .06, .05], 6, 8), '#5b6a86', 'card'); p.a(tube([(1.3, 4.5, 0), (1.3, 4.1, 0)], .02, 4, 1), EDGE, 'card'); lantern(p, '#ff8a4a', 2.95, .92, (1.3, 0, 0)); return p
def pfloat(v, far): p = P2(); card(p, [(cos(i / 8 * 2 * pi) * 1.05, sin(i / 8 * 2 * pi) * 1.05) for i in range(8)], '#8a6244', (0, .06, 0), (H, 0, 0), .1, .1); lantern(p, ['#ff7a45', '#ffb63a'][v], .12, 1.05); far or [card(p, [(0, 0), (.34, .5), (0, 1.15), (-.34, .5)], '#ffd0d8', (sin(i / 8 * 2 * pi) * .62, .12, cos(i / 8 * 2 * pi) * .62), (.95, i / 8 * 2 * pi, 0), .03, .03) for i in range(8)]; return p
def pcloud(v, far):
    p = P2(); a, b, c = [('#ffffff', '#eef6fb', '#dcebf5'), ('#8d9ab2', '#6d7b95', '#a9b6ca'), ('#7378c8', '#565caf', '#9a9ee0')][v]; s = [(x, max(-2.2, y)) for x, y in blob(5.4, 7 + v, .2, 1.75, .78, 44)]; w = lambda x, y, z: (x, y, z - .022 * x * x); q = lambda k, dx, dy: [(x * k + dx, y * k * .95 + dy) for x, y in s]
    card(p, s, a, th=.16, border=.2, c2=EDGE if v == 0 else c, warp=w); card(p, q(.7, 2.2, -.5), b, (0, 0, .75), th=.14, border=.16, c2=a, warp=w); card(p, q(.5, -3.2, -.8), c, (0, 0, 1.3), th=.12, border=.14, c2=b, warp=w); card(p, q(.6, -1, .4), b, (0, 0, -.8), th=.12, border=.14, warp=w); [p.a(tube([(x, 2, 0), (x, 92, 0)], .035, 4, 1), EDGE, 'card') for x in (-3.4, 3.8)]; return p
def pstar(v, far): p = P2(); gem(p, 1.55, (0, 0, 0), '#ffe28a', 'lamp'); p.a(tube([(0, 1.5, 0), (0, 92, 0)], .03, 4, 1), EDGE, 'card'); return p
def pbolt(v, far): p = P2(); card(p, [(0, 0), (2.6, 6), (1, 6), (3.4, 12), (-1.4, 5), (.4, 5)], '#ffe04a', th=.2, border=.22, surf='lamp'); return p
def plight(v, far):
    p = P2(); n = 16
    for i in range(6): can(p, EDGE if i % 2 else '#f2553c', 4.1 - i * .36, 3.74 - i * .36, 3.62, n, (0, i * 3.6 - .3, 0), '#f1e8d6' if i % 2 else '#e2462e'); far or p.a(torus(3.78 - i * .36, .1, (0, i * 3.6 + 3.3, 0), (H, 0, 0), seg=n * 2, m=5), EDGE, 'card')
    can(p, '#5b6a86', 3.2, 3.3, .5, n, (0, 21.4, 0), '#7384a4'); can(p, '#ffe28a', 1.7, 1.7, 2.6, 10, (0, 21.9, 0), '#fff3c4', 'lamp'); can(p, '#f2553c', 2.6, .04, 2.8, 14, (0, 24.6, 0), '#ff7a5e'); gem(p, .6, (0, 27.7, 0), '#ffd873', 'foil')
    for i in range(8 if far else 16): a = i / (8 if far else 16) * 2 * pi; p.a(tube([(sin(a) * 3.1, 21.9, cos(a) * 3.1), (sin(a) * 3.1, 22.8, cos(a) * 3.1)], .06, 4, 1), EDGE, 'card')
    p.a(torus(3.1, .07, (0, 22.85, 0), (H, 0, 0), seg=32, m=5), EDGE, 'card'); card(p, [(-1, 0), (1, 0), (1, 2.2), (0, 3), (-1, 2.2)], '#2f7fae', (0, 0, 4.02), (-.1, 0, 0), .1, .12)
    for i, y in enumerate((7, 11.4, 15.6)): a = (.5, -.4, .2)[i]; R = 4.05 - y * .1; card(p, ring(.62, 12), '#ffd873', (sin(a) * R, y, cos(a) * R), (-.1, a, 0), .08, .14, 'lamp')
    return p
def pquay(v, far): # the loading crane that will one day be a bird
    p = P2(); red = '#f2553c'
    for x in (-4, 4):
        for z in (-1.1, 1.1): card(p, [(x - .5, -2), (x + .5, -2), (x * .35 + .4, 22), (x * .35 - .4, 22)], red, (0, 0, z), th=.24, border=.12, c2='#ff8468')
    for z in (-1.1, 1.1):
        for i in range(4): card(p, [(-3.6 + i * .6, 2 + i * 4.8), (-3.2 + i * .6, 1.6 + i * 4.8), (3.2 - i * .6, 6 + i * 4.8), (2.9 - i * .6, 6.5 + i * 4.8)], '#fff3dc', (0, 0, z * 1.12), th=.1, border=0); card(p, [(3.6 - i * .6, 2 + i * 4.8), (3.2 - i * .6, 1.6 + i * 4.8), (-3.2 + i * .6, 6 + i * 4.8), (-2.9 + i * .6, 6.5 + i * 4.8)], '#f4dcb4', (0, 0, z * .9), th=.1, border=0)
    card(p, [(-12, 21), (22, 24.5), (22, 25.6), (0, 27), (-12, 24)], red, th=1.4, border=.18, c2='#ff8468'); card(p, [(-2, 26), (2, 26), (0, 31)], red, th=.8, border=.16); carton(p, 4, 3.6, 3.4, '#f3b229', (-9, 17.4, 0), c2='#ffd873'); carton(p, 3.6, 3, 3, '#2f8fd0', (19, 9, 0), c2='#8cc8ea', flap=1); p.a([tube([(19 + e, 12, 0), (19, 24.4, 0)], .06, 4, 1) for e in (-1.4, 1.4)], '#5b6a86', 'card'); p.a([tube([(0, 31, 0), (x, y, 0)], .05, 4, 1) for x, y in ((21, 25.4), (-11, 24))], EDGE, 'card'); card(p, rect(1.6, 1.4, 0, 0), '#ffe08a', (-9, 18.6, 1.72), th=.06, border=.12, surf='lamp'); return p
# ------------------------------------------------------------ the great crane, and smaller folded animals
def cranebody(p, A, B, s=1., pos=(0, 0, 0)):
    f = lambda *q: [tuple(np.array(t, float) * s + np.array(pos)) for t in q]
    for e in (-1, 1):
        o = lambda q: q if e > 0 else q[::-1]; w = e * 1.8; sheet(p, f(*o([(0, 1.6, 0), (0, -.6, 4.6), (w, 0, .4)])), A, th=.05 * s); sheet(p, f(*o([(0, 1.6, 0), (w, 0, .4), (0, -.2, -4.6)])), B, th=.05 * s); sheet(p, f(*o([(0, -1.8, 0), (w, 0, .4), (0, -.6, 4.6)])), B, th=.05 * s); sheet(p, f(*o([(0, -1.8, 0), (0, -.2, -4.6), (w, 0, .4)])), A, th=.05 * s)
        sheet(p, f(*o([(0, .2, 3.4), (0, 7.2, 8), (e * .25, 6.6, 8.2), (e * .7, -.5, 4)])), A, th=.05 * s); sheet(p, f(*o([(0, 7.2, 8), (0, 5.6, 11.4), (e * .3, 6.4, 8.3)])), EDGE, th=.05 * s); sheet(p, f(*o([(0, .4, -3.4), (e * .7, -.4, -4), (0, 6.4, -11)])), B, th=.05 * s)
    return p
def pbird(v, far): return cranebody(P2(), '#f2553c', '#ff8a66')
def pwing(v, far): # hinged at x = 0, reaching out to one side; gilded feathers along the back edge
    p = P2(); s = 1 if v == 0 else -1; o = lambda q: q if s > 0 else q[::-1]; A, B, Gd = '#f2553c', '#ff8a66', '#ffd24a'; f = lambda x, z: (s * x, .6 + .11 * x if x <= 8 else 1.48 - (x - 8) * .085, z)
    sheet(p, o([f(0, 3.2), f(8, 3.4), f(8, -4.6), f(0, -3.2)]), A, th=.08); sheet(p, o([f(8, 3.4), f(18.5, -3.6), f(8, -4.6)]), B, th=.08); up = lambda q, d=.07: (q[0], q[1] + d, q[2]); sheet(p, o([up(f(0, -2.6)), up(f(8, -4)), up(f(8, -5.2)), up(f(0, -3.8))]), Gd, 'foil', .05); sheet(p, o([up(f(8, -4)), up(f(18, -3.3)), up(f(18.5, -4.1)), up(f(8, -5.2))]), Gd, 'foil', .05)
    for i in range(5): x = 2.4 + i * 2.3; card(p, ring(.62, 12), '#ffe08a', up(f(x, -.2 - i * .3), .06), (-H, 0, 0), .06, .08, 'lamp'); far or card(p, ring(.36, 10), '#f2553c', up(f(x, -.2 - i * .3), .12), (-H, 0, 0), .05, 0)
    if not far:
        for i in range(7): x = 1 + i * 1.1; sheet(p, o([up(f(x, 2.9 - i * .02), .03), up(f(x + .5, 1.2), .05), up(f(x, -2.2 - i * .16), .03), up(f(x - .5, 1.2), .05)]), '#ff7458', th=.03, rim=False)
    return p
def pgull(v, far): p = P2(); s = 1 if v == 0 else -1; o = lambda q: q if s > 0 else q[::-1]; sheet(p, o([(0, 0, .7), (s * .95, .12, .1), (0, 0, -.5)]), '#ffffff', th=.03); sheet(p, o([(s * .95, .12, .1), (s * 1.9, 0, -.45), (0, 0, -.5)]), '#e9f0f5', th=.03); sheet(p, o([(0, 0, -.4), (s * .35, .05, -1.1), (0, 0, -.9)]), '#ffffff', th=.03); return p
def pswan(v, far):
    p = P2(); W, C = '#ffffff', '#e8eef4'
    for e in (-1, 1): o = lambda q: q if e > 0 else q[::-1]; sheet(p, o([(0, 1.1, -1.9), (0, .1, 1.5), (e * .95, .5, -.2)]), W); sheet(p, o([(0, -.1, -.6), (e * .95, .5, -.2), (0, .1, 1.5)]), C); sheet(p, o([(0, 1.1, -1.9), (e * .95, .5, -.2), (0, -.1, -.6)]), C); sheet(p, o([(0, .1, 1.3), (0, 2.6, 1.7), (e * .16, 2.2, 1.35), (e * .3, .5, .7)]), W); sheet(p, o([(0, 2.6, 1.7), (0, 2.2, 2.5), (e * .17, 2.25, 1.65)]), W); sheet(p, o([(0, 2.28, 2.33), (0, 2.08, 2.95), (e * .1, 2.16, 2.2)]), '#ff9a45'); sheet(p, o([(e * .9, .55, -.1), (e * 1.1, 1.75, -1.7), (e * .4, .8, -1.2)]), W)
    return p
def pfox(v, far):
    p = P2(); c, d = [('#f07a35', '#ff9f5a'), ('#7a56c8', '#9d7ee0')][v]
    for e in (-1, 1): o = lambda q: q if e > 0 else q[::-1]; sheet(p, o([(0, 0, .9), (e * .95, 0, .1), (0, 2.1, .35)]), c); sheet(p, o([(e * .95, 0, .1), (0, 0, -.9), (0, 2.1, .35)]), d); sheet(p, o([(0, 1.75, 1.45), (e * .85, 2.55, .4), (0, 2.75, .45)]), c); sheet(p, o([(0, 1.75, 1.45), (0, 1.7, .6), (e * .85, 2.55, .4)]), EDGE); sheet(p, o([(e * .25, 2.65, .42), (e * .85, 2.5, .4), (e * .72, 3.55, .2)]), c, back=EDGE); sheet(p, o([(0, .05, -.8), (e * .55, .3, -1.7), (0, 1.9, -2.3)]), d)
    p.a(ball(.11, (0, 1.76, 1.46), seg=8), INKC, 'card'); far or [p.a(ball(.07, (e * .3, 2.3, .98), seg=6), INKC, 'card') for e in (-1, 1)]; return p
def pfrog(v, far):
    p = P2(); c, d = '#5cc06a', '#8fdc84'
    for e in (-1, 1): o = lambda q: q if e > 0 else q[::-1]; sheet(p, o([(0, .95, 1.1), (e * .8, .5, .5), (0, 1.15, -.2)]), d); sheet(p, o([(e * .8, .5, .5), (e * .7, .2, -1), (0, 1.15, -.2)]), c); sheet(p, o([(0, 1.15, -.2), (e * .7, .2, -1), (0, .2, -1.2)]), d); sheet(p, o([(0, .95, 1.1), (0, .3, .7), (e * .8, .5, .5)]), EDGE); sheet(p, o([(e * .7, .55, .5), (e * 1.35, 0, 1.1), (e * .95, 0, .3)]), c); sheet(p, o([(e * .6, .5, -.7), (e * 1.4, .35, -.4), (e * 1.2, 0, -1.4)]), c); p.a(ball(.2, (e * .42, 1.08, .55), seg=8), EDGE, 'card').a(ball(.1, (e * .46, 1.13, .7), seg=7), INKC, 'card')
    return p
# ------------------------------------------------------------ along the road
ICON = {'boat': lambda p, z, s: (card(p, [(-1.5, .55), (1.5, .55), (.9, -.35), (-.9, -.35)], EDGE, (0, 0, z * s), th=.1, border=0), card(p, [(-.75, .7), (.75, .7), (0, 1.7)], EDGE, (0, 0, z * s), th=.1, border=0)), 'plane': lambda p, z, s: card(p, [(-1.6 * s, .4), (1.7 * s, 1.3), (.35 * s, -.55), (.1 * s, .25)], EDGE, (0, 0, z * s), th=.1, border=0),
        'kart': lambda p, z, s: (card(p, rect(2.4, .7, 0, .2), EDGE, (0, 0, z * s), th=.1, border=0), [card(p, ring(.5, 14, x, .1), INKC, (0, 0, (z + .08) * s), th=.1, border=.12) for x in (-.8, .8)])}
def pgate(v, far): # the corner of a page, standing up over the road. Built for a half-width of 15.6 m
    p = P2(); n = ('boat', 'plane', 'kart')[v]; c, l = {'boat': ('#2f8fd0', '#bfe6f5'), 'plane': ('#f2553c', '#ffd9c9'), 'kart': ('#f3b229', '#fff0c4')}[n]; W = 15.6
    for e in (-1, 1): card(p, [(e * W, -1.5), (e * (W + 2.6), -1.5), (e * (W + 2.2), 8.4), (e * (W - .4), 7.4)], c, th=.4, border=.22, c2=l); card(p, [(e * (W + .5), 1), (e * (W + 1.8), 1), (e * (W + 1.6), 6.4), (e * (W + .4), 6)], l, th=.5, border=.0); far or [gem(p, .38, (e * (W + 1.08), 1.9 + i * 1.35, .32 * q), '#ffd873', 'foil') for i in range(3) for q in (-1, 1)]
    card(p, [(-W - 2.4, 8.2), (-W * .3, 7.2), (W * .3, 7.2), (W + 2.4, 8.2), (W + 1.4, 10.4), (0, 11.6), (-W - 1.4, 10.4)], c, th=.4, border=.24, c2=l); card(p, ring(1.9, 20, 0, 9.3), l, th=.56, border=.14, surf='card')
    for s in (1, -1): q = P2(); ICON[n](q, .36, s); p.join(q, (0, 8.85, 0), (0, 0, 0), 1.05)
    if not far:
        for i in range(-6, 7): # bunting of folded triangles
            x = i * W / 6.5; y = 7.35 + .9 * abs(i / 6.5) ** 2 - .15; card(p, [(x - .7, y), (x + .7, y), (x, y - 1.15)], ['#f2553c', '#fff3dc', '#2f8fd0', '#f3b229', '#3fae7a'][(i + 6) % 5], th=.04, border=.05)
    return p
def psign(v, far):
    p = P2(); col = ('#f2553c', '#7a56c8', '#f2553c', '#2f8fd0')[v]; can(p, KRAFT, .28, .2, 4, 6, (0, 0, 0), '#bd8f62'); card(p, [(-2.3, 2.6), (2.3, 2.6), (2.5, 4.6), (0, 5.3), (-2.5, 4.6)], col, (0, 0, .3), th=.24, border=.18)
    if v < 2: q = P2(); ICON['plane' if v else 'kart'](q, .2, 1); p.join(q, (-.75, 3.6, .3), (0, 0, 0), .75)
    for e in (-1, 1): card(p, [(.9, 3.75 + e * .75), (1.35, 3.75 + e * .75), (2.05, 3.75), (1.6, 3.75)], '#fff2b8', (0, 0, .5), th=.08, border=0, surf='lamp')
    return p
def parch(v, far): # the start: a book opening over the road, half-width 16 m
    p = P2(); W = 16
    for e in (-1, 1): card(p, rect(2.6, 10, e * (W + .8), -1), '#f3b229', th=.5, border=.22, c2='#ffd873'); [card(p, ring(.62, 14, e * (W + .8), 1.6 + i * 1.9), ['#f2553c', EDGE][i % 2], th=.7, border=.12) for i in range(4)]; can(p, '#2f8fd0', 1.5, .05, 2.6, 10, (e * (W + .8), 9, 0), '#8cc8ea'); gem(p, .7, (e * (W + .8), 12, 0), '#ffd873', 'foil')
    for z, th in ((0, .5),): card(p, [(-W - 2.4, 8.4), (0, 7.6), (W + 2.4, 8.4), (W + 2.4, 11.4), (0, 10.8), (-W - 2.4, 11.4)], '#f2553c', th=th, border=.26, c2='#ff7a5e')
    for i in range(4): [card(p, [(e * .2, 10.75 + i * .16), (e * (W + 1), 11.35 + i * .16), (e * (W + 1), 11.47 + i * .16), (e * .2, 10.87 + i * .16)], EDGE if i % 2 else '#efe3c8', (0, 0, 0), th=.46 - i * .06, border=0) for e in (-1, 1)] # the page block
    t = ('ORIGAMI HARBOUR', 'START', 'MOWGLI KART')[v]
    for s in (1, -1): p.a(text(t, 2.1, .08, (0, 9.35, .34 * s), (0, 0 if s > 0 else pi, 0)), EDGE, 'card')
    for i in range(7 if far else 15): x = -W + 1 + i * (2 * W - 2) / (6 if far else 14); y = 8.15 - (1 - abs(x) / W) * .6; card(p, [(x - .8, y), (x + .8, y), (x, y - 1.35)], ['#2f8fd0', '#f3b229', '#3fae7a', EDGE][i % 4], th=.05, border=.06)
    return p
def pdoll(v, far): # paper-chain people
    p = P2(); up = [(-.34, 0), (.34, 0), (.42, .95), (.95, 1.75), (.74, 1.88), (.22, 1.2), (-.22, 1.2), (-.74, 1.88), (-.95, 1.75), (-.42, .95)] if v == 0 else [(-.3, 0), (.3, 0), (.36, .9), (.98, .75), (1, 1), (.25, 1.22), (-.25, 1.22), (-.8, 1.9), (-1, 1.75), (-.4, .9)]
    card(p, up, '#ffffff', th=.05, border=.05, surf='dye'); card(p, ring(.32, 16, 0, 1.5), '#ffd9b8', (0, 0, .02), th=.08, border=.03); far or [p.a(ball((.035, .05, .02), (e * .11, 1.55, .08), seg=6), INKC, 'card') for e in (-1, 1)]; far or p.a(tube([(-.1, 1.42, .075), (0, 1.38, .085), (.1, 1.42, .075)], .014, 4, 4), INKC, 'card'); return p
def pseat(v, far): p = P2(); [p.a(box(6.9, 1 + r * 1.2, 1.6, (0, (1 + r * 1.2) / 2 - .5, r * 1.6 + .8), b=.04), ['#f2553c', '#fff3dc', '#f3b229'][r], 'card') for r in range(3)]; return p
def pwall(v, far): # one pleat of a concertina fence, 2 m long, coloured by the course
    p = P2(); h = 1.05 if v == 0 else 1.5; q = [(-1, .42), (0, 0), (1, .42)]
    for a, b in ((0, 1), (1, 2)):
        (x0, z0), (x1, z1) = q[a], q[b]; sheet(p, [(x0, -.35, z0), (x1, -.35, z1), (x1, h - .16, z1), (x0, h - .16, z0)], '#ffffff', 'dye', .07); sheet(p, [(x0, h - .16, z0), (x1, h - .16, z1), (x1, h, z1), (x0, h, z0)], EDGE, 'card', .1)
        if not far: x, z = (x0 + x1) / 2, (z0 + z1) / 2; a2 = math.atan2(-(z1 - z0), x1 - x0); [card(p, starry(.24), EDGE, (x + e * sin(a2) * .05, .42, z + e * cos(a2) * .05), (0, a2 + (0 if e > 0 else pi), 0), .02, 0) for e in (1, -1)]
    return p
def pleg(v, far): p = P2(); w = 1.; card(p, [(-w, 0), (-w * .55, 0), (-.3, .42), (0, .62), (.3, .42), (w * .55, 0), (w, 0), (w * .8, .97), (-w * .8, .97)], '#d99a5e', th=.045, border=.018, c2='#eec08e'); return p # scaled to each bridge pier
def pleaf(v, far): p = P2(); sheet(p, [(0, 0, .5), (.28, .06, 0), (0, 0, -.5), (-.28, .06, 0)], '#ffffff', 'dye', .02); return p
# ------------------------------------------------------------ in the way, and worth having
def ptug(v, far):
    p = P2()
    for s in (-1, 1): o = lambda q: q if s > 0 else q[::-1]; sheet(p, o([(0, 1.5, 3), (0, -.4, 2), (s * 1.6, 1.1, 0)]), '#f2553c', th=.07); sheet(p, o([(0, -.4, 2), (0, -.4, -2), (s * 1.6, 1.1, 0)]), '#ff7a5e', th=.07); sheet(p, o([(0, -.4, -2), (0, 1.4, -2.7), (s * 1.6, 1.1, 0)]), '#f2553c', th=.07); sheet(p, o([(0, 1.5, 3), (s * 1.6, 1.1, 0), (0, 1.05, 0)]), '#fff3dc', th=.06); sheet(p, o([(0, 1.05, 0), (s * 1.6, 1.1, 0), (0, 1.4, -2.7)]), '#f4dcb4', th=.06)
    carton(p, 1.7, 1.5, 1.9, EDGE, (0, 1.15, -.4)); carton(p, 2.1, .25, 2.3, '#2f8fd0', (0, 2.65, -.4)); can(p, '#f3b229', .42, .5, 1.3, 10, (0, 2.9, -.7), '#5b6a86'); [card(p, ring(.3, 16), '#ffffff', (s * .42, 1.95, .58), th=.08, border=0) for s in (-1, 1)]; [card(p, ring(.15, 12), INKC, (s * .4, 1.92, .66), th=.06, border=0) for s in (-1, 1)]; p.a(torus(.5, .16, (0, .95, 2.75), (.5, 0, 0), seg=18, m=8), INKC, 'card'); return p
def pload(v, far): # a crate swinging low from two ropes
    p = P2(); carton(p, 2.7, 2.5, 2.7, '#f3b229', (0, .35, 0), c2='#ffd873', flap=1)
    for z in (1, -1):
        for r in (.75, -.75): card(p, rect(.3, 2.6, 0, -1.3), '#f2553c', (0, 1.6, z * 1.39), (0, 0, r), .06, 0)
        card(p, ring(.55, 14), EDGE, (0, 1.6, z * 1.44), th=.06, border=0)
    p.a([tube([(s * 1.1, 2.85, 0), (0, 5.5, 0), (0, 26, 0)], .05, 5, 3) for s in (-1, 1)], '#5b6a86', 'card'); return p
def pparcel(v, far):
    p = P2(); S = 1.5; p.a(box(S, S, S, b=.05, seg=2), '#ff6f91', 'card', '#ff9fb4'); p.a(box(.32, S + .05, S + .05, b=.02), '#ffe28a', 'foil').a(box(S + .05, S + .05, .32, b=.02), '#ffe28a', 'foil')
    for i in range(4): a = i * H; gem(p, .52, (sin(a) * .82, 0, cos(a) * .82), EDGE) if i % 2 == 0 else p.join(gem(P2(), .52, (0, 0, .82), EDGE), (0, 0, 0), (0, a, 0))
    for s in (-1, 1): p.a(torus(.3, .07, (s * .3, S / 2 + .22, 0), (0, .4 * s, s * .5), seg=16, m=5, sc=(1, .75, 1.6) if False else 1), '#ffe28a', 'foil')
    return p
def phoop(v, far): # a paper ring to fly through: a twisted band of gold and cream
    p = P2(); n = 20 if far else 36; R = 2.95
    for k in range(2):
        V = []; F = []
        for i in range(n):
            if i % 2 != k: continue
            for e, d in ((0, 0), (1, 0), (1, 1), (0, 1)): a = (i + e) / n * 2 * pi; t = a * 2; r = R + (.36 * cos(t)) * (1 if d else -1); z = .36 * sin(t) * (1 if d else -1); V.append((cos(a) * r, sin(a) * r, z))
            b = len(V) - 4; F += [(b, b + 1, b + 2, b + 3), (b + 3, b + 2, b + 1, b)]
        p.a(G(V, F, 1), '#ffc93a' if k else '#fff3c4', 'lamp')
    p.a([torus(R + e * .4, .04, seg=n, m=4) for e in (-1, 1)], '#ff9d2e', 'card'); far or [gem(p, .3, (cos(a) * R, sin(a) * R, 0), EDGE) for a in np.arange(0, 6.2, 2 * pi / 5)]; return p
# ------------------------------------------------------------ what a kart folds into. Two hinged halves; the sheet takes the kart's colour, the stripe the driver's
def phull(v, far):
    p = P2(); s = 1 if v == 0 else -1; o = lambda q: q if s > 0 else q[::-1]; bow, stern, kf, kb, rim, f1, f2 = (0, 1.15, 2.75), (0, 1.1, -2.35), (0, -.12, 1.25), (0, -.12, -1.2), (s * 1.45, .92, -.05), (s * .55, .28, .4), (s * .55, .28, -.6)
    sheet(p, o([bow, kf, rim]), '#ffffff', 'dye', .05); sheet(p, o([kf, kb, rim]), '#e9e9e9', 'dye', .05); sheet(p, o([kb, stern, rim]), '#ffffff', 'dye', .05); sheet(p, o([bow, rim, f1]), '#ffffff', 'pale', .05); sheet(p, o([rim, stern, f2]), '#ffffff', 'pale', .05); sheet(p, o([rim, f2, f1]), '#f2f2f2', 'pale', .05); sheet(p, o([(0, .24, 1.6), f1, f2, (0, .24, -1.6)]), '#dddddd', 'pale', .05)
    p.a(tube([bow, rim, stern], .045, 5, 2), EDGE, 'card'); sheet(p, o([(0, .3, -1.3), (s * .62, .8, -1.24), (0, 1.5, -1.54)]), '#ffffff', 'pale', .05); return p
def phullt(v, far): p = P2(); s = 1 if v == 0 else -1; o = lambda q: q if s > 0 else q[::-1]; q = lambda u, y: tuple(np.array([0, 1.15, 2.75]) * (1 - u) + np.array([s * 1.45, .92, -.05]) * u + np.array([s * .035, y, .03])); sheet(p, o([q(.35, -.16), q(.33, -.42), q(.86, -.3), q(.9, -.12)]), '#ffffff', 'dye', .04); return p
def pplane(v, far):
    p = P2(); s = 1 if v == 0 else -1; o = lambda q: q if s > 0 else q[::-1]; nose, tail, tip, in1, keel = (0, .42, 3.3), (0, .5, -2.1), (s * 2.75, .86, -2.1), (s * .55, .56, -2.1), (0, -.42, -1.9)
    sheet(p, o([nose, in1, tail]), '#ffffff', 'pale', .05); sheet(p, o([nose, tip, in1]), '#ffffff', 'dye', .05); sheet(p, o([(0, .47, 3.2), (s * 1.62, .77, -2.1), (s * 1.3, .74, -2.1)]), EDGE, 'card', .03); sheet(p, o([nose, tail, keel]), '#dcdcdc', 'dye', .05); p.a(tube([nose, tip], .035, 5, 1), EDGE, 'card'); p.a(tube([in1, tip], .035, 5, 1), EDGE, 'card'); return p
def pplanet(v, far): p = P2(); s = 1 if v == 0 else -1; o = lambda q: q if s > 0 else q[::-1]; sheet(p, o([(s * 1.72, .78, .1), (s * 2.95, 1.5, -2.2), (s * 2.75, .9, -2.1)]), '#ffffff', 'dye', .05); return p
# ------------------------------------------------------------ a page somebody drew: the pencil case has been tipped out
def ppencil(v, far):
    p = P2(); n = 6; can(p, '#ffffff', .62, .62, 9, n, (0, -.4, 0), '#e8e8e8', 'dye'); can(p, '#f3d9b0', .62, .2, 1.5, 12, (0, 8.6, 0), '#e7c795'); can(p, '#ffffff', .2, .01, .55, 8, (0, 10.1, 0), None, 'dye'); return p
def prubber(v, far): p = P2(); p.a(box(5, 2, 2.6, (0, .95, 0), b=.28, seg=3), '#ffffff', 'dye'); p.a(box(3.2, 2.12, 2.72, (.9, .95, 0), b=.1), EDGE, 'card'); far or [p.a(box(3.22, .2, 2.74, (.9, .95 + e * .5, 0), b=.02), '#2f8fd0', 'card') for e in (-1, 1)]; return p
def ppin(v, far): p = P2(); p.a(cyl(.05, .14, 2.4, (0, .9, 0), seg=8), '#c9d2dc', 'metal'); p.a(lathe([(0, 1.95), (1, 2), (1.02, 2.2), (.6, 2.45), (.5, 3.2), (.62, 3.85), (.98, 4.0), (1, 4.25), (.7, 4.4), (0, 4.42)], seg=12 if far else 28), '#ffffff', 'dye'); return p
def pnote(v, far):
    p = P2(); f = lambda x, y, z: (x, y, z + .05 * (y ** 2) * .5); card(p, [(-1.9, 0), (1.9, 0), (1.9, 3.1), (1.2, 3.8), (-1.9, 3.8)], '#ffffff', th=.05, border=0, surf='dye', warp=f); sheet(p, [(1.2, 3.75, .42), (1.9, 3.05, .3), (1.25, 3.1, .5)], '#ffffff', 'pale', .03)
    for i in range(4): card(p, [(-1.4, .7 + i * .7), (1.3 if i else .4, .7 + i * .7), (1.3 if i else .4, .8 + i * .7), (-1.4, .8 + i * .7)], '#6b7896', (0, 0, .04), th=.03, border=0, warp=f, lv=1)
    return p
def pclip(v, far): p = P2(); q = [(0, .2, 0), (0, 4.4, 0), (.5, 5.2, 0), (1.2, 5.2, 0), (1.7, 4.4, 0), (1.7, .9, 0), (1.3, .3, 0), (.8, .3, 0), (.45, .9, 0), (.45, 3.6, 0), (.8, 4.2, 0), (1.25, 3.6, 0), (1.25, 1.4, 0)]; p.a(tube(q, .1, 5 if far else 8, 24 if far else 60, tip=False), '#ffffff', 'dye'); return p
def pruler(v, far):
    p = P2(); card(p, rect(14, 2.6, 0, 0), '#ffe08a', th=.16, border=0, c2='#ffd25a')
    if not far: [card(p, rect(.07, 1.0 if i % 5 == 0 else .55, -6.6 + i * .44, 1.62 if i % 5 == 0 else 2.05), INKC, th=.18, border=0) for i in range(31)]
    return p
# ------------------------------------------------------------ light things to drive through
def pcarton(v, far): p = P2(); carton(p, 1, 1, 1, '#d6a873', (0, -.5, 0), c2='#e8c698', flap=1); p.a(box(.2, 1.02, 1.02, b=0), '#f7ead0', 'card'); far or [card(p, starry(.22), ('#f2553c', '#2f8fd0')[i % 2], (sin(i * H) * .51, 0, cos(i * H) * .51), (0, i * H, 0), .02, 0) for i in (1, 3)]; return p
def pwad(v, far): # a sheet somebody screwed up and threw away
    g = ball(.46, seg=10 if far else 18); p = P2(); g = g.warp(lambda x, y, z: tuple(np.array([x, y, z]) * (1 + .5 * vn(x * 2, y * 2, z * 2, 2.6) - .22 * abs(vn(x, y, z, 6))))); g.sharp = 12; p.a(g, '#f4ecd8', 'card'); return p
def pcup(v, far): p = P2(); n = 10 if far else 20; p.a(lathe([(0, -.42), (.24, -.42), (.33, .4), (.355, .4), (.355, .44), (.31, .44), (.31, .4), (.23, -.36), (0, -.36)], seg=n), '#fdf7ea', 'card'); p.a(lathe([(.262, -.18), (.305, .2), (.312, .2), (.27, -.18)], seg=n), '#f2553c', 'card'); return p
def pscrap(v, far): p = P2(); card(p, [(-.22, -.16), (.2, -.14), (.24, .1), (.02, .17), (-.2, .12)], '#e0b683', (0, 0, 0), (H, 0, 0), .02, 0); return p
# ------------------------------------------------------------ hills: tall cut-outs propped up at the back of the page
def phill(v, far):
    p = P2(); r = RS(700 + v); n = 60; col, c2 = [('#8ccfae', '#c4ead0'), ('#6fbf9d', '#a5dcc0'), ('#55ab90', '#8fd0b0'), ('#9fd4c4', '#d8efe4')][v]
    for k in range(3):
        a = r.rand(4) * 6.28; f = lambda x: (.62 - .17 * k) * (.55 + .3 * sin(x * (2.1 + k) + a[0]) + .17 * sin(x * (4.3 + k) + a[1]) + .07 * sin(x * 9 + a[2])) * (1 - .55 * abs(x) ** 3); pts = [(-1.1, -.3), (1.1, -.3)] + [(1.1 - 2.2 * i / n, max(-.28, f(1.1 - 2.2 * i / n))) for i in range(n + 1)]; k3 = lin(col) * (1 - .1 * k); card(p, pts, col if k == 0 else hexd(col, 1 - .1 * k), (0, 0, .07 * k), th=.012, border=.012, c2=hexd(c2, 1 - .1 * k))
    for i in range(5): x = -.8 + i * .4; p.a(G([(x, .3, -.01), (x, -.3, -.01), (x, -.3, -.3)], [(0, 1, 2), (2, 1, 0)], 1), EDGE, 'card')
    return p
# ------------------------------------------------------------ who drives the things in the way: folded animals in pieces, hung together by native/js/cast.js. All look along +z
def fold(p, pts, col, th=.045, back=None): # a facet and its twin on the other side
    for e in (-1, 1): q = [(e * x, y, z) for x, y, z in pts]; sheet(p, q if e > 0 else q[::-1], col, th=th, back=back)
    return p
def eyes2(p, x, y, z, r=.17): return p.a([ball((r, r, r * .7), (e * x, y, z), (0, e * .35, 0), seg=9 if FAR else 16) for e in (-1, 1)], EDGE, 'card').a([ball((r * .52, r * .56, r * .4), (e * (x + r * .12), y + r * .05, z + r * .52), (0, e * .3, 0), seg=8 if FAR else 12) for e in (-1, 1)], INKC, 'card')
def pcap(v, far): # the tug's captain, an otter. 0 body, 1 head at (0, 1.12, .05), 2 right arm at (-.42, .92, .1), 3 the ship's wheel, axle along z
    p = P2(); A, B, C, N = '#a8643a', '#c98350', '#f7e6c8', '#2b4a8a'
    if v == 0:
        fold(p, [(0, 0, .5), (.52, 0, 0), (.44, 1.0, .0), (0, 1.05, .3)], N); fold(p, [(.52, 0, 0), (0, 0, -.5), (0, 1.05, -.28), (.44, 1.0, 0)], '#35589e'); fold(p, [(0, .1, .53), (.2, .3, .44), (.17, .95, .32), (0, .98, .34)], C); fold(p, [(0, 1.0, .34), (.44, 1.0, .02), (.3, .72, .34)], '#fffaf0')
        far or p.a([ball(.05, (e * .24, y, .39), seg=8) for e in (-1, 1) for y in (.35, .62)], '#ffd873', 'foil'); fold(p, [(0, .1, -.45), (.2, .12, -.75), (0, .3, -1.5)], A); return fold(p, [(0, .1, -.45), (.2, .12, -.75), (0, -.02, -1.5)], B)
    if v == 1:
        fold(p, [(0, .72, .1), (.46, .5, .05), (.3, .3, .42), (0, .4, .52)], B); fold(p, [(0, .72, .1), (0, .5, -.42), (.46, .5, .05)], A); fold(p, [(.46, .5, .05), (0, .5, -.42), (0, 0, -.2), (.34, 0, .06)], A); fold(p, [(0, .4, .52), (.3, .3, .42), (.24, .06, .46), (0, .02, .66)], C); fold(p, [(.46, .5, .05), (.34, 0, .06), (.24, .06, .46), (.3, .3, .42)], B); fold(p, [(0, .02, .66), (.24, .06, .46), (0, -.02, .2)], C)
        fold(p, [(.34, .6, 0), (.6, .82, -.02), (.5, .5, -.06)], A, back='#f2b8a0'); eyes2(p, .22, .43, .47, .12); p.a(ball((.11, .08, .08), (0, .35, .64), seg=10), INKC, 'card'); far or p.a([tube([(e * .1, .2, .62), (e * .5, .22 + .1 * j, .6)], .012, 4, 1) for e in (-1, 1) for j in (-1, 1)], INKC, 'card')
        p.a(cyl(.38, .42, .16, (0, .72, 0), seg=10), '#fffaf0', 'card'); p.a(cyl(.5, .44, .2, (0, .88, -.02), (.08, 0, 0), seg=10), '#fffaf0', 'card'); p.a(cyl(.39, .39, .07, (0, .75, 0), seg=10), N, 'card'); sheet(p, [(-.34, .68, .3), (.34, .68, .3), (.22, .62, .62), (-.22, .62, .62)], N); return p.a(star(.12, .05, (0, .84, .47), (-.1, 0, 0)), '#ffd873', 'foil')
    if v == 2: p.a(tube([(0, 0, 0), (-.16, -.2, .24), (.02, -.24, .56)], [.13, .12, .1], 6, 4 if far else 7), '#35589e', 'card'); p.a(cyl(.12, .12, .07, (.0, -.24, .55), (H, 0, 0), seg=8), '#ffd873', 'foil'); return p.a(ball((.12, .12, .13), (.03, -.24, .66), seg=9), A, 'card')
    p.a(torus(.52, .06, (0, 0, 0), seg=14 if far else 26, m=6), '#c98350', 'card').a([cyl(.035, .035, 1.4, (0, 0, 0), (0, 0, a), seg=6) for a in np.arange(0, 3.1, pi / 4)], '#e8a870', 'card').a([ball(.06, (sin(a) * .7, cos(a) * .7, 0), seg=7) for a in np.arange(0, 6.2, pi / 4)], '#ffd873', 'foil'); return p.a(cyl(.12, .12, .14, (0, 0, 0), (H, 0, 0), seg=10), '#ffd873', 'foil')
def pjumbo(v, far): # the dock worker, an elephant pushing a trolley. 0 body, 1 head at (0, 2.35, 1.25), 2 one leg at the hip, 3 ear hinged at (.62, .5, -.1) of the head, 4 trunk at (0, .1, .75) of it, 5 tail
    p = P2(); A, B, C, V = '#7f93c8', '#a3b4de', '#c9d5f0', '#f3862f'
    if v == 0:
        fold(p, [(0, 3.0, .9), (.95, 2.3, 1.1), (1.05, 2.4, -.7), (0, 3.15, -.6)], B); fold(p, [(0, 3.15, -.6), (1.05, 2.4, -.7), (.7, 1.9, -1.55), (0, 2.3, -1.75)], A); fold(p, [(.95, 2.3, 1.1), (.85, 1.1, 1.0), (.95, 1.05, -.7), (1.05, 2.4, -.7)], A); fold(p, [(1.05, 2.4, -.7), (.95, 1.05, -.7), (.6, 1.0, -1.35), (.7, 1.9, -1.55)], B); fold(p, [(0, 3.0, .9), (0, 1.0, 1.35), (.85, 1.1, 1.0), (.95, 2.3, 1.1)], B); fold(p, [(0, .85, 1.0), (.85, 1.1, 1.0), (.95, 1.05, -.7), (0, .85, -.8)][::-1], C); fold(p, [(0, 2.3, -1.75), (.7, 1.9, -1.55), (.6, 1.0, -1.35), (0, .95, -1.4)], A)
        fold(p, [(0, 3.06, .75), (1.0, 2.4, .95), (1.1, 2.48, -.5), (0, 3.22, -.45)], V); fold(p, [(1.0, 2.4, .95), (.95, 1.5, .92), (1.03, 1.5, -.45), (1.1, 2.48, -.5)], V); fold(p, [(1.03, 2.05, .93), (1.01, 1.82, .93), (1.09, 1.85, -.46), (1.12, 2.08, -.48)], '#fff3c0'); return p
    if v == 1:
        fold(p, [(0, 1.0, .1), (.62, .7, .1), (.5, .3, .75), (0, .55, .85)], B); fold(p, [(0, 1.0, .1), (0, .7, -.55), (.62, .7, .1)], A); fold(p, [(.62, .7, .1), (0, .7, -.55), (0, -.3, -.3), (.55, -.2, .1)], A); fold(p, [(.62, .7, .1), (.55, -.2, .1), (.32, -.2, .7), (.5, .3, .75)], A); fold(p, [(0, .55, .85), (.5, .3, .75), (.32, -.2, .7), (0, -.25, .8)], C); fold(p, [(0, -.25, .8), (.32, -.2, .7), (0, -.42, .2)], '#f09aa8')
        fold(p, [(.34, -.05, .72), (.42, -.12, .66), (.44, .05, 1.25)], '#fffaf0'); eyes2(p, .36, .42, .74, .15); p.a([box(.3, .06, .06, (e * .36, .66, .72), (0, e * .3, e * -.25), b=.02) for e in (-1, 1)], '#5b6fa8', 'card')
        p.a(lathe([(.9, 0), (.92, .05), (.6, .1), (.56, .42), (.3, .6), (0, .64)], (0, .82, .02), (.05, 0, 0), 8 if far else 14, 25), '#ffd23a', 'card'); return p.a(lathe([(.02, .62), (.09, .6), (.09, .7), (0, .72)], (0, .84, .02), (0, 0, 0), 8), '#fff3c0', 'card')
    if v == 2: can(p, A, .30, .34, 1.15, 8, (0, -1.12, 0), B); return p.a([ball((.09, .07, .05), (x, -1.06, .3), seg=7) for x in (-.15, 0, .15)], EDGE, 'card')
    if v == 3: sheet(p, [(0, .35, 0), (.75, .7, -.2), (1.15, .1, -.3), (.75, -.75, -.2), (.05, -.4, 0)], B, back='#f3b6c0', th=.05); return p
    if v == 4: p.a(tube([(0, 0, 0), (0, -.35, .3), (0, -.95, .35), (0, -1.35, .62), (0, -1.2, .92)], [.24, .22, .18, .14, .1], 6 if far else 8, 5 if far else 10), A, 'card', B); return p
    p.a(tube([(0, 0, 0), (0, -.35, -.2), (0, -.75, -.15)], [.05, .04, .03], 5, 4), A, 'card'); return p.a(ball((.1, .16, .1), (0, -.85, -.14), seg=7), INKC, 'card')
def ptrolley(v, far): # 0 the hand cart with its parcels, 1 a wheel, axle along x, radius .42
    p = P2()
    if v == 1: p.a(cyl(.42, .42, .2, (0, 0, 0), (0, 0, H), seg=12 if far else 22, b=.03), INKC, 'card').a(cyl(.26, .26, .24, (0, 0, 0), (0, 0, H), seg=12), '#ffd23a', 'card'); return p.a([box(.26, .36, .06, (0, 0, 0), (a, 0, 0), b=0) for a in (0, H)], '#f2553c', 'card')
    p.a(box(2.3, .16, 2.4, (0, .62, .2), b=.04), '#c98350', 'card').a([tube([(e * .95, .66, -.95), (e * .95, 1.6, -1.15), (e * .95, 2.0, -1.35)], .07, 6, 4) for e in (-1, 1)], '#5b6a86', 'card').a(cyl(.08, .08, 2.0, (0, 2.0, -1.35), (0, 0, H), seg=8), '#f2553c', 'card'); carton(p, 1.9, 1.15, 1.7, '#d9a566', (0, .7, .3), c2='#efc48c', flap=1); carton(p, 1.15, .95, 1.05, '#f2553c', (-.25, 1.88, .2), (0, .25, 0), c2='#ff7a5e'); carton(p, .72, .6, .7, '#2f8fd0', (-.15, 2.86, .15), (0, -.3, 0), c2='#5fb0e8')
    for (w, h, d, x, y, z, a, c) in ((1.94, 1.19, .3, 0, .69, .3, 0, '#fff3dc'), (.24, .99, 1.09, -.25, 1.87, .2, .25, '#ffe28a'), (.16, .63, .74, -.15, 2.85, .15, -.3, '#fffaf0')): p.a(box(w, h, d, (0, h / 2, 0), b=.01).at((x, y, z), (0, a, 0)), c, 'card')
    far or [gem(p, .26, (-.15, 3.55, .15), '#ffe28a'), card(p, starry(.3), '#f2553c', (.45, 1.25, 1.17), (0, 0, 0), .05, .06)]; return p
J.update({'pp.' + k: q for k, q in dict(tree=(ptree, 4), pine=(ppine, 2), bush=(pbush, 2), house=(phouse, 3), crate=(pcrate, 1), sail=(psail, 3), wave=(pwave, 1), buoy=(pbuoy, 1), lamp=(plamp, 1), float=(pfloat, 2), cloud=(pcloud, 3), star=(pstar, 1), bolt=(pbolt, 1), light=(plight, 1), quay=(pquay, 1), bird=(pbird, 1), wing=(pwing, 2), gull=(pgull, 2), swan=(pswan, 1), fox=(pfox, 2), frog=(pfrog, 1), gate=(pgate, 3), sign=(psign, 4), arch=(parch, 3), doll=(pdoll, 2), seat=(pseat, 1), wall=(pwall, 2), leg=(pleg, 1), leaf=(pleaf, 1), tug=(ptug, 1), load=(pload, 1), cap=(pcap, 4), jumbo=(pjumbo, 6), trolley=(ptrolley, 2), parcel=(pparcel, 1), hoop=(phoop, 1), hull=(phull, 2), hullt=(phullt, 2), plane=(pplane, 2), planet=(pplanet, 2), pencil=(ppencil, 1), rubber=(prubber, 1), pin=(ppin, 1), note=(pnote, 1), clip=(pclip, 1), ruler=(pruler, 1), carton=(pcarton, 1), wad=(pwad, 1), cup=(pcup, 1), scrap=(pscrap, 1), hill=(phill, 4)).items()})
