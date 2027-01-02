"""python3 art/scenery.py [names...]  ->  native/assets/scenery.bin : trees, rocks, buildings, mountains, barriers and crowds for the native game.

Every model has a near and a far version (name + '~'). The last finish channel says which surface it is made of, so the
renderer can lay the matching bumps, grain or needles over it."""
import sys, os, gzip, pickle, time
sys.path.insert(0, os.path.dirname(__file__)); from kit import *
from mathutils import noise as NZ
sin, cos, pi = math.sin, math.cos, math.pi; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../native/assets/scenery.bin'; TMP = '/tmp/mk-scenery'; os.makedirs(TMP, exist_ok=True)
# surface: number the shader knows it by, finish
SURF = dict(rock=(1, 'cloth'), bark=(2, 'cloth'), wood=(3, 'wood'), snow=(4, 'cloth'), leaf=(5, 'hair'), block=(6, 'cloth'), metal=(7, 'steel'), cloth=(8, 'cloth'), plaster=(9, 'cloth'), sand=(10, 'cloth'), soil=(11, 'cloth'),
            tile=(13, 'skin'), smooth=(0, 'plastic'), paint=(0, 'paint'), chrome=(0, 'chrome'), brass=(0, 'brass'), wet=(0, 'wet'), glow=(0, 'glow'), glass=(0, 'glass'), skin=(14, 'skin'), ice=(15, 'wet'))
def vn(x, y, z, s=1.): return NZ.noise(Vector((x * s, y * s, z * s)))
def fbm(x, y, z, s=1., o=4): return NZ.fractal(Vector((x * s, y * s, z * s)), 1., 2.1, o)
def ridge(x, y, z, s=1., o=5): return NZ.ridged_multi_fractal(Vector((x * s, y * s, z * s)), 1., 2.1, o, 1., 2.)
class P2(Part):
    def __init__(s): super().__init__(); s.lv = []
    def a(s, g, col, surf='smooth', c2=None, ax=1): i, f = SURF[surf]; return s.add(g, col, f, i / 255, c2, ax)
    def leaf(s, b, d, n, L, W, col, ao=1., fold=.12, droop=0., simple=False):
        """One leaf: from b along d, facing n; lit as if it belonged to the round shape it sits on."""
        s.lv.append((np.array(b, float), np.array(d, float), np.array(n, float), L, W, col, ao, fold, droop, simple)); return s
def unit(v): v = np.array(v, float); return v / (np.linalg.norm(v) + 1e-9)
def leaves(lv, face):
    P, N, C, A, I = [], [], [], [], []
    for b, d, n, L, W, col, ao, fold, droop, simple in lv:
        d = unit(d); f = unit(n - d * (n @ d)); s = np.cross(d, f); k = len(P); m = b + d * L * .45 - np.array([0, droop * .25 * L, 0]); t = b + d * L - np.array([0, droop * L, 0]); nn = unit(n)
        if simple: P += [b, m + s * W / 2, t, m - s * W / 2]; N += [nn] * 4; C += [col * .82, col, col * 1.12, col]; A += [ao * .8, ao, ao, ao]; I += [(k, k + 2, k + 1), (k, k + 3, k + 2)]
        else: P += [b, m + s * W / 2, m - f * W * fold, m - s * W / 2, t]; N += [nn, unit(nn + s * .5), nn, unit(nn - s * .5), nn]; C += [col * .8, col, col * .86, col, col * 1.16]; A += [ao * .75, ao, ao * .85, ao, ao]; I += [(k, k + 2, k + 1), (k, k + 3, k + 2), (k + 1, k + 2, k + 4), (k + 2, k + 3, k + 4)]
    P, N, C, A = map(np.array, (P, N, C, A)); i, f = SURF['leaf']; r, m, g = FIN[f]; return dict(p=P, n=N, c=np.clip(C, 0, 1), f=np.tile([r, m, g, i / 255], (len(P), 1)), a=np.clip(A, .08, 1), i=np.array(I).ravel())
def finish(p, reach=1.2, ground=None, flat=False):
    if FAR and p.l: big = max(np.ptp(q[0].v, axis=0).max() for q in p.l); p.l = [q for q in p.l if np.ptp(q[0].v, axis=0).max() > big * .055]
    o = [bake(p, bvh(p.solid()), reach, ground=ground)] if p.l else []
    if p.lv: o.append(leaves(p.lv, None))
    b = 0; q = dict(p=[], n=[], c=[], f=[], a=[], i=[])
    for k in o:
        for x in 'pncfa': q[x].append(k[x])
        q['i'].append(k['i'] + b); b += len(k['p'])
    return dict(p=np.vstack(q['p']), n=np.vstack(q['n']), c=np.vstack(q['c']), f=np.vstack(q['f']), a=np.concatenate(q['a']), i=np.concatenate(q['i']))
RS = np.random.RandomState
FAR = False; box0, tube0, ball0 = box, tube, ball
def box(w, h, d, pos=(0, 0, 0), r=(0, 0, 0), b=.04, seg=1, taper=None): return box0(w, h, d, pos, r, 0 if FAR else b, seg, taper)
def vary(c, r, k=.14): c = lin(c) if isinstance(c, str) else c; return np.clip(c * (1 + (r.rand() - .5) * 2 * k) * (1 + (r.rand(3) - .5) * k * .5), 0, 1)
def rock(r=1., sc=(1, .7, 1), seed=1, tris=420, rough=.34):
    g = ball(1, seg=30); s = seed * 7.3
    def w(x, y, z): k = 1 + rough * (ridge(x + s, y, z - s, .7, 4) - 1.) * .6 + rough * .5 * vn(x + s, y, z, 1.7); q = np.round(np.array([x, y, z]) * 2.2) / 2.2; v = np.array([x, y, z]) * .72 + q * .28; return tuple(v * k * np.array(sc) * r)
    return lighten(modded(g.warp(w), ('TRIANGULATE', {})), tris).at() if tris else g.warp(w)
def rocky(p, g, col='#8b9099', c2='#a9afb8', surf='rock'): g.sharp = 32; return p.a(g, col, surf, c2)
def moss(p, r, n, top, rad, col='#5d9a3a', sz=.16):
    for i in range(n): a = r.rand() * 6.28; q = math.sqrt(r.rand()) * rad; p.leaf((sin(a) * q, top(sin(a) * q, cos(a) * q), cos(a) * q), (sin(a), .9, cos(a)), (0, 1, .2), sz * (.6 + r.rand()), sz * .5, vary(col, r, .25), .9, simple=True)
    return p
# ------------------------------------------------------------ canopy trees
def canopy(p, blobs, cols, r, n, size, far, core='#1d4a22', wide=.62, up=.35, droop=.1):
    p.add(fuse([ball((q[3] * .86, q[3] * q[4] * .86, q[3] * .86), q[:3], seg=14) for q in blobs], 120 if far else 420, .3, 4), core, 'hair', SURF['leaf'][0] / 255); tot = sum(q[3] ** 2 for q in blobs); lo = min(q[1] - q[3] * q[4] for q in blobs); hi = max(q[1] + q[3] * q[4] for q in blobs)
    for q in blobs:
        for i in range(int(n * q[3] ** 2 / tot)):
            u = 1 - 2 * (i + .5) / max(1, int(n * q[3] ** 2 / tot)); a = i * 2.39996 + r.rand() * .5; s = math.sqrt(1 - u * u); d = np.array([sin(a) * s, u, cos(a) * s]); b = np.array(q[:3]) + d * np.array([1, q[4], 1]) * q[3] * (.86 + r.rand() * .16)
            if any(np.linalg.norm((b - np.array(o[:3])) / np.array([1, o[4], 1])) < o[3] * .84 for o in blobs if o is not q): continue
            h = (b[1] - lo) / (hi - lo); t = np.cross(d, [r.rand() - .5, 1, r.rand() - .5]); dd = unit(t * (1 if i % 2 else -1) * .8 + d * (.55 + r.rand() * .5) + np.array([0, up - r.rand() * .7, 0])); k = size * (.7 + r.rand() * .6) * (1.9 if far else 1); p.leaf(b, dd, unit(d + np.array([0, .25, 0]) + (r.rand(3) - .5) * .35), k, k * wide, vary(cols[int(r.rand() * len(cols))], r) * (.72 + .5 * h), .5 + .5 * h, droop=droop, simple=far)
    return p
def trunk(p, pts, rad, col, c2, seg=11, n=9, knob=.1, seed=0):
    g = tube(pts, rad, seg, n, tip=False); g = G([(x * (1 + knob * vn(x + seed, y * .7, z, 2.6)), y, z * (1 + knob * vn(x, y * .7, z + seed, 2.6))) for x, y, z in g.v], g.f, 80); return p.a(g, col, 'bark', c2)
def jungle(v, far):
    r = RS(11 + v); p = P2(); s = 9 if far else 13; bend = (.5, -.4, .2)[v]; trunk(p, [(0, -.6, 0), (bend * .3, 2.4, .1), (bend, 5, 0), (bend * .6, 7.4, 0)], [.8, .5, .42, .3], '#4a3524', '#7d6145', s, 5 if far else 12, seed=v)
    for i in range(5):
        a = i * 1.2566 + v; p.a(tube([(sin(a) * .25, 1.9, cos(a) * .25), (sin(a) * .75, .8, cos(a) * .75), (sin(a) * 1.5, .0, cos(a) * 1.5), (sin(a) * 1.9, -.5, cos(a) * 1.9)], [.12, .26, .2, .08], 5 if far else 7, 3 if far else 6, .8), '#46321f', 'bark', '#75593d')
    B = [[(0, 8.1, 0, 2.6, .62), (2.2, 7.2, .8, 1.8, .6), (-2.0, 7.4, -1, 1.9, .6), (.4, 7, -2.2, 1.6, .62), (-.6, 6.9, 2.1, 1.7, .6), (.9, 9.3, .2, 1.5, .6)], [(0, 8.6, 0, 2.2, .5), (2.4, 7.9, -.4, 1.9, .42), (-2.3, 8.2, .6, 2.0, .42), (.2, 7.8, 2.3, 1.8, .42), (-.2, 7.6, -2.3, 1.8, .42)], [(0, 7.6, 0, 2.2, .8), (1.3, 8.8, .6, 1.6, .8), (-1.4, 8.4, -.5, 1.7, .8), (.2, 9.9, -.2, 1.3, .8), (0, 6.6, 1.5, 1.5, .7)]][v]
    for x, y, z, q, _ in B[1:]: p.a(tube([(bend * .8, 5.4, 0), (x * .5, y - 1.0, z * .5), (x, y - .1, z)], [.24, .16, .07], 6, 3 if far else 5), '#4a3524', 'bark', '#6b5038')
    canopy(p, B, ['#2f8a34', '#3f9c3a', '#5cb03c', '#2a7a35', '#77bf3f'], r, 330 if far else 1500, .62, far)
    if not far:
        for i in range(7): # lianas with little leaves
            x, y, z, q, k = B[1 + i % (len(B) - 1)]; a = i * 2.1; x += sin(a) * q * .7; z += cos(a) * q * .7; L = 1.8 + r.rand() * 2; p.a(tube([(x, y - .4, z), (x + .1, y - L * .5, z + .08), (x, y - L, z)], [.035, .03, .015], 4, 4), '#5c8a35', 'leaf'); [p.leaf((x + .03, y - .5 - q2 * .28, z), (sin(q2 * 2.4), -.3, cos(q2 * 2.4)), (0, .6, .5), .26, .16, vary('#76b843', r), .9, simple=True) for q2 in range(int(L / .28))]
        for i in range(26): a = i * 2.4; y = .6 + r.rand() * 4; p.leaf((sin(a) * .5 + bend * y / 8, y, cos(a) * .5), (sin(a), .3 + r.rand(), cos(a)), (sin(a), .5, cos(a)), .3, .2, vary('#4f9438', r), .85, simple=True)
    return p
def cherry(v, far):
    r = RS(31 + v); p = P2(); s = 7 if far else 11; k = 1 if v == 0 else -1; trunk(p, [(0, -.5, 0), (.12 * k, 1, .1), (-.15 * k, 2.1, 0), (.25 * k, 3.4, .05)], [.5, .34, .27, .19], '#3a242c', '#6a4a50', s, 4 if far else 10, .16, v)
    B = [(-.7 * k, 4.4, 0, 1.55, .62), (1.7 * k, 4.4, .3, 1.35, .6), (.5 * k, 5.3, -.4, 1.4, .62), (.2 * k, 3.9, 1.3, 1.05, .6), (.1, 4.3, -1.5, 1.1, .6)]
    for x, y, z, q, _ in B: p.a(tube([(-.05 * k, 2.3, 0), (x * .45, y - 1.1, z * .5), (x, y - .1, z)], [.2, .13, .05], 5 if far else 7, 3 if far else 6), '#3a242c', 'bark', '#6a4a50')
    for i in range(4): a = i * 1.57 + .4; p.a(tube([(sin(a) * .2, .5, cos(a) * .2), (sin(a) * .6, .1, cos(a) * .6), (sin(a) * 1.0, -.3, cos(a) * 1.0)], [.14, .13, .05], 6, 3 if far else 5), '#3a242c', 'bark')
    canopy(p, B, ['#f7a8c8', '#ffc4da', '#ee88b2', '#ffdcea', '#f59cc0'], r, 260 if far else 1500, .36, far, '#a84e78', .85, .3, .05); return p
def pine(v, far):
    r = RS(51 + v); p = P2(); H0 = (8.2, 9.4, 6.6)[v]; W = (2.5, 2.2, 2.4)[v]; trunk(p, [(0, -.5, 0), (.03, H0 * .4, 0), (0, H0 * .97, 0)], [.42, .26, .03], '#4d3527', '#7b5a43', 6 if far else 10, 3 if far else 8, .1, v); T = 9 if far else 12
    p.add(lathe([(0, 1.5), (W * .62, 1.45), (W * .34, H0 * .5), (W * .1, H0 * .86), (0, H0 * .98)], seg=8 if far else 12), '#123a2c', 'hair', 5 / 255)
    for t in range(T):
        u = t / (T - 1); y = 1.35 + (H0 - 2.0) * u ** .92; R = W * (1 - u) ** .82 + .28; n = max(5, int((11 if far else 15) * (1 - u * .6)))
        for i in range(n):
            a = (i + (t % 2) * .5 + r.rand() * .5) / n * 2 * pi; L = R * (.82 + r.rand() * .3); d = np.array([sin(a), 0, cos(a)]); s = np.array([cos(a), 0, -sin(a)]); up = np.array([0, 1., 0]); col = vary(['#1d6b4c', '#24805a', '#185a42'][i % 3], r); dr = .34 - .2 * u; base = np.array([0, y + .28, 0]); q = lambda f: base + d * L * f + up * (.10 * f - dr * L * f * f * .62); nn = unit(d * .55 + up)
            if far: p.leaf(q(.1), q(1) - q(.1), nn, L * .95, L * .62, col, .5 + .4 * u, simple=True); p.leaf(q(.25) + up * .1, q(1) - q(.25), unit(up + d * .3), L * .66, L * .4, lin('#eaf3fb'), 1, simple=True); continue
            p.leaf(q(.05), q(1) - q(.05), nn, L * .98, L * .30, col * .8, .55 + .4 * u)
            for j in range(6): # side twigs, longest near the trunk
                f = .22 + j * .13; l = L * (.52 - .055 * j); [p.leaf(q(f), d * .85 + s * e * .8 - up * .22, unit(nn + s * e * .25), l, l * .34, col * (.85 + .3 * r.rand()), .5 + .25 * f + .25 * u, droop=.16) for e in (1, -1)]
            if r.rand() < .86: # snow lying along the bough
                f0 = .2 + r.rand() * .12; m = .055 + .02 * r.rand(); g = tube([tuple(q(f0) + up * .05), tuple(q(.55) + up * .1), tuple(q(.92) + up * .05)], [.05, L * .125, .03], 6, 4, .42); p.a(g, '#dfeaf6', 'snow', '#ffffff')
    p.a(fuse([ball((.16, .3, .16), (0, H0 * .985, 0)), ball(.12, (.06, H0 * .93, .05))], 60 if far else 120, .05, 3), '#e6f0fa', 'snow', '#ffffff'); return p
def palm(v, far):
    r = RS(71 + v); p = P2(); k = (1.5, -.9, 2.1)[v]; H0 = (8.5, 7.4, 9)[v]; c = spline([(0, -.5, 0), (k * .15, H0 * .33, 0), (k * .5, H0 * .7, 0), (k, H0, 0)], 6 if far else 26); q = tube([tuple(x) for x in c[::3 if not far else 2]] + [tuple(c[-1])], [.42, .3, .24, .2, .19], 7 if far else 12, 6 if far else 44, tip=False); sg = 7 if far else 12
    if not far: q = G([tuple((np.array(P) - c[min(26, int((i // sg) / 44 * 26))]) * np.array([1, 0, 1]) * (.09 if (i // sg) % 3 == 0 else 0) + np.array(P)) for i, P in enumerate(q.v)], q.f, 50)
    p.a(q, '#7a5a3c', 'bark', '#b8946a'); top = np.array(c[-1]); n = 9 if far else 15
    for i in range(n):
        a = i * 2.39996 + v; e = .85 - 1.15 * (i / n); L = 3.3 + r.rand() * .7; d = np.array([sin(a), 0, cos(a)]); s = np.array([cos(a), 0, -sin(a)]); up = np.array([0, 1., 0]); f = lambda t: top + up * .15 + d * L * (t - .12 * t * t) + up * L * (e * .55 * t - .62 * t * t); col = lin(['#3f9a3c', '#57b045', '#2f8537'][i % 3]) * (1.05 if e > 0 else .82)
        p.a(tube([tuple(f(0)), tuple(f(.35)), tuple(f(.7)), tuple(f(1))], [.055, .04, .025, .008], 4, 3 if far else 6), '#a8b85a', 'leaf'); m = 6 if far else 17
        for j in range(m):
            t = .1 + .88 * (j + .5) / m; l = L * .3 * math.sin(pi * (.12 + .82 * t)) ** .7; T = unit(f(t + .02) - f(t)); [p.leaf(f(t), T * .62 + s * z * .9 - up * (.25 + .35 * t), unit(up + s * z * .35 + T * .1), l, l * (.34 if far else .15), vary(col, r, .1), .85, droop=.22, simple=far) for z in (1, -1)]
    p.a([ball((.17, .2, .17), tuple(top + np.array([sin(a) * .24, -.12, cos(a) * .24])), seg=8 if far else 12) for a in (0, 1.6, 3.1, 4.6)], '#5b3a20', 'bark', '#8a6338').a(ball((.26, .34, .26), tuple(top), seg=9), '#8aa04a', 'leaf'); return p
def bamboo(v, far):
    r = RS(91 + v); p = P2()
    for i in range(6 if far else 11):
        a = i * 2.4; q = .25 + .22 * math.sqrt(i); x, z = sin(a) * q, cos(a) * q; h = 5.6 + r.rand() * 2.6; lx, lz = sin(a) * (.5 + r.rand() * .7), cos(a) * (.5 + r.rand() * .7); w = .085 + r.rand() * .035; f = lambda t: np.array([x + lx * t * t, h * t, z + lz * t * t]); c = ['#6fa856', '#8abb5e', '#5b9450'][i % 3]
        p.a(tube([tuple(f(t)) for t in (-.05, .25, .5, .75, 1)], [w, w, w * .85, w * .6, .02], 5 if far else 8, 5 if far else 9), c, 'smooth', '#a8cc78')
        if not far: p.a([torus(w * (1.05 - .3 * t), .016, tuple(f(t)), (H, 0, 0), seg=9, m=4) for t in np.arange(.08, .85, .11)], '#cfe0a0', 'smooth')
        for j in range(8 if far else 26): t = .36 + .64 * r.rand(); b = r.rand() * 6.28; o = np.array([sin(b), 0, cos(b)]); base = f(t) + o * (.1 + .35 * r.rand()) * (1.3 - t); L = .62 * (1.6 if far else 1) * (.7 + .5 * r.rand()); p.leaf(base, o * .9 + np.array([0, -.35, 0]), unit(o * .5 + np.array([0, 1, 0])), L, L * .22, vary(['#4f9a4e', '#6db455', '#3f8648'][j % 3], r), .6 + .4 * t, droop=.3, simple=far)
    return p
def bush(v, far): # broad glossy leaves and a flower
    r = RS(111 + v); p = P2(); n = 12 if far else 30
    for i in range(n):
        a = i * 2.39996; u = i / n; e = 1.25 - 1.0 * u; L = (1.5 + r.rand() * .5) * (1 if v == 0 else .8); d = np.array([sin(a) * cos(e), sin(e), cos(a) * cos(e)]); W = L * (.42 if v == 0 else .26); c = vary(['#2f8f3f', '#48b04a', '#3a9d52'][i % 3], r); up = np.array([0, 1., 0]); b = np.array([sin(a) * .15, .05, cos(a) * .15]); s = np.array([cos(a), 0, -sin(a)])
        if far: p.leaf(b, d, unit(up + d * .3), L * 1.1, W, c, .8, droop=.3, simple=True); continue
        pts = [b + d * L * t - up * .55 * L * t ** 2.6 for t in np.linspace(0, 1, 6)]; w = [.05, .7, 1, .82, .45, 0]; V = []; fcs = []
        for q, (P0, k) in enumerate(zip(pts, w)): V += [P0 + s * W * k / 2 + up * .07 * k, P0, P0 - s * W * k / 2 + up * .07 * k]
        for q in range(5): o = q * 3; fcs += [(o, o + 1, o + 4, o + 3), (o + 1, o + 2, o + 5, o + 4)]
        g = G(V, fcs, 180); g2 = G(V, [t[::-1] for t in fcs], 180); p.add(g2 if d @ np.array([0, 1, 0]) > -2 else g, '#ffffff', 'hair', 5 / 255); p.l[-1] = (g2, c * .8, FIN['hair'], 5 / 255, np.clip(c * 1.35, 0, 1), 1)
    if v == 0: # big flower
        for i in range(6): a = i * 1.047; p.leaf((0, 1.25, 0), (sin(a), .55, cos(a)), (sin(a) * -.2, 1, cos(a) * -.2), .5, .3, vary('#f2609f', r, .06), 1, droop=.25)
        p.a(ball((.1, .16, .1), (0, 1.36, 0), seg=9), '#ffd21f', 'smooth')
    return p
def fern(v, far):
    r = RS(131 + v); p = P2()
    for i in range(7 if far else 11):
        a = i * 2.39996; L = 1.0 + r.rand() * .35; d = np.array([sin(a), 0, cos(a)]); s = np.array([cos(a), 0, -sin(a)]); up = np.array([0, 1., 0]); f = lambda t: d * L * t + up * L * (.95 * t - .85 * t * t); c = vary(['#3f9a3c', '#5cb544', '#2f8537'][i % 3], r)
        for j in range(5 if far else 11): t = .1 + .88 * j / (5 if far else 11); l = .34 * (1 - t) ** .7 + .05; [p.leaf(f(t), d * .5 + s * z * .9, unit(up + d * .3), l, l * (.6 if far else .34), c, .6 + .4 * t, droop=.2, simple=True) for z in (1, -1)]
    return p
# ------------------------------------------------------------ rocks and small things
def rocks(col, c2, mossy=None, snow=False):
    def fn(v, far):
        r = RS(151 + v); p = P2(); L = [[(0, .35, 0, 1.0, (1, .75, .85))], [(0, .3, 0, .8, (1.1, .8, .9)), (.95, .12, .4, .5, (1, .7, .9)), (-.7, .1, .6, .42, (1, .8, 1))], [(0, .8, 0, 1.25, (.8, 1.3, .75)), (.9, .3, .5, .75, (1, .8, .9))]][v]
        for i, (x, y, z, q, sc) in enumerate(L):
            g = rock(q, sc, v * 3 + i + 1, 90 if far else 420).at((x, y, z), (0, i * 1.7 + v, .1)); rocky(p, g, col, c2)
            if snow: # a drift on top, following the stone
                h = rock(q * 1.02, sc, v * 3 + i + 1, 0).at((x, y, z), (0, i * 1.7 + v, .1)); top = h.v[:, 1] > y + q * sc[1] * .38; f = [t for t in h.f if all(top[k] for k in t)]; p.a(modded(G(h.v, f, 180), ('SOLIDIFY', dict(thickness=.09, offset=1)), ('SMOOTH', dict(factor=.5, iterations=2)), *([('DECIMATE', dict(ratio=.2))] if far else [('DECIMATE', dict(ratio=.6))])), '#e2ecf7', 'snow', '#ffffff')
            if mossy and not far:
                for k in range(46): a = r.rand() * 6.28; e = .35 + r.rand() * 1.1; d = np.array([sin(a) * cos(e), sin(e), cos(a) * cos(e)]); b = np.array([x, y, z]) + d * np.array(sc) * q * .93; p.leaf(b, unit(np.cross(d, [r.rand() - .5, .2, r.rand() - .5]) + d * .7), d, .15 + r.rand() * .1, .1, vary(mossy, r, .25), .9, simple=True)
        return p
    return fn
def snowman(v, far):
    p = P2(); s = 10 if far else 20; [p.a(fuse([ball(q, (0, y, 0), seg=24), ball(q * .4, (q * .55, y + .1, q * .3)), ball(q * .35, (-q * .6, y - .1, -q * .4))], 90 if far else 420, .11, 4), '#dbe8f5', 'snow', '#ffffff') for q, y in ((1.1, .9), (.8, 2.3), (.56, 3.35))]
    p.a(cyl(.006, .11, .7, (0, 3.36, .82), (H, 0, 0), 10), '#f07a1f', 'wood').a(lathe([(0, 0), (.72, 0), (.74, .04), (.7, .08), (.47, .1), (.44, .62), (.4, .68), (0, .69)], (0, 3.74, 0), (0, 0, .1), s), '#22252e', 'cloth').a(cyl(.475, .475, .12, (0, 3.92, 0), (0, 0, .1), s), '#e8432e', 'cloth').a(torus(.52, .13, (0, 2.88, 0), (H, 0, 0), seg=s, m=7), '#e8432e', 'cloth').a(tube([(.3, 2.86, .5), (.42, 2.5, .78), (.4, 2.1, .86)], [.12, .14, .15], 6, 4, .45), '#c9331f', 'cloth')
    if not far:
        p.a([ball((.075, .09, .05), (x, 3.5, .5), seg=10) for x in (-.2, .2)], '#15181f', 'wet').a([ball(.045, (sin(a) * .34, 3.14 + abs(a) * .1, .5 - abs(a) * .06), seg=7) for a in (-.8, -.4, 0, .4, .8)], '#15181f', 'smooth').a([ball((.08, .08, .05), (0, y, z), seg=9) for y, z in ((2.65, .72), (2.3, .81), (1.95, .72))], '#15181f', 'smooth')
        for s in (1, -1): p.a([tube([(s * .7, 2.5, .1), (s * 1.3, 2.75, .2), (s * 1.75, 3.15, .15)], [.05, .04, .02], 6, 5), tube([(s * 1.45, 2.88, .19), (s * 1.75, 2.85, .35)], [.025, .01], 5, 2), tube([(s * 1.5, 2.92, .18), (s * 1.6, 3.25, .3)], [.025, .01], 5, 2)], '#5a3d26', 'bark')
    return p
def ice(v, far):
    r = RS(171 + v); p = P2()
    for i in range(5 if far else 9): a = i * 2.4; q = .12 + .16 * i ** .6; h = (1.9 - .16 * i) * (.8 + r.rand() * .4); p.a(cyl(.02, .19 - i * .008, h, (sin(a) * q, h / 2 - .1, cos(a) * q), (cos(a) * .12 * i ** .6, a, -sin(a) * .12 * i ** .6), 6), '#6fbfe6', 'ice', '#e4f7ff')
    return p.a(fuse([ball((.75, .22, .7)), ball((.4, .2, .4), (.5, 0, .3))], 50 if far else 160, .08, 4), '#e2ecf7', 'snow', '#ffffff')
def logs(col, c2, top, tsurf):
    def fn(v, far):
        p = P2(); s = 8 if far else 14; p.a(tube([(0, .28, -1.5), (.05, .3, 0), (0, .27, 1.5)], [.31, .28, .3], s, 3 if far else 9, tip=False), col, 'bark', c2).a([cyl(.25, .25, .02, (0, .28 - (z > 0) * .01, z), (H, 0, 0), s) for z in (-1.505, 1.505)], '#d9b27a', 'wood').a(tube([(.1, .35, .4), (.5, .6, .6), (.62, .9, .55)], [.11, .08, .05], 6, 3), col, 'bark')
        if tsurf == 'snow': p.a(tube([(0, .52, -1.4), (.05, .56, 0), (0, .52, 1.4)], [.12, .2, .12], 7, 6, .5), '#e2ecf7', 'snow', '#ffffff')
        elif not far: r = RS(5); [p.leaf(((r.rand() - .5) * .4, .5, (r.rand() - .5) * 2.8), (r.rand() - .5, .8, r.rand() - .5), (0, 1, 0), .2, .1, vary(top, r, .2), .9, simple=True) for _ in range(70)]
        return p
    return fn
def shroom(v, far):
    p = P2()
    for x, z, h, w in ((0, 0, .8, .42), (.42, .2, .5, .28), (-.3, .32, .36, .2)):
        s = 9 if far else 20; p.a(tube([(x, -.1, z), (x + .03, h * .5, z), (x, h, z)], [w * .32, w * .22, w * .24], 7, 4), '#f3e6cf', 'smooth').a(lathe([(0, .0), (w * .95, -.06 * w), (w, 0), (w * .86, w * .38), (w * .45, w * .64), (0, w * .7)], (x, h - .03, z), (.08, 0, .06), s), '#d8362c', 'wet', '#f0563c')
        if not far: p.a([ball((w * .12, w * .05, w * .12), (x + sin(a) * w * q, h + w * (.7 - q * q * .62), z + cos(a) * w * q), seg=7) for a, q in ((0, .2), (1.4, .6), (2.8, .62), (4.1, .55), (5.3, .66))], '#fff6e4', 'smooth')
    return p
def castle(v, far):
    p = P2(); s = 9 if far else 18; p.a(fuse([ball((1.2, .3, 1.1))], 80 if far else 260, .1, 3), '#d9b574', 'sand', '#f0d49a')
    for x, z, h in ((-.6, -.5, .8), (.6, -.5, .8), (-.6, .5, .65), (.6, .5, .65), (0, 0, 1.15)): p.a([cyl(.21, .25, h, (x, h / 2, z), seg=s), cyl(.27, .22, .12, (x, h, z), seg=s)], '#d4ae6c', 'sand', '#f0d49a').a(cyl(.01, .25, .34, (x, h + .22, z), seg=s), '#c79a56', 'sand', '#ecca8a')
    p.a([box(1.0, .4, .16, (0, .25, z), b=.02) for z in (-.5, .5)] + [box(.16, .4, .8, (x, .25, 0), b=.02) for x in (-.6, .6)], '#d9b574', 'sand')
    return p.a(cyl(.015, .015, .5, (0, 1.72, 0), seg=5), '#ffffff', 'smooth').a(plate([(0, -.1), (.34, .02), (0, .14)], .02, (.01, 1.86, 0), b=.004), '#e8432e', 'cloth')
def shells(v, far):
    p = P2(); r = RS(9); p.a(star(.42, .12, (0, .06, 0), (-H, 0, .3), .42), '#f2785a', 'sand', '#ffa67a')
    for x, z, a in ((.7, .3, .4), (-.6, .5, 2)): p.a([tube([(x, .03, z), (x + sin(a + q) * .15, .12, z + cos(a + q) * .15), (x + sin(a + q) * .28, .05, z + cos(a + q) * .28)], [.02, .045, .02], 5, 3) for q in np.linspace(-.9, .9, 5 if far else 9)], '#f7d9c4', 'smooth', '#fff3ea')
    return p.a(rock(.22, (1, .7, 1), 5, 60).at((.2, .05, -.6)), '#8d8577', 'rock', '#b4aa98')
def dune(v, far): # tall beach grass
    r = RS(191); p = P2(); [p.leaf((sin(i * 2.4) * .3 * r.rand(), 0, cos(i * 2.4) * .3 * r.rand()), (sin(i * 2.4) * (.3 + .5 * r.rand()), 1, cos(i * 2.4) * (.3 + .5 * r.rand())), unit([sin(i * 2.4), .8, cos(i * 2.4)]), .8 + r.rand() * .6, .06 * (2 if far else 1), vary(['#a9b65a', '#8fa648', '#c9c27a'][i % 3], r), .8, droop=.35, simple=far) for i in range(20 if far else 60)]; return p
def flowers(cols):
    def fn(v, far):
        r = RS(211 + v); p = P2()
        for i in range(8 if far else 16):
            a = i * 2.4; q = .14 * math.sqrt(i) * 1.5; x, z = sin(a) * q, cos(a) * q; h = .3 + r.rand() * .28; c = lin(cols[i % len(cols)]); p.a(tube([(x, 0, z), (x + .03, h, z)], [.014, .01], 3, 1), '#4f9a3c', 'leaf'); [p.leaf((x + .03, h, z), (sin(b), .3, cos(b)), (0, 1, 0), .13, .1, vary(c, r, .06), 1, simple=True) for b in np.arange(0, 6.2, 1.2566)]; [p.leaf((x, .02, z), (sin(b), .8, cos(b)), (0, 1, 0), .24, .07, vary('#4f9a3c', r), .7, simple=True) for b in (a, a + 2, a + 4)]
        return p
    return fn
def stonelamp(v, far):
    p = P2(); s = 6; q = lambda *z: lathe(*z, seg=s) if 0 else lathe(z[0], seg=s, sharp=30); p.a(q([(0, 0), (.62, 0), (.62, .16), (.46, .26), (.22, .34), (.19, 1.2), (.26, 1.3), (.5, 1.42), (.5, 1.54), (0, 1.54)]), '#7f8590', 'rock', '#a5abb5').a(q([(0, 2.06), (.42, 2.06), (.86, 2.12), (.9, 2.2), (.5, 2.42), (.2, 2.62), (.12, 2.64), (.17, 2.76), (.1, 2.92), (0, 3.0)]), '#7f8590', 'rock', '#b2b8c2').a([cyl(.06, .06, .54, (sin(a) * .36, 1.8, cos(a) * .36), seg=5) for a in np.arange(0, 6.2, 1.0472)], '#7f8590', 'rock').a(cyl(.27, .27, .5, (0, 1.8, 0), seg=6), '#ffb45a', 'glow'); return p
def column(v, far):
    r = RS(4); p = P2(); s = 9 if far else 18; h = (2.6, 1.3)[v]; g = lathe([(0, 0), (.55, 0), (.55, .2), (.46, .26), (.42, .34), (.4, h - .1), (0, h)], seg=s); p.a(box(1.3, .3, 1.3, (0, .05, 0), b=.05), '#8f8a72', 'block', '#b3ad92').a(g.warp(lambda x, y, z: (x, y + (y > h - .2) * (.25 * vn(x, 1, z, 3) + x * .5), z)), '#8f8a72', 'block', '#beb89c').a(cyl(.4, .4, 1.1, (1.1, .3, .5), (H, .7, 0), s), '#97917a', 'block', '#beb89c')
    if not far: [p.leaf((sin(a) * .43, y, cos(a) * .43), (cos(a) * .6, -.8 + r.rand(), -sin(a) * .6), (sin(a), .3, cos(a)), .22, .15, vary('#4f9438', r, .2), .9, simple=True) for a, y in ((r.rand() * 2.5, r.rand() * h) for _ in range(60))]
    return p
def bits(v, far): # nuts, bolts and wire left on the circuit board
    p = P2(); s = 6
    if v == 0: g = lathe([(.28, 0), (.62, 0), (.68, .08), (.68, .38), (.62, .46), (.28, .46)] , seg=6, sharp=30); p.a(G(g.v, g.f + [tuple()] if 0 else g.f, 30), '#aab4c2', 'metal').a(lathe([(.28, .46), (.28, 0), (.3, 0), (.3, .46)], seg=14), '#6f7a89', 'metal').a(cyl(.27, .27, .9, (1.25, .27, .3), (H, .6, 0), 14), '#c9a14a', 'brass').a([torus(.27, .025, (1.25 + sin(.6) * q, .27, .3 + cos(.6) * q), (0, .6, 0), seg=14, m=4) for q in np.arange(-.35, .4, .1)], '#a8842e', 'brass')
    elif v == 1: p.a([cyl(.36, .36, 1.1, (0, .75, 0), seg=10 if far else 20, b=.08)], '#2f5fd0', 'paint').a(cyl(.365, .365, .3, (0, .8, 0), seg=20), '#dfe6f0', 'paint').a(cyl(.3, .3, .02, (0, 1.31, 0), seg=18), '#c9d2de', 'metal').a([cyl(.03, .03, .4, (x, .1, 0), seg=6) for x in (-.15, .15)], '#c9d2de', 'chrome')
    else: p.a(fuse([ball((.26, .26, .7), (0, .5, 0)), ball((.33, .33, .22), (0, .5, .5)), ball((.33, .33, .22), (0, .5, -.5))], 90 if far else 320, .05, 4), '#d8b98a', 'paint').a([torus(q, .035, (0, .5, z), seg=18, m=6, sc=(1, 1, 1.6)) for z, q in ((-.5, .32), (-.12, .255), (.12, .255), (.5, .32))], '#c9382c', 'paint').a([tube([(0, .5, e * .6), (0, .52, e * 1.1), (0, -.05, e * 1.2)], .04, 6, 5) for e in (1, -1)], '#c9d2de', 'chrome')
    return p
# ------------------------------------------------------------ buildings
def cabin(v, far):
    p = P2(); r = RS(3); n = 9; s = 7 if far else 12
    for i in range(n):
        y = .26 + i * .44; c = ['#8a5432', '#9a6038', '#7d4a2b'][i % 3]
        for z in (-2.85, 2.85): p.a([cyl(.24, .24, 8.7, (0, y, z), (0, 0, H), s)] if z < 0 else [cyl(.24, .24, 3.3 if i in range(2, 7) else (3.3 if i < 7 else 0) or 8.7, ((x, y, z) if i < 7 else (0, y, z)), (0, 0, H), s) for x in ((-2.7, 2.7) if i < 7 else (0,))], c, 'bark', '#b9804f')
        for x in (-3.9, 3.9): p.a(cyl(.24, .24, 6.6, (x, y + .22, 0), (H, 0, 0), s), c, 'bark', '#b9804f')
    if not far: p.a([cyl(.2, .2, .02, (x, .48 + i * .44, z), (H, 0, 0), 12) for i in range(n) for x in (-3.9, 3.9) for z in (-3.305, 3.305)] + [cyl(.2, .2, .02, (x, .26 + i * .44, z), (0, 0, H), 12) for i in range(n) for x in (-4.355, 4.355) for z in (-2.85, 2.85)], '#d9ae74', 'wood')
    for z in (-2.9, 2.9): p.a(plate([(-4, 4.1), (4, 4.1), (0, 6.6)], .3, (0, 0, z), b=.02), '#7d4a2b', 'wood')
    for e in (1, -1): # roof boards, then a thick soft blanket of snow
        a = -e * .56; p.a(box(5.2, .16, 7.6, (e * 2.12, 5.38, 0), (0, 0, a), b=.03), '#5a3520', 'wood'); g = [box(4.7, .34, 7.5, (e * 2.05, 5.66, 0), (0, 0, a), b=.16)] + [ball((.42, .3, .55), (e * 4.0, 4.42 + .08 * sin(q * 2), -3.4 + q * .85)) for q in range(9)]; p.a(fuse(g, 130 if far else 900, .13, 5), '#dce8f5', 'snow', '#ffffff')
        if not far: p.a([cyl(.075, .004, .35 + .4 * r.rand(), (e * 4.2, 3.98 - .1, -3.4 + q * .42), seg=6) for q in range(17)], '#a9dcf2', 'ice', '#e9f9ff')
    p.a(fuse([box(1.0, .4, 7.6, (0, 6.72, 0), b=.18)], 60 if far else 220, .14, 3), '#e8f1fa', 'snow', '#ffffff')
    for i in range(3 if far else 6): p.a([box(.46, .34, 1.0, (2.6 + (q - .5) * .5, 4.9 + i * (.68 if far else .36), -1), b=.04) for q in range(2)], ['#7d8088', '#8f939c'][i % 2], 'block', '#a3a7b0')
    p.a(fuse([ball((.7, .22, .7), (2.6, 7.1, -1))], 80, .1, 3), '#eef5fc', 'snow')
    p.a(box(1.5, 2.6, .14, (0, 1.35, 2.9), b=.03), '#5b2f1b', 'wood').a([box(.16, 2.8, .3, (x, 1.4, 2.95), b=.03) for x in (-.84, .84)] + [box(1.9, .2, .34, (0, 2.85, 2.95), b=.03)], '#d9ae74', 'wood').a(ball(.07, (.55, 1.35, 3.02), seg=9), '#f5b81f', 'brass').a(torus(.34, .1, (0, 2.0, 3.02), seg=12 if far else 22, m=7), '#1f6b46', 'leaf').a([ball(.045, (sin(a) * .34, 2 + cos(a) * .34, 3.12), seg=6) for a in np.arange(0, 6.2, .9)], '#e8432e', 'wet')
    for x in (-2.55, 2.55):
        p.a(box(1.3, 1.3, .1, (x, 2.3, 3.06), b=.02), '#ffc460', 'glow').a([box(.1, 1.5, .2, (x + e * .7, 2.3, 3.1), b=.02) for e in (1, -1)] + [box(1.5, .1, .2, (x, 2.3 + e * .7, 3.1), b=.02) for e in (1, -1)] + [box(.06, 1.3, .1, (x, 2.3, 3.1), b=0), box(1.3, .06, .1, (x, 2.3, 3.1), b=0)], '#e9d3a8', 'wood').a([box(.42, 1.5, .08, (x + e * .98, 2.3, 3.12), (0, e * -.25, 0), b=.02) for e in (1, -1)], '#c9382c', 'wood').a(fuse([ball((.8, .12, .16), (x, 1.62, 3.2))], 60, .06, 2), '#eef5fc', 'snow')
    p.a(box(3.2, .24, 1.6, (0, .1, 3.8), b=.03), '#7d4a2b', 'wood').a([box(.18, 3.1, .18, (x, 1.7, 4.45), b=.03) for x in (-1.4, 1.4)], '#8a5432', 'wood').a(box(3.6, .14, 1.9, (0, 3.3, 3.85), (.16, 0, 0), b=.03), '#5a3520', 'wood').a(fuse([box(3.6, .24, 1.9, (0, 3.5, 3.85), (.16, 0, 0), b=.1), *[ball((.3, .2, .25), (x, 3.36, 4.7)) for x in np.arange(-1.6, 1.7, .5)]], 60 if far else 320, .1, 4), '#e2ecf7', 'snow', '#ffffff')
    p.a(fuse([ball((2.0, .5, .8), (-3.4, .05, 3.5)), ball((1.6, .45, .8), (3.2, .05, 3.5)), ball((.8, .4, 3.2), (4.5, .05, 0)), ball((.8, .4, 3.2), (-4.5, .05, 0))], 130 if far else 420, .16, 4), '#dfe9f5', 'snow', '#ffffff'); return p
def shack(v, far):
    p = P2(); r = RS(6); cs = ['#fff3d6', '#f5e4bd', '#fffaf0']; n = 11
    for i in range(n):
        x = -3.05 + i * .61; p.a(box(.58, 4.3, .14, (x, 2.2, -2.6), b=.02), cs[i % 3], 'wood')
        if abs(x) > 2.35: p.a(box(.58, 4.3, .14, (x, 2.2, 2.6), b=.02), cs[i % 3], 'wood')
        else: p.a(box(.58, 1.35, .14, (x, .72, 2.6), b=.02), cs[i % 3], 'wood').a(box(.58, .8, .14, (x, 3.95, 2.6), b=.02), cs[i % 3], 'wood')
    for i in range(9): z = -2.44 + i * .61; p.a([box(.14, 4.3, .58, (x, 2.2, z), b=.02) for x in (-3.3, 3.3)], cs[(i + 1) % 3], 'wood')
    p.a(box(6.4, .3, 5.4, (0, .05, 0), b=.04), '#a87e52', 'wood').a(box(5.4, .16, 1.0, (0, 1.5, 2.8), b=.04), '#12a89a', 'wood').a(box(5.6, 1.8, .06, (0, 2.6, -1.6), b=0), '#3a5560', 'wood').a([box(5, .08, .5, (0, y, -1.35), b=.01) for y in (2.0, 2.8)], '#c79a62', 'wood')
    if not far: p.a([lathe([(0, 0), (.1, 0), (.1, .3), (.04, .42), (.04, .52), (0, .52)], (-2.2 + i * .42, 2.04 + (i % 2) * .8, -1.3), seg=9) for i in range(11)], '#f07a9a', 'glass').a([ball((.16, .19, .16), (-2 + i * .6, 1.76, 2.8), seg=10) for i in (0, 1, 5)], '#7a5030', 'bark')
    for k in range(4): # thatch, four sides, layer on layer
        a = k * H; d = np.array([sin(a), 0, cos(a)]); s = np.array([cos(a), 0, -sin(a)]); D, W = (3.4, 4.2) if k % 2 == 0 else (4.2, 3.4); lay = 4 if far else 7
        V = [tuple(d * D * 1.02 + s * W * e + np.array([0, 4.2, 0])) for e in (-1, 1)] + [tuple(s * W * .12 * e * (1 if k % 2 == 0 else .1) + np.array([0, 6.5, 0])) for e in (1, -1)]; p.a(G(V, [(0, 1, 2, 3)], 30), '#94794a', 'bark')
        for q in range(lay):
            t = q / lay; m = int((12 if far else 34) * (1 - t * .8))
            for i in range(m): u = (i + .5) / m * 2 - 1; b = d * D * (1 - t) * .96 + s * W * (1 - t * .9) * u + np.array([0, 4.32 + 2.25 * t, 0]); p.leaf(b + np.array([0, .3, 0]), d * .9 - np.array([0, .85, 0]) + s * (r.rand() - .5) * .3, unit(d + np.array([0, 1.2, 0])), .95 + r.rand() * .3, .34 * (1.7 if far else 1), vary(['#b39a66', '#a3895a', '#c4ad7c'][i % 3], r, .12), .6 + .4 * r.rand(), simple=True)
    for i in range(10): p.a(box(.56, .07, 1.9, (-2.52 + i * .56, 3.35, 3.55), (.36, 0, 0), b=.01), '#ff7a59' if i % 2 else '#ffffff', 'cloth').a(cyl(.28, .28, .07, (-2.52 + i * .56, 3.0, 4.42), (H + .36, 0, 0), 12), '#ff7a59' if i % 2 else '#ffffff', 'cloth')
    p.a([cyl(.05, .05, 3.1, (x, 1.5, 4.35), seg=8) for x in (-2.7, 2.7)], '#d9ae74', 'wood')
    for i, (c, c2) in enumerate((('#f5b81f', '#fff3d6'), ('#f06ba8', '#ffffff'), ('#2f7de0', '#ffffff'))): g = lathe([(0, -1.75), (.2, -1.6), (.4, -.7), (.44, .2), (.34, 1.1), (.14, 1.65), (0, 1.78)], seg=12 if far else 22).at((-4.0 - i * .3, 1.75, 1.2 - i * 1.0), (0, .3, -.16), (1, 1, .16)); p.a(g, c, 'wet', c2)
    p.a(box(2.6, .7, .1, (0, 4.75, 3.25), (-.15, 0, 0), b=.05), '#12a89a', 'wood').a(text('SURF', .62, .08, (0, 4.74, 3.32), (-.15, 0, 0)), '#fff3d6', 'paint'); return p
def ruin(v, far):
    p = P2(); r = RS(8)
    for t in range(4):
        W = 9 - t * 2.1; y = t * 1.8; n = 3 if far else max(3, int(W / 1.15)); rows = 1 if far else 2
        for k in range(rows):
            for i in range(n):
                for q in range(4):
                    a = q * H; u = (i + .5 + (.25 if k else -.12)) / n * W - W / 2; h = 1.8 / rows; c = ['#8f8a72', '#a39d84', '#7f7a64', '#b3ad92'][int(r.rand() * 4)]
                    if t == 0 and q == 0 and abs(u) < 1.0 and 0: continue
                    if r.rand() < .04 and t and not far: continue
                    p.a(box(W / n * .97, h * .97, .9, (0, 0, 0), b=.07 if not far else 0, seg=1).at((u * cos(a) + (W / 2 - .45) * sin(a), y + h * (k + .5) + (r.rand() - .5) * .05, -u * sin(a) + (W / 2 - .45) * cos(a)), (0, a + (r.rand() - .5) * .05, (r.rand() - .5) * .03)), c, 'block')
        p.a(box(W - .8, .3, W - .8, (0, y + 1.62, 0), b=.02), '#7f8a5c', 'block')
    for i in range(12): p.a(box(2.0, .56, .62, (0, .28 + i * .58, 6.9 - i * .43), b=.05 if not far else 0, seg=1), ['#a39d84', '#8f8a72'][i % 2], 'block'); 
    p.a([box(.45, .9, .62, (e * 1.25, .5 + i * 1.16, 6.7 - i * .86), b=.06, seg=1) for i in range(6) for e in (1, -1)], '#8f8a72', 'block', '#b3ad92')
    p.a([box(.7, 2.2, .7, (x, 8.2, .75), b=.06) for x in (-1.0, 1.0)] + [box(.7, 2.2, .7, (x, 8.2, -.75), b=.06) for x in (-1.0, 1.0)], '#a39d84', 'block').a([box(3.4, .5, 3.0, (0, 9.45, 0), b=.08), box(2.6, .4, 2.2, (0, 9.85, 0), b=.08)], '#8f8a72', 'block', '#beb89c').a(box(1.2, 1.6, .1, (0, 8, -.4), b=0), '#22231d', 'rock').a(ball(.42, (0, 8.0, 0), seg=16), '#ffc04a', 'glow')
    if not far: p.a([ball((.32, .32, .12), (e * .55, 5.5, 2.2), seg=12) for e in ()] or [box(.01, .01, .01)], '#444444', 'rock')
    for t in range(4): # moss, creepers and small plants on the ledges
        W = 9 - t * 2.1
        for i in range(40 if far else 230): a = int(r.rand() * 4) * H; u = (r.rand() - .5) * W; o = W / 2 - r.rand() * .5; hang = r.rand(); y = t * 1.8 + 1.8; d = np.array([sin(a), 0, cos(a)]); s = np.array([cos(a), 0, -sin(a)]); b = s * u + d * (o if hang < .6 else W / 2 + .06) + np.array([0, y - (0 if hang < .6 else (r.rand() ** 2) * 1.5), 0]); p.leaf(b, d * .7 + s * (r.rand() - .5) + np.array([0, .6 if hang < .6 else -.8, 0]), unit(d * .6 + np.array([0, 1 if hang < .6 else .3, 0])), .3 * (1.8 if far else 1) + r.rand() * .15, .2 * (1.6 if far else 1), vary(['#4f9438', '#6fb043', '#3a7d35'][i % 3], r, .2), .85, simple=True)
    return p
def roof(w, h, over, col, p, y, far, lift=.35):
    """A square, swept temple roof with turned-up corners and rows of tiles."""
    n = 6 if far else 12; m = 3 if far else 7; V = []; F = []
    def at(k, u, t): # side k, u across -1..1, t 0 eave .. 1 top
        W = over + (w * .42 - over) * t; a = k * H; e = abs(u) ** 3 * (1 - t) ** 2 * lift * 2; yy = y + h * t ** 1.55 + e; q = W * (1 + abs(u) ** 4 * (1 - t) * .07); return (u * q * cos(a) + q * sin(a), yy, -u * q * sin(a) + q * cos(a))
    for k in range(4):
        b = len(V); V += [at(k, i / n * 2 - 1, j / m) for j in range(m + 1) for i in range(n + 1)]; F += [(b + j * (n + 1) + i, b + j * (n + 1) + i + 1, b + (j + 1) * (n + 1) + i + 1, b + (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]
        if not far: p.a([tube([tuple(np.array(at(k, u, t)) + np.array([0, .03, 0])) for t in (0, .33, .66, 1)], .055, 5, 5) for u in np.linspace(-.93, .93, 11)], col, 'tile', '#4c7590')
        p.a(tube([tuple(np.array(at(k, 1, t)) + np.array([0, .06, 0])) for t in (0, .15, .5, 1)], [.13, .11, .1, .09], 6, 3 if far else 7), '#f0b43a', 'brass').a(ball((.14, .2, .14), tuple(np.array(at(k, 1, 0)) + np.array([0, .14, 0])), seg=8), '#f0b43a', 'brass').a(tube([at(k, u, 0) for u in np.linspace(-1, 1, 7)], .075, 5, 6 if far else 14), '#8c2a22', 'wood')
    g = modded(G(V, F, 60), ('SOLIDIFY', dict(thickness=.12, offset=-1))); p.a(g, col, 'tile', '#3f6680')
def pagoda(v, far):
    p = P2(); red, gold = '#b3392f', '#f0b43a'; p.a(box(7.4, .8, 7.4, (0, .1, 0), b=.08), '#7a7488', 'block', '#9c95aa').a([box(2.2, .26, .5, (0, .1 + i * .2, 4.3 - i * .3), b=.03) for i in range(3)], '#9c95aa', 'block')
    for i in range(4):
        w = 5.0 - i * .95; y = .5 + i * 2.95; h = 2.0; p.a(box(w * .86, h, w * .86, (0, y + h / 2, 0), b=0), '#e8d8b8', 'plaster')
        for k in range(4):
            a = k * H; M = lambda x, yy, z: (x * cos(a) + z * sin(a), yy, -x * sin(a) + z * cos(a)); p.a([cyl(.13, .15, h, M(x, y + h / 2, w * .45), seg=7 if far else 12) for x in (-w * .45, -w * .17, w * .17)], red, 'paint').a([box(w * .94, .16, .16, M(0, y + q, w * .45), (0, a, 0), b=.02) for q in (.1, h - .1)], red, 'paint')
            p.a(box(w * .28, h * .62, .06, M(0, y + h * .5, w * .44), (0, a, 0), b=0), '#ffb850', 'glow').a([box(w * .2, h * .5, .06, M(x, y + h * .52, w * .435), (0, a, 0), b=0) for x in (-w * .31, w * .31)], '#ffb850', 'glow')
            if not far:
                p.a([box(.04, h * .62, .06, M(x * w * .28, y + h * .5, w * .45), (0, a, 0), b=0) for x in (-.5, -.25, 0, .25, .5)] + [box(w * .28, .04, .06, M(0, y + h * q, w * .45), (0, a, 0), b=0) for q in (.3, .5, .7)] + [box(.035, h * .5, .05, M(x + q, y + h * .52, w * .445), (0, a, 0), b=0) for x in (-w * .31, w * .31) for q in (-w * .05, w * .05)], '#6b231c', 'wood')
                p.a([box(.16, .24, .5, M(x, y + h + .06, w * .53), (0, a, 0), b=.02) for x in np.linspace(-w * .42, w * .42, 6)], gold, 'paint')
                if i: p.a([box(w * 1.12, .07, .07, M(0, y + q, w * .58), (0, a, 0), b=.01) for q in (.25, .6)] + [box(.07, .7, .07, M(x, y + .3, w * .58), (0, a, 0), b=.01) for x in np.linspace(-w * .55, w * .55, 6)], red, 'paint')
        roof(w, 1.05, w * .86, '#2c4a5e', p, y + h + .05, far)
        if not far: p.a([lathe([(0, -.22), (.1, -.22), (.17, -.1), (.17, .1), (.1, .22), (0, .22)], (e * w * .84, y + h - .25, q * w * .84), seg=10) for e in (1, -1) for q in (1, -1)], '#ff7a3a', 'glow')
    p.a(lathe([(0, 0), (.42, 0), (.3, .16), (.12, .3), (.1, .5), (.26, .6), (.1, .72), (.08, .9), (.2, 1.0), (.07, 1.1), (.05, 1.5), (0, 1.9)], (0, 12.9, 0), seg=10 if far else 18), gold, 'brass'); return p
def brolly(v, far):
    p = P2(); p.a(cyl(.06, .07, 4.3, (0, 2.05, 0), seg=8), '#f2ead8', 'wood'); s = 4 if far else 9
    for i in range(8): # each panel sags a little between its ribs
        V = []; F = []; a0, a1 = i * pi / 4, (i + 1) * pi / 4; m = s
        for j in range(m + 1):
            for k in range(5): u = k / 4; t = j / m; a = a0 + (a1 - a0) * u; R = 2.35 * math.sin(t * 1.35) / math.sin(1.35) * (1 - .06 * sin(u * pi) * t); V.append((sin(a) * R, 4.75 - 1.15 * t ** 1.8 - .1 * sin(u * pi) * t, cos(a) * R))
        for j in range(m):
            for k in range(4): b = j * 5 + k; F.append((b, b + 5, b + 6, b + 1))
        p.a(modded(G(V, F, 60), ('SOLIDIFY', dict(thickness=.03, offset=-1))), '#ff5f4a' if i % 2 else '#fff3d6', 'cloth').a(tube([(0, 4.7, 0), (sin(a0) * 1.2, 4.34, cos(a0) * 1.2), (sin(a0) * 2.3, 3.56, cos(a0) * 2.3)], .02, 4, 4), '#e9dfc8', 'wood')
    p.a(ball(.1, (0, 4.8, 0), seg=9), '#f5b81f', 'brass')
    p.a([box(1.1, .05, .28, (1.8, .5, -.7 + i * .32), b=.015) for i in range(7)] + [box(1.1, .05, .28, (1.8, .66 + i * .22, -.98 - i * .22), (.8, 0, 0), b=.015) for i in range(4)], '#12a89a', 'wood').a([box(.08, .5, .08, (1.8 + e * .48, .24, z), b=.01) for e in (1, -1) for z in (-.7, 1.1)], '#d9ae74', 'wood').a(box(.9, .04, 1.9, (1.8, .55, .3), b=.015), '#fff3d6', 'cloth').a([box(.12, .045, 1.9, (1.8 + q * .3, .553, .3), b=.01) for q in (-1, 0, 1)], '#ff7a59', 'cloth').a(ball(.3, (-1.1, .28, .6), seg=10 if far else 20), '#f5b81f', 'smooth', '#ff7a59'); return p
# ------------------------------------------------------------ inside the robot
def battery(v, far):
    p = P2(); s = 14 if far else 30; p.a(lathe([(0, 0), (1.0, 0), (1.1, .1), (1.1, 2.0), (0, 2.0)], seg=s), '#22262e', 'paint').a(lathe([(0, 1.95), (1.12, 1.95), (1.13, 2.0), (1.13, 4.35), (1.05, 4.46), (0, 4.46)], seg=s), '#e8a02e', 'paint').a([lathe([(0, 4.44), (1.08, 4.44), (1.08, 4.56), (1.0, 4.62), (0, 4.62)], seg=s), lathe([(0, 4.6), (.38, 4.6), (.4, 4.64), (.4, 4.98), (.33, 5.06), (0, 5.06)], seg=s)], '#d9dee6', 'metal').a([torus(1.105, .035, (0, y, 0), (H, 0, 0), seg=s, m=5) for y in (.3, .5, .7, 1.95)], '#d9dee6', 'chrome')
    M = [plate([(-.12, .4), (.12, .4), (.12, .12), (.4, .12), (.4, -.12), (.12, -.12), (.12, -.4), (-.12, -.4), (-.12, -.12), (-.4, -.12), (-.4, .12), (-.12, .12)], .08, (0, 3.5, 1.12), b=.015)]; p.a(M, '#ffffff', 'paint').a(M[0].at(r=(0, pi, 0)), '#ffffff', 'paint').a(text('AA', .8, .08, (0, 1.2, 1.1)), '#e8a02e', 'paint').a([box(.36, .16, .05, (sin(a) * 1.13, 2.4 + i * .24, cos(a) * 1.13), (0, a, 0), b=.02) for a in (1.5, 4.7) for i in range(5)], '#7fe04a', 'glow'); return p
def spring(v, far):
    p = P2(); n = 9 * (9 if far else 20); p.a(tube([(sin(i / n * 9 * 2 * pi) * (.95 - i / n * .2), .42 + i / n * 4.3, cos(i / n * 9 * 2 * pi) * (.95 - i / n * .2)) for i in range(0, n + 1)], .13, 5 if far else 9, n, tip=False), '#c3ccd8', 'metal'); s = 14 if far else 28
    p.a([lathe([(0, 0), (1.3, 0), (1.36, .06), (1.36, .24), (1.25, .34), (.7, .36), (.6, .5), (0, .5)], seg=s)], '#8a94a3', 'metal').a(lathe([(0, 4.7), (1.0, 4.7), (1.12, 4.8), (1.12, 5.1), (1.0, 5.26), (.5, 5.34), (0, 5.36)], seg=s), '#e8432e', 'paint').a([cyl(.12, .12, .1, (sin(a) * 1.05, .36, cos(a) * 1.05), seg=6) for a in np.arange(0, 6.2, 1.0472)], '#e8edf4', 'chrome').a(torus(1.12, .03, (0, 4.95, 0), (H, 0, 0), seg=s, m=5), '#ffffff', 'paint'); return p
def led(v, far):
    p = P2(); s = 14 if far else 26; c, d, e = [('#ff5a4a', '#8c241c', '#ff7a66'), ('#2fd070', '#1c6b40', '#6af0a0'), ('#2f8cf0', '#1c447a', '#6ab8ff')][v]; p.a([box(.14, 2.3, .14, (x, 1.1, 0), b=.02) for x in (-.36, .36)], '#c9d2de', 'chrome').a(lathe([(0, 2.0), (1.12, 2.0), (1.16, 2.06), (1.16, 2.24), (1.08, 2.3), (.95, 2.3), (.95, 2.32), (0, 2.32)], seg=s), d, 'paint').a(lathe([(0, 2.3), (.94, 2.3), (.94, 3.3), (.86, 3.75), (.62, 4.08), (.3, 4.24), (0, 4.28)], seg=s), c, 'glow', e).a(torus(1.0, .05, (0, 2.32, 0), (H, 0, 0), seg=s, m=6), e, 'glow').a(cyl(.5, .6, .14, (0, .06, 0), seg=6), '#d9c27a', 'brass'); return p
def screw(v, far):
    p = P2(); s = 12 if far else 24; p.a(cyl(.62, .62, 3.4, (0, 1.6, 0), seg=s), '#7d8795', 'metal'); n = 7 * (8 if far else 18); p.a(tube([(sin(i / n * 14 * pi) * .66, -.1 + i / n * 3.1, cos(i / n * 14 * pi) * .66) for i in range(n + 1)], .12, 5, n, .7), '#a8b2bf', 'metal')
    g = lathe([(0, 3.1), (1.5, 3.1), (1.66, 3.2), (1.7, 3.35), (1.7, 3.85), (1.6, 4.02), (1.3, 4.1), (0, 4.1)], seg=6, sharp=30); p.a(cut(g, box(2.4, .4, .42, (0, 4.05, 0), b=0), box(.42, .4, 2.4, (0, 4.05, 0), b=0)), '#c3ccd8', 'metal').a(lathe([(0, 2.96), (1.5, 2.96), (1.55, 3.0), (1.55, 3.08), (0, 3.1)], seg=s), '#8a94a3', 'metal'); return p
def chip(v, far):
    p = P2(); p.a(box(9, 2.0, 7, (0, 1.65, 0), b=.12), '#1c2027', 'smooth').a(box(8.2, .1, 6.2, (0, 2.68, 0), b=.03), '#30363f', 'smooth').a(lathe([(0, 0), (.45, 0), (.5, .04), (0, .06)], (-3.2, 2.72, 2.1), seg=20), '#8fa3b5', 'metal').a([text('MK-88', 1.5, .05, (.5, 2.74, .2), (-H, 0, 0)), text('MOWGLI SEMICONDUCTOR', .42, .05, (.3, 2.74, 1.6), (-H, 0, 0))], '#ffd98a', 'glow').a(box(3.6, .3, 2.6, (0, 2.8, -1.6), b=.05), '#aab4c2', 'metal').a([box(.16, .5, 2.4, (-1.5 + i * .33, 3.1, -1.6), b=.02) for i in range(10)], '#c3ccd8', 'metal')
    for i in range(7):
        for s in (-1, 1): x = -3.8 + i * 1.27; p.a([box(.56, .16, .9, (x, 1.5, s * 3.9), b=.03), box(.56, 1.4, .16, (x, .82, s * 4.32), b=.03), box(.6, .16, .8, (x, .1, s * 4.6), b=.03)], '#d9c27a', 'brass').a(fuse([ball((.5, .2, .6), (x, .05, s * 4.6))], 40, .1, 2), '#cfd6de', 'metal')
    return p
def gear(r, w, n, col, far):
    q = []; m = 4 if not far else 4
    for i in range(n):
        for a, k in ((-.30, .84), (-.17, 1.02), (.17, 1.02), (.30, .84)): b = (i + a) / n * 2 * pi; q.append((sin(b) * r * k, cos(b) * r * k))
    g = plate(q, w, b=.06 if not far else 0, seg=1); H_ = [cyl(r * .19, r * .19, w * 2, (sin(a) * r * .5, cos(a) * r * .5, 0), (H, 0, 0), 14) for a in np.arange(0, 6.2, 2 * pi / 5)]; g = cut(g, *H_, *([lathe([(r * .28, w * .3), (r * .7, w * .3), (r * .7, w), (r * .28, w)], r=(H, 0, 0), seg=26)] if 0 else [])) ; return g
def gears(v, far):
    p = P2(); s = 14 if far else 26
    for r, w, n, c, x, y in ((4.2, 1.0, 14, '#e8b93a', 0, 4.6), (2.4, .9, 9, '#d8752e', 5.35, 2.7)): p.a(gear(r, w, n, c, far).at((x, y, 0)), c, 'metal').a([torus(r * .74, r * .035, (x, y, z), seg=s * 2, m=6) for z in (-w / 2, w / 2)] + [cyl(r * .24, r * .24, w + .5, (x, y, 0), (H, 0, 0), s, .06)], c, 'metal').a(cyl(r * .12, r * .12, w + .9, (x, y, 0), (H, 0, 0), s, .05), '#4a5260', 'metal').a([cyl(r * .035, r * .035, w + .62, (x + sin(a) * r * .18, y + cos(a) * r * .18, 0), (H, 0, 0), 6) for a in np.arange(0, 6.2, 1.0472)], '#e8edf4', 'chrome')
    p.a([box(1.5, 5, .7, (0, 2.2, -1.2), b=.1), box(1.1, 3.1, .7, (5.35, 1.2, -1.1), b=.1), box(8.6, .5, 2.0, (2.6, .1, -.9), b=.08)], '#4a5260', 'metal').a([cyl(.16, .16, .12, (x, .4, z), seg=6) for x in (-1.2, 1.4, 3.6, 6.3) for z in (-.4, -1.5)], '#e8edf4', 'chrome'); return p
# ------------------------------------------------------------ far mountains: 1 unit across and up to 1 tall, scaled by the course
def peak(fn, col, N=44, M=84):
    def go(v, far):
        V = [(0, fn(0, 0, v), 0)]; F = []; n, m = (16, 30) if far else (N, M)
        for i in range(1, n + 1):
            r = (i / n) ** 1.15
            for j in range(m): a = j / m * 2 * pi; x, z = sin(a) * r, cos(a) * r; V.append((x, fn(x, z, v), z))
        for j in range(m):
            k = (j + 1) % m; F.append((0, 1 + j, 1 + k))
            for i in range(n - 1): a = 1 + i * m; F.append((a + j, a + m + j, a + m + k, a + k))
        g = G(V, F, 180); me = mesh(g); me.shade_smooth(); nn = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('normal', nn); nn = nn.reshape(-1, 3); bpy.data.meshes.remove(me); P0 = np.array(V); C = []; S = []; E = []
        for p, q in zip(P0, nn): c, s, *e = col(p, q, v); C.append(c); S.append(s); E.append(e[0] if e else 0)
        r = math.radians(0); return dict(p=P0, n=nn, c=np.clip(np.array(C), 0, 1), f=np.array([(.9, 0, e, s / 255) for s, e in zip(S, E)]), a=np.array([np.clip(.62 + .5 * q[1], .3, 1) for q in nn]), i=np.array([t for f in F for t in ((f[0], f[1], f[2]) if len(f) == 3 else (f[0], f[1], f[2], f[0], f[2], f[3]))]))
    return go
def alp(x, z, v):
    r = math.hypot(x, z); s = v * 5.1 + .7; e = (1 - r) ** 1.25; k = ridge(x + s, z - s, .3, 1.55, 6) - .95; return max(-.05, e * (.86 + .1 * v % .2) + k * .27 * (1 - r) ** .7 * min(1, r * 3 + .25) + .22 * max(0, .55 - math.hypot(x - .42 * cos(v * 2), z + .42 * sin(v * 2)) * 1.5) - .04)
def alpc(p, n, v): h = p[1] + .1 * fbm(p[0], p[2], v, 5); sn = np.clip((h - .2) * 5, 0, 1) * np.clip((n[1] - .42) * 5, 0, 1); a = lin('#6d86a8') * (.75 + .5 * abs(fbm(*p, 6))); return a * (1 - sn) + lin('#f4f9ff') * sn, 4 if sn > .5 else 1
def nightc(p, n, v): h = p[1] + .1 * fbm(p[0], p[2], v, 5); sn = np.clip((h - .42) * 5, 0, 1) * np.clip((n[1] - .45) * 5, 0, 1); a = lin('#4a4482') * (.7 + .5 * abs(fbm(*p, 6))); return a * (1 - sn) + lin('#a99be0') * sn, 1
def karst(x, z, v):
    h = 0
    for i in range(5): a = i * 2.4 + v; q = .16 * i ** .8; cx, cz = sin(a) * q * 2.1, cos(a) * q * 2.1; w = .26 - .025 * i; d = math.hypot(x - cx, z - cz) / w + .25 * vn(x, z, v + i, 5); h = max(h, (1 - .13 * i) * (1 / (1 + math.exp((d - 1) * 7))) * (.86 + .16 * math.sqrt(max(0, 1 - min(1, d) ** 2))))
    return max(-.05, h + .05 * fbm(x, z, v, 7) * min(1, h * 5) + .06 * (1 - math.hypot(x, z)) - .03)
def karstc(p, n, v): g = np.clip((n[1] - .35 + .35 * fbm(*p, 9)) * 4, 0, 1); a = lin('#8d9a86') * (.7 + .6 * abs(fbm(p[0], p[1] * .3, p[2], 12))); b = lin('#3a8a4a') * (.7 + .7 * abs(fbm(*p, 14))); return a * (1 - g) + b * g, 5 if g > .5 else 1
def isle(x, z, v): r = math.hypot(x, z); return max(-.05, .55 * (1 - r) ** 1.1 * (.6 + .8 * abs(fbm(x + v, z, 1, 2.2))) + .3 * math.exp(-((x - .25) ** 2 + (z + .1 * v) ** 2) * 14) - .03)
def islec(p, n, v): h = p[1]; b = lin('#4fa862') * (.65 + .8 * abs(fbm(*p, 10))); s = np.clip((.07 - h) * 30, 0, 1); k = np.clip((.55 - n[1]) * 5, 0, 1); a = b * (1 - k) + lin('#9a8a72') * k; return a * (1 - s) + lin('#f0dca8') * s, 10 if s > .5 else 5
# ------------------------------------------------------------ barriers, three units long, painted by the course
def wall(theme):
    def fn(v, far):
        p = P2(); W = '#ffffff'; s = 9 if far else 18
        if theme == 'snow': # padded bolster, strapped, with snow settled on it
            p.a(lathe([(0, -1.48), (.3, -1.48), (.46, -1.4), (.55, -1.2), (.57, 0), (.55, 1.2), (.46, 1.4), (.3, 1.48), (0, 1.48)], (0, .46, 0), (H, 0, 0), s), W, 'cloth').a([torus(.572, .035, (0, .46, z), seg=s, m=5) for z in (-.75, .75)], '#8d929c', 'smooth').a(fuse([ball((.36, .13, .62), (.02, 1.0, -.7)), ball((.32, .12, .7), (0, 1.0, .35)), ball((.3, .11, .5), (-.02, .99, 1.0))], 50 if far else 170, .06, 4), '#f1f6fc', 'snow')
        elif theme == 'beach':
            p.a([box(.13, .34, 3.0, (.1, y, 0), (0, 0, .02 * k), b=.025) for y, k in ((.42, 1), (.97, -1))], W, 'wood').a(cyl(.17, .19, 1.65, (-.08, .5, 0), seg=s, b=.04), '#cbb592', 'wood'); far or p.a([torus(.19, .028, (-.08, y, 0), (H, 0, 0), seg=14, m=5) for y in (.62, .68, .74, 1.12, 1.18)], '#f7ecd0', 'cloth').a([ball(.03, (.18, y + e * .08, 0), seg=6) for y in (.42, .97) for e in (1, -1)], '#8d929c', 'metal')
        elif theme == 'jungle':
            p.a([tube([(x, y, -1.5), (x + .02, y + .02, 0), (x, y, 1.5)], q, s if far else 13, 3 if far else 8, tip=False) for x, y, q in ((0, .4, .4), (.02, 1.04, .33))], '#c9b49a', 'bark', W).a([cyl(q, q, .02, (x, y, z), (H, 0, 0), 14) for x, y, q in ((0, .4, .3), (.02, 1.04, .25)) for z in (-1.5, 1.5)], '#ffffff', 'wood').a([torus(.42, .035, (0, .44, .0 + e * .05), seg=16, m=5, sc=(1.02, 1.05, 1)) for e in (-1, 0, 1)] if not far else [box(.01, .01, .01)], '#d9c08a', 'cloth')
            r = RS(2); [p.leaf(((r.rand() - .5) * .5, 1.34 + .02 * r.rand(), (r.rand() - .5) * 2.8), (r.rand() - .5, .9, r.rand() - .5), (0, 1, 0), .2, .1, vary('#8fcf5a', r, .2), .9, simple=True) for _ in range(8 if far else 34)]
        elif theme == 'robot':
            p.a(cyl(.44, .44, 2.96, (0, .5, 0), (H, 0, 0), s), W, 'paint').a([lathe([(0, 0), (.56, 0), (.6, .04), (.6, .2), (.56, .24), (0, .24)], (0, .5, z), (H, 0, 0), s) for z in (-1.44, 1.2)], '#cfd6de', 'metal').a([cyl(.055, .055, .32, (sin(a) * .52, .5 + cos(a) * .52, 1.32), (H, 0, 0), 6) for a in np.arange(0, 6.2, .7854)] if not far else [box(.01, .01, .01)], '#8a94a3', 'chrome').a(box(.3, .7, .3, (0, .02, 0), b=.04), '#6f7a89', 'metal')
        else: # rough-cut blocks and battlements with tiled caps
            r = RS(12); n = 2 if far else 4
            for k in range(1 if far else 2):
                for i in range(n): L = 3.0 / n; p.a(box(1.0 - .02 * k, .54 if not far else 1.08, L * .975, (0, (.27 if not far else .52) + k * .55, -1.5 + (i + .5) * L), (0, (r.rand() - .5) * .03, 0), b=.045 if not far else 0, seg=1), ['#ffffff', '#dcdce4', '#c9c9d4'][int(r.rand() * 3)], 'block')
            p.a([box(1.0, .74, .72, (0, 1.44, z), b=.05 if not far else 0, seg=1) for z in (-.38, .38)], '#ececf2', 'block').a([box(1.16, .12, 1.62, (0, 1.84, 0), b=.03)], '#8f8fa2', 'block')
        return p
    return fn
# ------------------------------------------------------------ people, balloon and start arch
def fan(v, far):
    p = P2(); s = 8 if far else 13; hair = ['#3a2418', '#e8b04a', '#8a3a1c', '#1c1a20'][v]; sk = ['#f0c096', '#d99a6c', '#8a5a3c', '#f5cba8'][v]; p.a(fuse([ball((.2, .24, .16), (0, .58, 0)), ball((.17, .16, .14), (0, .32, 0))], 80 if far else 240, .035, 4), '#ffffff', 'cloth').a([tube([(e * .09, .32, 0), (e * .1, .16, .02), (e * .1, .02, 0)], [.085, .07, .06], 6, 3) for e in (1, -1)], '#36508a', 'cloth').a([ball((.07, .045, .11), (e * .1, .02, .04), seg=8) for e in (1, -1)], '#2a2d36', 'smooth')
    p.a(ball((.17, .18, .165), (0, .98, 0), seg=s), sk, 'skin').a(fuse([ball((.185, .15, .18), (0, 1.05, -.03)), ball((.1, .08, .06), (.05, 1.13, .1)), *([ball((.12, .2, .08), (0, .9, -.13))] if v in (1, 3) else [])], 60 if far else 180, .03, 3), hair, 'cloth')
    U = [((.0, .0, 0), 0)] ; up = (1, 1) if v % 2 == 0 else (1, 0)
    for e, q in zip((1, -1), up): p.a(tube([(e * .17, .68, 0), (e * .32, .78, .05), (e * .34, 1.1, .05)] if q else [(e * .17, .68, 0), (e * .27, .5, .06), (e * .16, .42, .2)], [.06, .05, .045], 6, 4), '#ffffff', 'cloth').a(ball(.055, (e * .34, 1.14, .05) if q else (e * .15, .42, .22), seg=8), sk, 'skin')
    if not far: p.a([ball((.02, .028, .015), (x, 1.0, .158), seg=6) for x in (-.06, .06)], '#1a1a20', 'wet').a(tube([(-.05, .92, .15), (0, .9, .16), (.05, .92, .15)], .012, 4, 4), '#8a3a34', 'smooth')
    if v == 1: p.a(cyl(.012, .012, .5, (.34, 1.35, .05), seg=5), '#d9ae74', 'wood').a(plate([(0, -.1), (.34, -.08), (.34, .12), (0, .12)], .015, (.35, 1.48, .05), b=.003), '#ffffff', 'cloth')
    if v == 2: p.a(lathe([(0, 0), (.19, 0), (.17, .1), (.08, .16), (0, .17)], (0, 1.08, 0), seg=s), '#ffffff', 'cloth').a(ball((.12, .015, .1), (0, 1.09, .19), seg=8), '#ffffff', 'cloth')
    return p
def balloon(v, far):
    p = P2(); A, B = [('#e8432e', '#fff3d6'), ('#f5b81f', '#12a89a'), ('#2f7de0', '#ffffff'), ('#f06ba8', '#ffe27a')][v]; n = 16; m = 8 if far else 20
    def R(t): return 7.3 * math.sin(min(1, t * 1.02) * 2.52) ** .8 if t < .98 else 2.1
    for i in range(n):
        V = []; F = []
        for j in range(m + 1):
            for k in range(4): u = k / 3; t = max(.004, j / m); a = (i + u) / n * 2 * pi; q = max(.02, R(t)) * (1 + .035 * sin(u * pi)); V.append((sin(a) * q, 8.2 - t * 15.4 + .8 * t * t, cos(a) * q))
        for j in range(m):
            for k in range(3): b = j * 4 + k; F.append((b, b + 4, b + 5, b + 1))
        p.a(G(V, F, 70), A if i % 2 else B, 'cloth')
    p.a(torus(1.9, .16, (0, -6.5, 0), (H, 0, 0), seg=20, m=6), '#d9ae74', 'wood').a([tube([(sin(a) * 1.8, -6.6, cos(a) * 1.8), (sin(a) * 1.1, -11.2, cos(a) * 1.1)], .05, 4, 1) for a in np.arange(.785, 6.5, 1.5708)], '#8a6a44', 'cloth').a(cyl(.3, .4, .7, (0, -8.9, 0), seg=10), '#aab4c2', 'metal').a(ball((.3, .6, .3), (0, -8.2, 0), seg=9), '#ffb83a', 'glow')
    p.a([box(2.3, 1.7, .14, (0, -12.1, e * 1.1), b=.05) for e in (1, -1)] + [box(.14, 1.7, 2.3, (e * 1.1, -12.1, 0), b=.05) for e in (1, -1)] + [box(2.2, .14, 2.2, (0, -12.9, 0), b=.04)], '#a8743c', 'wood').a([torus(1.12, .1, (0, y, 0), (H, 0, .785), seg=4 if 0 else 24, m=6, sc=(1.18, 1.18, 1)) for y in (-11.25,)], '#7a4f28', 'cloth').a([ball((.22, .34, .22), (e * 1.3, -12.3, z), seg=8) for e in (1, -1) for z in (-.6, .6)], '#d9bb84', 'cloth'); return p
def tower(v, far):
    p = P2(); s = 14 if far else 28; p.a(lathe([(0, 0), (.95, 0), (1.0, .08), (1.0, .5), (.8, .62), (.62, .8), (.58, 1.0), (.55, 6.6), (.62, 6.8), (.8, 7.0), (.8, 9.2), (.66, 9.4), (0, 9.4)], seg=s), '#fff3d6', 'plaster')
    for i in range(1, 7): p.a(tube([(sin(a) * .585, .95 + i * .9 - .45 + a * .143, cos(a) * .585) for a in np.linspace(0, 2 * pi, 9)], .12, 5, 9 if far else 18, .5), '#e8432e', 'paint')
    p.a([torus(q, t, (0, y, 0), (H, 0, 0), seg=s, m=7) for q, t, y in ((.84, .09, 7.05), (.84, .09, 9.15), (.98, .07, .52))], '#f5b81f', 'brass').a(ball(.85, (0, 10.1, 0), seg=s), '#f5b81f', 'brass').a(star(.62, .3, (0, 11.2, 0)), '#ffe27a', 'glow').a([box(.3, .3, .1, (sin(a) * .83, 8.1 + e * .5, cos(a) * .83), (0, a, 0), b=.02) for a in np.arange(0, 6.2, .7854) for e in (1, -1)], '#1d1f26', 'paint'); return p
def beam(v, far): # stretched across the track: one unit long along x
    p = P2(); p.a(box(1, 1.5, .62, (0, 8.55, 0), b=0), '#e8432e', 'paint').a([box(1, .14, .8, (0, y, 0), b=0) for y in (7.75, 9.35)], '#f5b81f', 'brass').a(box(1, .56, .7, (0, 7.45, 0), b=0), '#ffffff', 'smooth').a([box(1 / 26, .24, .74, (-.5 + (i + .5) / 26, 7.33 + j * .24, 0), b=0) for i in range(26) for j in range(2) if (i + j) % 2], '#1d1f26', 'smooth'); return p
def bunting(v, far): # a string of flags and bulbs, 6 long
    p = P2(); f = lambda t: (-3 + 6 * t, -.7 * math.sin(pi * t), 0); p.a(tube([f(t) for t in np.linspace(0, 1, 7)], .025, 4, 10), '#3a3f4a', 'cloth'); cs = ['#e8432e', '#f5b81f', '#2f7de0', '#59b33c', '#f06ba8', '#ffffff']; [p.a(plate([(-.26, 0), (.26, 0), (0, -.62)], .02, (f(t)[0], f(t)[1] - .02, 0), b=.003), cs[i % 6], 'cloth') for i, t in enumerate(np.linspace(.06, .94, 9))]; return p
def seats(v, far): # a grandstand bay: 6.8 along z, rising away from the road along +x
    p = P2(); [p.a(box(1.5, .18, 6.7, (r * 1.5, .42 + r * .8, 0), b=.03), ['#d9dee6', '#c3ccd8'][r % 2], 'metal').a([box(.5, .1, .56, (r * 1.5 + .15, .62 + r * .8, -3.0 + i * .67), b=.04) for i in range(10)] + [box(.08, .42, .56, (r * 1.5 + .42, .84 + r * .8, -3.0 + i * .67), (0, 0, -.12), b=.03) for i in range(10)], '#ffffff', 'smooth') for r in range(4)]
    p.a([box(.16, 8 if x > 4 else 2.9 + x * .5, .16, (x, .4 if x > 4 else -1.1, z), b=.02) for x in (.2, 2.3, 5.4) for z in (-3.2, 3.2)], '#6f7a89', 'metal').a([tube([(-.8, .7, -3.3), (5.0, 3.8, -3.3)], .05, 6, 1), tube([(-.75, 1.1, -3.3), (-.75, 1.1, 3.3)], .05, 6, 1)], '#f5b81f', 'metal')
    for i in range(11): p.a(box(6.2, .08, .61, (2.8, 4.75, -3.05 + i * .61), (0, 0, -.12), b=.01), '#ffffff' if i % 2 else '#e8432e', 'cloth')
    return p
def rollsnow(v, far): # a snowball that has picked up half the mountain
    p = P2(); r = RS(41); p.a(fuse([ball(1.36, seg=30)] + [ball(.42 + .2 * r.rand(), tuple(unit(r.randn(3)) * 1.12), seg=12) for _ in range(16)], 240 if far else 1600, .09, 4), '#d5e3f2', 'snow', '#ffffff')
    if not far:
        for i in range(7): d = unit(r.randn(3)); t = unit(np.cross(d, r.randn(3))); p.a(tube([tuple(d * 1.3 - t * .5), tuple(d * 1.42), tuple(d * 1.4 + t * .55)], [.05, .06, .02], 6, 4), '#5a3d26', 'bark')
        for i in range(60): d = unit(r.randn(3)); t = unit(np.cross(d, r.randn(3))); p.leaf(d * 1.38, t + d * .5, d, .28, .1, vary('#1d6b4c', r), .9, simple=True)
        for i in range(6): d = unit(r.randn(3)); p.a(rock(.17, (1, .8, 1), i + 3, 40).at(tuple(d * 1.4)), '#7f8896', 'rock', '#a7b0bd')
    return p
def rollrock(v, far):
    p = P2(); r = RS(43); rocky(p, rock(1.5, (1, .96, 1), 21, 200 if far else 1300, .26), '#6f7566', '#959b88')
    if not far:
        for i in range(9): d = unit(r.randn(3)); [p.leaf(d * 1.38 + unit(np.cross(d, r.randn(3))) * .42 * r.rand(), unit(np.cross(d, r.randn(3)) + d * .9), d, .24, .13, vary('#5d9a3a', r, .25), .9, simple=True) for _ in range(20)]
    return p
def rollbarrel(v, far):
    p = P2(); n = 10 if far else 18
    for i in range(n): # staves
        a0, a1 = i / n * 2 * pi, (i + .94) / n * 2 * pi; V = []; F = []; m = 4 if far else 9
        for j in range(m + 1):
            y = -1.1 + 2.2 * j / m; R = 1.0 + .2 * (1 - (y / 1.1) ** 2); V += [(sin(a0) * R, y, cos(a0) * R), (sin((a0 + a1) / 2) * R * 1.012, y, cos((a0 + a1) / 2) * R * 1.012), (sin(a1) * R, y, cos(a1) * R), (sin(a1) * R * .9, y, cos(a1) * R * .9), (sin(a0) * R * .9, y, cos(a0) * R * .9)]
        for j in range(m): F += [(j * 5 + k, j * 5 + (k + 1) % 5, j * 5 + 5 + (k + 1) % 5, j * 5 + 5 + k) for k in range(5)]
        F += [(4, 3, 2, 1, 0), tuple(m * 5 + k for k in range(5))]; p.a(G(V, F, 35), ['#a8622c', '#b8703a', '#94541f'][i % 3], 'wood')
    p.a([cyl(.98, .98, .1, (0, y, 0), seg=26) for y in (-.95, .95)], '#8a4f22', 'wood').a([lathe([(R, y - .09), (R + .05, y - .09), (R + .05, y + .09), (R, y + .09)], seg=20 if far else 34) for y, R in ((-.88, 1.05), (-.42, 1.155), (.42, 1.155), (.88, 1.05))], '#e8b93a', 'brass')
    if not far: p.a([ball(.045, (sin(a) * 1.2, y, cos(a) * 1.2), seg=6) for a in np.arange(0, 6.2, .7854) for y in (-.42, .42)], '#ffe08a', 'brass').a([text('MK', .7, .06, (0, y, 0), (-H * e, 0, 0)) for y, e in ((1.02, 1), (-1.02, -1))], '#ffe27a', 'paint')
    return p
SN = ('#7f8896', '#a7b0bd'); SND = ('#a08a6c', '#d0b890'); JG = ('#6f7566', '#959b88'); NG = ('#6a6880', '#8f8ca8')
J = {'snow.0': (pine, 3), 'snow.1': (snowman, 1), 'snow.2': (cabin, 1), 'snow.a': (rocks(*SN, snow=True), 3), 'snow.b': (ice, 1), 'snow.c': (logs('#4d3527', '#7b5a43', '', 'snow'), 1),
     'beach.0': (palm, 3), 'beach.1': (brolly, 1), 'beach.2': (shack, 1), 'beach.a': (rocks(*SND), 3), 'beach.b': (dune, 1), 'beach.c': (shells, 1), 'beach.d': (castle, 1), 'beach.e': (bush, 2),
     'jungle.0': (jungle, 3), 'jungle.1': (bush, 2), 'jungle.2': (ruin, 1), 'jungle.a': (rocks(*JG, mossy='#5d9a3a'), 3), 'jungle.b': (fern, 1), 'jungle.c': (logs('#5a4028', '#8a6a48', '#6fb043', 'moss'), 1), 'jungle.d': (shroom, 1), 'jungle.e': (column, 2), 'jungle.f': (flowers(['#ffd21f', '#f2609f', '#ffffff']), 1),
     'robot.0': (battery, 1), 'robot.1': (spring, 1), 'robot.2': (led, 3), 'robot.3': (screw, 1), 'robot.4': (chip, 1), 'robot.5': (gears, 1), 'robot.a': (bits, 3),
     'night.0': (cherry, 2), 'night.1': (bamboo, 1), 'night.2': (pagoda, 1), 'night.a': (rocks(*NG), 3), 'night.b': (stonelamp, 1), 'night.c': (flowers(['#c9a0ff', '#ffb8d4', '#ffe27a']), 1), 'night.d': (fern, 1),
     'ridge.snow': (peak(alp, alpc), 3), 'ridge.night': (peak(alp, nightc), 3), 'ridge.jungle': (peak(karst, karstc), 3), 'ridge.beach': (peak(isle, islec), 2),
     **{f'wall.{t}': (wall(t), 1) for t in ('snow', 'beach', 'jungle', 'robot', 'night')}, 'roll.snow': (rollsnow, 1), 'roll.rock': (rollrock, 1), 'roll.barrel': (rollbarrel, 1), 'fan': (fan, 4), 'air': (balloon, 4), 'tower': (tower, 1), 'beam': (beam, 1), 'bunting': (bunting, 1), 'seats': (seats, 1)}
exec(compile(open(HERE + '/wild.py').read(), HERE + '/wild.py', 'exec')) # the five wild worlds, written with the same helpers
exec(compile(open(HERE + '/paper.py').read(), HERE + '/paper.py', 'exec')) # Mowgli Kart 3's pop-up book
exec(compile(open(HERE + '/pages.py').read(), HERE + '/pages.py', 'exec')) # the later pages of the book
exec(compile(open(HERE + '/land.py').read(), HERE + '/land.py', 'exec')) # set pieces and obstacles
exec(compile(open(HERE + '/items.py').read(), HERE + '/items.py', 'exec')) # what you throw, drop and carry
exec(compile(open(HERE + '/foes.py').read(), HERE + '/foes.py', 'exec')) # the characters in the way
exec(compile(open(HERE + '/moments.py').read(), HERE + '/moments.py', 'exec')) # the big moment of each course
exec(compile(open(HERE + '/side.py').read(), HERE + '/side.py', 'exec')) # the Wild Side: ten more characters and everything you drive through
exec(compile(open(HERE + '/test.py').read(), HERE + '/test.py', 'exec')) # the test tracks: landmarks, stompers and springers
exec(compile(open(HERE + '/rework.py').read(), HERE + '/rework.py', 'exec')) # the four reworked courses
exec(compile(open(HERE + '/papercraft.py').read(), HERE + '/papercraft.py', 'exec')) # karts and items made of card, for the book
exec(compile(open(HERE + '/pages2.py').read(), HERE + '/pages2.py', 'exec')) # the second half of the book
exec(compile(open(HERE + '/pages3.py').read(), HERE + '/pages3.py', 'exec')) # the volcano
exec(compile(open(HERE + '/home.py').read(), HERE + '/home.py', 'exec')) # Whistler and Howe Sound
exec(compile(open(HERE + '/party.py').read(), HERE + '/party.py', 'exec')) # the podium, the pies and the knockout line
exec(compile(open(HERE + '/six.py').read(), HERE + '/six.py', 'exec')) # six more rebuilt courses
exec(compile(open(HERE + '/more.py').read(), HERE + '/more.py', 'exec')) # the other six of the first ten, and five pages of the book
def job(n):
    global FAR; fn, k = J[n]; o = {}
    for v in range(k):
        for far in (False, True): FAR = far; q = fn(v, far); o[f'{n}.{v}' + ('~' if far else '')] = q if isinstance(q, dict) else finish(q, 3.4 if n in ('wt.gbody', 'wt.ghead', 'wt.shead', 'wt.stail', 'wt.pgate', 'wu.pagoda', 'wu.skull', 'wu.clock', 'wu.rib', 'wu.trunk', 'wt.ptower', 'wt.rocket', 'wt.engine', 'wt.rattle', 'ws.hfront', 'ws.hback', 'ws.cone', 'ws.vmouth', 'ws.gmouth', 'ws.mmouth', 'ws.tmouth', 'ws.tdoor', 'ws.dhead', 'ws.dtail', 'si.maw', 'sm.sleep', 'sm.log', 'sm.wash', 'sm.donut', 'sm.saucer', 'sm.saloon', 'ws.rface', 'ws.rback', 'ws.fgate', 'ws.bow', 'ws.ring', 'ws.mammoth') else 4 if n.startswith(('mark', 'sp.fall', 'hm.chief')) else 3.4 if n in ('hm.ferry', 'hm.term', 'hm.hull', 'hm.arch', 'hm.lift') else 1.6 if n in ('hm.shop', 'hm.hut', 'coast.2') else 2 if n.startswith('sp.') else 1.6 if n in ('candy.3', 'moon.2', 'canyon.2', 'canyon.3', 'lava.2', 'ft.portal', 'snow.2', 'beach.2', 'jungle.2', 'night.2', 'robot.4', 'seats') else .9, ground=0 if not n.startswith(('hm.body', 'hm.head', 'hm.leg', 'si.maw', 'si.heart', 'sm.zed', 'sm.trap', 'sm.donut', 'pq.can', 'hm.arm', 'hm.skis', 'hm.bags', 'hm.bear', 'hm.boat', 'hm.orca', 'hm.fluke', 'hm.eagle', 'hm.dolph', 'hm.ferry', 'hm.term', 'hm.hull', 'hm.kayak', 'hm.jump', 'hm.pier', 'hm.buoy', 'hm.lift', 'hm.chief', 'wu.', 'wt.g', 'wt.py', 'wt.sl', 'wt.en', 'wt.ro', 'wt.sp', 'wt.sh', 'wt.st', 'wt.pg', 'wt.pt', 'fs.', 'ws.', 'it.', 'fo.', 'mo.oakl', 'mo.gear.0', 'mo.wave', 'mo.rock', 'mo.whale', 'pp.cap', 'pp.jumbo', 'pp.world', 'pp.ufo', 'pp.ferris.1', 'pp.ferris', 'pp.fish', 'pp.jelly', 'pp.bub', 'pp.kite', 'pp.mill.1', 'pp.dkite', 'pp.hab', 'pp.pad', 'pp.pea', 'pp.gob', 'pp.balln', 'pp.cog', 'pp.pendu', 'pp.cwheel', 'pp.nut', 'pp.ship', 'pp.vball', 'pp.vplume', 'pp.vflam', 'pp.ptero', 'pp.vrock', 'pp.gauge.1', 'pp.vface', 'pp.vpara', 'pp.vlava', 'pp.vbub', 'pp.vfall', 'pp.vvent', 'pp.vstal.0', 'pp.vdrop', 'pp.vcrys', 'pp.vbat', 'pp.curt', 'pp.flake', 'sp.cabin', 'sp.whale', 'sp.neck', 'sp.mwheel', 'sp.kite', 'sp.skylan', 'sp.gear', 'sp.pistonr', 'sp.arm.1', 'sp.ferrisw', 'sp.fcab', 'sp.radard', 'sp.saucer', 'sp.wsails', 'sp.ghost', 'sp.wfan', 'sp.vulture', 'hz.boulder', 'hz.drum', 'hz.gear', 'pp.cloud', 'pp.carton', 'pp.wad', 'pk.w_', 'pi.', 'pp.cup', 'pp.scrap', 'pp.star', 'pp.bolt', 'pp.gull', 'pp.bird', 'pp.wing', 'pp.hull', 'pp.plane', 'pp.parcel', 'pp.hoop', 'pp.tug', 'pp.load', 'air', 'bunting', 'ft.ring', 'ft.gate', 'ft.deck', 'gd')) else None)
    return o
def run(n):
    f = f'{TMP}/{n}.pkl'; t = time.time()
    try: r = job(n)
    except Exception as e: import traceback; traceback.print_exc(); print('FAILED', n, flush=True); return
    pickle.dump(r, open(f, 'wb')); print(n, {k.split('.')[-1]: len(q['i']) // 3 for k, q in r.items()}, f'{time.time() - t:.0f}s', flush=True)
if __name__ == '__main__':
    want = sys.argv[1:]
    if want == ['pack']: want = []
    else: [run(n) for n in J if n in want or (not want and not os.path.exists(f'{TMP}/{n}.pkl'))]
    parts = {}; [parts.update(pickle.load(open(f'{TMP}/{n}.pkl', 'rb'))) for n in J if os.path.exists(f'{TMP}/{n}.pkl')]
    write(TMP + '/x.gz', parts); d = gzip.open(TMP + '/x.gz').read(); open(OUT, 'wb').write(d); print(len(parts), 'parts', len(d) // 1024, 'KB', sum(len(q['i']) // 3 for q in parts.values()), 'triangles', flush=True)
