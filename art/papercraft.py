"""The karts, their wheels, their extras and everything you throw, as they would come out of a book of cut-out models: printed card, folded and glued, with the
pale edge of the board showing at every cut. Same size and same places as the real ones in karts.py, parts.py and items.py. Read by scenery.py into its own names."""
import karts as KK, parts as KP, extras as KX
def edges(g, w=.02, least=.06, turn=.75):
    """Pale lines along the sharp folds of a shape."""
    E = {}; N = []
    for i, f in enumerate(g.f):
        a, b, c = g.v[f[0]], g.v[f[1]], g.v[f[2]]; n = np.cross(b - a, c - a); N.append(n / (np.linalg.norm(n) + 1e-12))
        for k in range(len(f)): u, v = f[k], f[(k + 1) % len(f)]; E.setdefault((min(u, v), max(u, v)), []).append(i)
    V = []; F = []
    for (u, v), fs in E.items():
        a, b = g.v[u], g.v[v]; L = np.linalg.norm(b - a)
        if L < least or len(fs) != 2 or N[fs[0]] @ N[fs[1]] > cos(turn): continue
        n = N[fs[0]] + N[fs[1]]; l = np.linalg.norm(n)
        if l < .2: continue
        n /= l; d = (b - a) / L; o = len(V); inn = []
        for q in fs: m = np.cross(N[q], d); c = np.mean([g.v[k] for k in g.f[q]], 0); m = m if m @ (c - a) > 0 else -m; inn.append((m, N[q]))
        P = [[e + m * w + nn * .004 for m, nn in inn] + [e + n * .005] for e in (a, b)]; V += [P[0][0], P[0][2], P[0][1], P[1][0], P[1][2], P[1][1]]
        for q in ((o, o + 1, o + 4, o + 3), (o + 1, o + 2, o + 5, o + 4)): p0, p1, p2 = [V[k] for k in q[:3]]; F.append(q if np.cross(p1 - p0, p2 - p0) @ n > 0 else q[::-1])
    return G(V, F, 1) if F else None
def pfold(p, g, col, w=.02, c2=None, surf='card', turn=.75):
    """A folded shape with its pale edges."""
    g.sharp = 1; p.a(g, col, surf, c2); e = None if FAR or not w else edges(g, w, turn=turn); return p.a(e, EDGE, 'card') if e else p
def bx(p, w, h, d, pos, col, r=(0, 0, 0), taper=None, e=.02, c2=None): return pfold(p, box0(w, h, d, (0, 0, 0), (0, 0, 0), 0, 1, taper).at(pos, r), col, e, c2)
def rl(p, r0, r1, L, pos, r, col, n=9, e=.016, c2=None): return pfold(p, lathe([(0, -L / 2), (r0, -L / 2), (r1, L / 2), (0, L / 2)] if r1 > .01 else [(0, -L / 2), (r0, -L / 2), (0, L / 2)], seg=max(5, n // 2 + 2) if FAR else n).at(pos, r), col, e, c2) # a rolled tube, or a cone
def disc(p, r, col, pos, r3=(0, H, 0), n=16, b=.02, c2=None, th=.03): return card(p, bkdisc(r, n), col, pos, r3, th, 0 if FAR else b, c2=c2)
def eye(p, r, pos, r3=(0, 0, 0), look=(0, 0)): M = np.array(rot(r3)); disc(p, r, '#ffffff', pos, r3, 12, 0); disc(p, r * .52, INKC, tuple(np.array(pos) + M @ np.array([look[0] * r * .35, look[1] * r * .35, .022])), r3, 10, 0)
def frame(p, col='#4a5468', axle=.36, w=1.0): # a tray of thick card, two strips for axles
    bx(p, w, .1, 2.15, (0, .3, 0), col); [bx(p, 1.5 if axle < .4 else 1.74, .075, .11, (0, axle, z), '#c9a06a', e=.014) for z in (.86, -.86)]
def chair(p, y, col, back=.42, w=.62): bx(p, w, .07, .5, (0, y - .06, -.44), col); card(p, [(-w / 2, 0), (w / 2, 0), (w * .42, back), (w * .2, back + .1), (-w * .2, back + .1), (-w * .42, back)], col, (0, y - .06, -.72), (-.14, 0, 0), .06, .035); FAR or card(p, bkstar(.1), '#ffd23a', (0, y + back * .5 - .06, -.655 - back * .06), (-.14, 0, 0), .02, 0)
def post(p, y, col='#39455c'): rl(p, .045, .035, .62, (0, y + .12, .55), (-.62, 0, 0), col, 6, .008)
def words(p, s, size, pos, r, col='#ffffff'): return p if FAR else p.a(text(s, size, .012, pos, r), col, 'card')
def beamlamp(p, x, y, z, r=.1): disc(p, r, '#ffd873', (x, y, z), (0, 0, 0), 12, .024); FAR or card(p, bkdisc(r * .62, 10), '#fff3c0', (x, y, z + .02), th=.02, border=0, surf='lamp')
def flat(p, pts, col, x, y=0, z=0, b=.03, th=.045, c2=None, r=(0, -H, 0)): return card(p, pts, col, (x, y, z), r, th, b, c2=c2) # a cut-out seen from the side: points are (forwards, up)
def number(p, n, pos, r, R=.16): disc(p, R, '#fff8e8', pos, r, 16, 0, th=.02); M = np.array(rot(r)); words(p, str(n), R * 1.4, tuple(np.array(pos) + M @ np.array([0, 0, .014])), r, INKC)

# ------------------------------------------------------------ the karts
def kcart(p):
    A, B = '#e4452f', '#ffc93a'; frame(p); chair(p, .72, '#3f8fe0'); post(p, .62)
    for s in (1, -1): # the basket: white card printed with a blue grid
        W = lambda pts, c, th=.03, b=.0, dz=0: p.a(plate(pts if s < 0 else pts, th, (0, 0, 0), (0, 0, 0), 0, 1).at((s * (.6 + dz), .42, 0), (0, -H, 0)).warp(lambda x, y, z: (x + s * (y - .42) * .2, y, z)), c, 'card')
        W([(-.75, 0), (1.0, 0), (1.18, .56), (-.75, .56)], '#fdf7ea'); FAR or [W(rect(1.86 - .0 * i, .022, .2, .1 + i * .14), '#4aa0e8', .045) for i in range(4)] and [W(rect(.022, .54, -.66 + i * .2, .01), '#4aa0e8', .045) for i in range(9)]; W(rect(1.94, .06, .21, .54), '#4aa0e8', .06)
        rl(p, .17, .17, 1.15, (s * .95, .74, -.42), (H, 0, 0), A, 10, .022); rl(p, .19, 0, .46, (s * .95, .74, .38), (H, 0, 0), B, 10, .018); [rl(p, .177, .177, .1, (s * .95, .74, z), (H, 0, 0), '#fff8e8', 10, 0) for z in (-.72, -.2)]
        for k in range(3): a = k * 2.094 + .5; card(p, [(-.24, 0), (.14, 0), (-.06, .22), (-.34, .22)], B, (s * .95 + cos(a) * .16, .74 + sin(a) * .16, -.86), (0, -H, 0), .03, .02) if False else p.a(plate([(.15, .1), (.36, -.16), (.36, -.3), (.15, -.2)], .03, (0, 0, 0), (H, 0, 0), 0).at((0, 0, 0), (0, 0, a)).at((s * .95, .74, -.8)), B, 'card')
        [card(p, bkstar(q, .5, 7), c, (s * .95, .74, -1.02 - j * .03), (0, 0, j * .4), .02, 0, 'lamp') for j, (q, c) in enumerate(((.2, '#ff8a3a'), (.12, '#ffe27a')))]; bx(p, .24, .07, .1, (s * .74, .72, -.3), '#c9a06a')
    card(p, [(-.5, 0), (.5, 0), (.66, .56), (-.66, .56)], '#fdf7ea', (0, .42, 1.06), (.3, 0, 0), .03, 0); FAR or [card(p, rect(1.0 + .08 * i, .022, 0, .1 + i * .14), '#4aa0e8', (0, .42, 1.07), (.3, 0, 0), .04, 0) for i in range(4)] and [card(p, [(x * .8 - .011, 0), (x * .8 + .011, 0), (x + .011, .54), (x - .011, .54)], '#4aa0e8', (0, .42, 1.07), (.3, 0, 0), .04, 0) for x in (-.5, -.3, -.1, .1, .3, .5)]; card(p, rect(1.36, .07, 0, .53), '#4aa0e8', (0, .42, 1.07), (.3, 0, 0), .05, 0)
    [bx(p, .05, .42, .05, (s * .62, 1.08, -.92), '#4aa0e8', (-.5, 0, 0), e=.01) for s in (1, -1)]; rl(p, .06, .06, 1.3, (0, 1.25, -1.04), (0, 0, H), A, 8, .014); card(p, rect(.56, .2, 0, 0), '#fff8e8', (0, 1.02, -1.08), (0, pi, 0), .02, 0); words(p, 'ROCKET', .13, (0, 1.12, -1.1), (0, pi, 0), A)
    bx(p, .26, .36, .22, (.36, .8, .84), '#ffffff', (0, .3, 0)); pfold(p, plate([(-.13, 0), (.13, 0), (0, .13)], .22, (.36, .98, .84), (0, .3, 0), 0), '#ffffff'); words(p, 'MILK', .085, (.395, .8, .955), (0, .3, 0), '#3f8fe0'); bx(p, .24, .42, .1, (-.12, .84, .66), '#f58a1f', (.1, -.2, .08)); words(p, 'O', .17, (-.13, .86, .725), (.1, -.2, .08))
    card(p, [(-.06, -.4), (.06, -.4), (.1, -.1), (.08, .4), (0, .5), (-.08, .4), (-.1, -.1)], '#e0a45a', (-.42, .86, .62), (.3, .3, .2), .06, .02, c2='#f0c480'); [card(p, oval(.15, .19, 14), '#f0b02e', (.04, .82, .98), (0, a, 0), .05, .02) for a in (0, H)]; [card(p, [(-.05, 0), (.05, 0), (.13, .24), (0, .14), (-.13, .24)], '#4fae5a', (.04, .98, .98), (0, a, 0), .03, .012) for a in (0, H)]; [disc(p, .11, '#e4452f', (-.26, .72, .98), (0, a, 0), 12) for a in (.3, .3 + H)]
    bx(p, .56, .16, .26, (0, .4, 1.2), A); [beamlamp(p, x, .5, 1.36) for x in (-.36, .36)]
def kcoop(p):
    A, B, R_ = '#d8864a', '#bf6d36', '#e4553c'; frame(p, '#8a5a34', .42, 1.2); post(p, .82); bx(p, 1.22, .92, .92, (0, .84, .62), A); FAR or [bx(p, 1.235, .03, .935, (0, .5 + i * .16, .62), B, e=0) for i in range(5)]
    pfold(p, plate([(-.62, 0), (.62, 0), (0, .5)], .92, (0, 1.3, .62), b=0), '#f0b070')
    for s in (1, -1):
        n = 3 if FAR else 7
        for i in range(n): z0, z1 = .08 + i * 1.08 / n, .08 + (i + 1) * 1.08 / n; o = .035 * (i % 2); q = [(0, 1.84 + o, z0), (s * .78, 1.2 + o, z0), (s * .78, 1.235 - o, z1), (0, 1.875 - o, z1)]; sheet(p, q if s < 0 else q[::-1], R_ if i % 2 else '#ff7a5c', th=.03)
        [card(p, [(-.05, 0), (.05, 0), (.05, .3), (0, .38), (-.05, .3)], '#fff8e8', (s * .62, .42, -.98 + i * .2), (0, H, 0), .03, 0) for i in range(6)]; bx(p, .03, .05, 1.12, (s * .61, .62, -.48), '#fff8e8', e=0); disc(p, .17, '#fff8e8', (s * .625, .92, .62), (0, s * H, 0), 14); words(p, '2', .24, (s * .645, .92, .62), (0, s * H, 0), INKC)
    [card(p, [(-.05, 0), (.05, 0), (.05, .3), (0, .38), (-.05, .3)], '#fff8e8', (-.5 + i * .2, .42, -1.08), (0, 0, 0), .03, 0) for i in range(6)]; bx(p, 1.24, .05, .03, (0, .62, -1.06), '#fff8e8', e=0); card(p, rect(.14, .2, 0, 0), '#8a5a34', (0, 1.8, .62), th=.03, border=0); card(p, [(-.18, 0), (0, .05), (.16, .22), (.08, .02), (.18, -.08), (-.1, -.1)], '#ffd23a', (0, 2.08, .62), (0, H, 0), .03, .015)
    disc(p, .33, '#fff8e8', (0, .92, 1.09), (0, 0, 0), 18); disc(p, .26, '#5a3a26', (0, .92, 1.11), (0, 0, 0), 18, 0); card(p, bkpuff(.23, 6, .1), '#ffffff', (0, .92, 1.2), th=.04, border=0); [card(p, bkdisc(.055, 8), '#e4452f', (x, 1.15 - abs(x) * .3, 1.18), th=.03, border=0) for x in (-.09, 0, .09)]; card(p, [(-.07, .05), (.07, .05), (0, -.08)], '#ffb02e', (0, .93, 1.25), (-.3, 0, 0), .05, 0); [eye(p, .055, (x, 1.0, 1.23)) for x in (-.09, .09)]
    [card(p, bkpuff(.56, 11, .2, 1, 1, 33), c, (0, y, -.42), (H, 0, .2 * i), .05, .03) for i, (y, c) in enumerate(((.52, '#f0cc6a'), (.6, '#e0b44e'), (.68, '#f7dc8a')))]; [card(p, oval(.09, .12, 12), '#fff3dc', (x, .78, z), (-.5, 0, 0), .05, .012) for x, z in ((.44, -.1), (-.46, -.16), (.44, -.76))]; [beamlamp(p, x, .5, 1.12, .08) for x in (-.48, .48)]; card(p, [(-.14, 0), (.14, 0), (.14, .4), (-.14, .4)], '#8a5a34', (0, .28, 1.24), (-.55, 0, 0), .03, .02)
def ktub(p):
    A, B = '#ffffff', '#8fd3f0'; frame(p, '#5fa8cc'); post(p, .66); sc = lambda g: g.at(sc=(1, 1, 1.52)); n = 12
    pfold(p, sc(lathe([(0, .36), (.46, .36), (.74, .98), (.8, .98), (.8, 1.04), (.72, 1.04), (.68, .98), (0, .98)], seg=n)), A, .022, '#e6f6fd'); pfold(p, sc(lathe([(.5, .42), (.665, .78), (.67, .78), (.505, .42)], seg=n)).at(sc=(1.015, 1, 1.015)), B, 0); [card(p, bkstar(.09), '#ffd23a', (sin(a) * .66, .66, cos(a) * .98), (-.4, a, 0), .02, 0) for a in np.arange(.26, 6.2, .5236 * 2)]
    for i in range(9 if FAR else 16): a = i * 2.4; r = .5 + .1 * sin(i * 1.7); card(p, bkpuff(.2 + .07 * (i % 3), 6, .16, 1, 1, 18), ('#ffffff', '#e8f8ff', '#d2effc')[i % 3], (sin(a) * r, 1.04 + .05 * (i % 4), cos(a) * r * 1.5), (-.35, a, 0), .05, .012 if i % 3 else 0)
    for i in range(5): card(p, bkdisc(.09, 12), '#c4ecfa', (.5 * sin(i * 2.2), 1.3 + .06 * i, .7 * cos(i * 2.2) + .1), (0, i, 0), .015, .02, 'lamp')
    [card(p, [(-.1, 0), (.06, -.02), (.2, .06), (.16, .16), (.0, .14), (-.06, .3), (-.14, .26)], '#ffc93a', (s * .52, .22, z), (0, H + (s < 0) * pi, 0), .06, .02) for s in (1, -1) for z in (.74, -.74)]
    bx(p, .1, .62, .1, (0, 1.2, 1.2), '#dfe8f2'); bx(p, .1, .1, .34, (0, 1.52, 1.08), '#dfe8f2'); card(p, [(-.05, .1), (.05, .1), (.09, -.14), (0, -.2), (-.09, -.14)], '#5fc0f0', (0, 1.4, .92), th=.04, border=.012); [card(p, bkstar(.12, .5, 4), c, (x, 1.32, 1.24), th=.04, border=.014) for x, c in ((.22, '#e4452f'), (-.22, '#3f8fe0'))]
    card(p, [(-.2, .02), (-.1, -.08), (.12, -.08), (.22, .04), (.3, .16), (.16, .1), (.06, .1), (.04, .18), (.02, .3), (-.1, .34), (-.18, .26), (-.17, .16), (-.12, .1)], '#ffd23a', (.36, 1.12, .62), (0, 2.2, 0), .09, .02); card(p, [(0, 0), (-.13, .03), (0, .07)], '#ff8a2e', (.44, 1.33, .74), (0, 2.2, 0), .1, 0); [beamlamp(p, x, .6, 1.24, .09) for x in (-.3, .3)]; number(p, 3, (0, .7, 1.13), (-.3, 0, 0), .15)
def kdog(p):
    B, B2, S = '#f0b765', '#ffd596', '#d2553a'; frame(p, '#e4452f'); chair(p, .98, '#ffd23a', .3); post(p, .86); n = 5 if FAR else 9
    for s in (1, -1):
        half = [(cos(a) * .4, sin(a) * .42) for a in np.linspace(-1.9, 1.7, n)]; g = plate([(s * .34 + s * x, .74 + y) for x, y in half], 2.2, (0, 0, 0), b=0); pfold(p, g, B, .024, B2); [pfold(p, plate([(s * .34 + s * x * k, .74 + y * k) for x, y in half], .22, (0, 0, e * 1.2), b=0), B, .02, B2) for k, e in ((.72, 1), (.72, -1))]
        for r in (0, 1): card(p, [(x, .0) for x in np.linspace(-1.12, 1.12, 13)] + [(x, .2 + .06 * (i % 2)) for i, x in enumerate(np.linspace(1.12, -1.12, 17))], ('#7cc84a', '#a4e06a')[r], (s * (.3 + r * .09), .98 - r * .05, 0), (0, -H, 0), .03, .016)
        [disc(p, .13, '#f0503a', (s * .44, 1.08, z), (.2, s * H, s * .4), 12, .025) for z in (.95, .5, -1.0)]; [card(p, oval(.03, .05, 7), '#fff8e8', (s * (.76 if i % 2 else .7), .78 + (i % 2) * .2, -.95 + i * .27), (0, s * H, 0), .02, 0) for i in range(8)]
    rl(p, .27, .27, 2.35, (0, 1.0, 0), (H, 0, 0), S, 9, .02, '#e87a5a'); [rl(p, .27, .1, .3, (0, 1.0, e * 1.325), (e * H, 0, 0), S, 9, .016) for e in (1, -1)]
    z = np.linspace(.12, 1.22, 9); [sheet(p, [((-1) ** i * .15, 1.29, z[i] - .05), ((-1) ** i * .15, 1.29, z[i] + .06), (-(-1) ** i * .15, 1.31, z[i + 1] + .06), (-(-1) ** i * .15, 1.31, z[i + 1] - .05)][::1 if i % 2 else -1], '#ffd21f', th=.035) for i in range(8)]
    [eye(p, .15, (x, 1.22, 1.36), (-.15, x, 0), (0, .2)) for x in (-.16, .16)]; card(p, [(-.16, .06), (-.05, 0), (.05, 0), (.16, .06), (.05, -.06), (-.05, -.06)], INKC, (0, 1.02, 1.5), (-.2, 0, 0), .03, 0); rl(p, .018, .018, .8, (0, 1.6, -1.36), (.15, 0, 0), '#c9a06a', 5, 0); card(p, [(0, 0), (.44, .15), (0, .3)], '#e4452f', (0, 1.7, -1.42), (0, H, 0), .02, .025); words(p, '4', .17, (.016, 1.85, -1.56), (0, H, 0))
    [bx(p, .03, .2, 1.5, (s * .74, .42, 0), '#ffffff', (0, 0, -s * .4)) for s in (1, -1)]; FAR or [bx(p, .012, .19, .12, (s * .76, .42, -.62 + i * .25), '#e4452f', (0, 0, -s * .4), e=0) for s in (1, -1) for i in range(6)]; [beamlamp(p, x, .5, 1.16, .09) for x in (-.42, .42)]
def kbarrel(p):
    A, B, C = '#a86a38', '#8a5228', '#ffc93a'; frame(p, '#6b4526', .42, 1.1); post(p, 1.02); n = 12; T = lambda g: g.at((0, .88, 0), (H, 0, 0))
    for k in range(2): # staves: every other one darker; the lid left open where the driver sits
        V = []; F = []; Z = [-1.1, -.5, .5, 1.1]; R_ = [.54, .7, .7, .54]
        for i in range(n):
            if i % 2 != k or i in (0,): continue
            a, b = (i - .5) / n * 2 * pi, (i + .5) / n * 2 * pi
            for j in range(3): o = len(V); V += [(sin(a) * R_[j], .88 + cos(a) * R_[j], Z[j]), (sin(b) * R_[j], .88 + cos(b) * R_[j], Z[j]), (sin(b) * R_[j + 1], .88 + cos(b) * R_[j + 1], Z[j + 1]), (sin(a) * R_[j + 1], .88 + cos(a) * R_[j + 1], Z[j + 1])]; F.append((o, o + 1, o + 2, o + 3)[::-1])
        g = G(V, F, 1); p.a(shell(g, .04), A if k else B, 'card')
    bx(p, .34, .03, 1.0, (0, 1.55, .58), B, (.1, 0, 0)); [pfold(p, T(lathe([(r, z - .06), (r + .035, z - .06), (r + .035, z + .06), (r, z + .06)], seg=n)).at((0, .88, 0), (0, 0, pi / n)).at((0, -.88, 0)) if 0 else T(lathe([(r, z - .06), (r + .035, z - .06), (r + .035, z + .06), (r, z + .06)], seg=n)), C, 0) for r, z in ((.6, -.92), (.6, .92))]
    [disc(p, .52, '#c98a4e', (0, .88, e * 1.08), (0, 0 if e > 0 else pi, 0), 14, .03) for e in (1, -1)]; card(p, bkpuff(.2, 3, .08), '#fff8e8', (0, .96, 1.13), th=.03, border=0); card(p, rect(.2, .12, 0, -.24), '#fff8e8', (0, .98, 1.13), th=.03, border=0); [card(p, bkdisc(.055, 8), INKC, (x, .97, 1.16), th=.02, border=0) for x in (-.08, .08)]; [card(p, rect(.62, .055, 0, -.027), '#fff8e8', (0, .74, 1.115), (0, 0, a), .02, 0) for a in (.5, -.5)]
    pfold(p, lathe([(.34, -.05), (.46, -.05), (.46, .06), (.34, .06)], seg=12).at((0, 1.5, -.42)), C, .014); rl(p, .04, .04, 1.2, (0, 1.96, .66), (0, 0, 0), '#6b4526', 6, 0); rl(p, .028, .028, 1.16, (0, 2.24, .66), (0, 0, H), '#6b4526', 6, 0)
    card(p, [(-.52, 0), (.52, 0), (.56, .62), (-.56, .62)], '#fff8e8', (0, 1.62, .72), th=.03, border=0, warp=lambda x, y, z: (x, y, z + .2 * sin(min(1, max(0, y / .62)) * pi))); FAR or [card(p, rect(.13, .62, x, 0), '#e4452f', (0, 1.62, .735), th=.03, border=0, warp=lambda x, y, z: (x, y, z + .2 * sin(min(1, max(0, y / .62)) * pi))) for x in (-.36, 0, .36)]; card(p, [(0, 0), (-.36, .09), (0, .2)], INKC, (0, 2.38, .66), (0, H, 0), .02, .02)
    for s in (1, -1): rl(p, .12, .15, .78, (s * .76, 1.02, .5), (H - .06, 0, 0), '#4a5468', 9, .016); disc(p, .09, '#1f2430', (s * .76, 1.045, .9), (-.06, 0, 0), 10, 0); bx(p, .1, .16, .42, (s * .72, .86, .42), '#6b4526'); pfold(p, torus(.13, .035, (s * .7, 1.0, -.5), (0, H, 0), seg=10, m=4), '#e0c08a', 0)
    bx(p, .17, .22, .17, (0, 1.34, -1.06), C); [card(p, rect(.11, .15, 0, -.07), '#fff0b0', (sin(a) * .09, 1.34, -1.06 + cos(a) * .09), (0, a, 0), .015, 0, 'lamp') for a in (0, H, pi, -H)]; rl(p, .15, 0, .12, (0, 1.51, -1.06), (0, 0, 0), C, 4, 0)
def kjet(p):
    K1, K2, T_ = '#cf9d62', '#e6c08c', '#f7ead0'; frame(p, '#a87b52'); chair(p, .82, '#5fc0f0', .34); post(p, .7)
    for s in (1, -1): bx(p, .05, .5, 1.95, (s * .47, .74, -.08), K1); sheet(p, [(s * .49, .99, -.9), (s * .49, .99, -.1), (s * .68, 1.12, -.14), (s * .68, 1.12, -.86)][::s], K2, th=.03)
    bx(p, .9, .5, .05, (0, .74, -1.04), K1); bx(p, .94, .05, .66, (0, .99, .58), K1); bx(p, .9, .04, 1.9, (0, .5, -.08), K1); card(p, rect(.86, .26, 0, 0), '#c4ecfa', (0, 1.0, .3), (-.45, 0, 0), .025, .035, 'lamp')
    Q = lambda r, y, z: [(-r, y - r * .54, z), (r, y - r * .54, z), (r, y + r * .54, z), (-r, y + r * .54, z)]; pfold(p, G(Q(.47, .74, .9) + Q(.14, .74, 1.62), [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)], 1), K2, .024); [p.a(box0(.96 - k * .3, .51 - k * .16, .07, (0, .74, .95 + k * .3), b=0), T_, 'card') for k in (0, 1)]
    card(p, bkdisc(.12, 10), '#e4452f', (0, .74, 1.66), th=.06, border=.015); [card(p, [(-.03, 0), (.03, 0), (.075, .3), (0, .42), (-.075, .3)], c, (0, .74, 1.69), (0, .35, a), .02, .015) for a, c in ((0, '#fff8e8'), (2.094, '#ffc93a'), (4.188, '#5fc0f0'))]
    for s in (1, -1):
        w = [(s * .42, .72, .32), (s * 1.42, .8, -.08), (s * 1.42, .8, -.46), (s * .42, .72, -.56)]; sheet(p, w[::-s], K2, th=.06); u = lambda t, z: (s * (.42 + t), .755 + t * .08, z); sheet(p, [u(.62, .1), u(.82, .02), u(.82, -.46), u(.62, -.48)][::-s], '#e4452f', th=.02); FAR or p.a(star(.15, .02, (0, 0, 0), (H, 0, 0)).at(u(.3, -.14)).at((0, .02, 0)), '#3f8fe0', 'card')
        sheet(p, [(s * .42, .98, -.62), (s * .56, 1.62, -.98), (s * .56, 1.62, -1.24), (s * .42, .98, -1.08)][::s], '#3f8fe0', th=.045); rl(p, .15, .15, .52, (s * .84, .52, -.2), (H, 0, 0), '#dfe8f2', 10, .014); rl(p, .155, .155, .2, (s * .84, .52, -.12), (H, 0, 0), '#e4452f', 10, 0); disc(p, .11, INKC, (s * .84, .52, .065), (0, 0, 0), 10, 0)
        words(p, 'MOWGLI AIR', .13, (s * .5, .84, -.3), (0, s * H, 0), '#3f8fe0'); [disc(p, .065, '#c4ecfa', (s * .5, .62, -.7 + q * .2), (0, s * H, 0), 10, .014) for q in range(4)]; eye(p, .085, (s * .43, .92, .98), (0, s * H * .82, 0)); FAR or [card(p, [(-.05, 0), (.05, 0), (0, -.11)], '#ffffff', (s * (.42 - i * .07), .74 - i * .012, 1.02 + i * .14), (0, s * (H - .42), 0), .02, 0) for i in range(4)]
    number(p, 6, (0, 1.022, .68), (-H, 0, pi), .15)
def kskate(p):
    A, B = '#f573b0', '#ffb0d4'; frame(p, '#8a62d0'); post(p, .66); out = [(-1.12, .42), (1.18, .42), (1.4, .6), (1.36, .86), (1.05, 1.02), (.5, 1.08), (.24, 1.12)]; up = [(-.0, 1.2), (-.16, 1.2)]
    for s in (1, -1): flat(p, [(-1.12, .42), (1.18, .42), (1.4, .6), (1.36, .86), (1.05, 1.02), (.5, 1.1), (.12, 1.2), (-.2, 1.34), (-.72, 1.56), (-1.14, 1.56), (-1.18, 1.0)], A, s * .42, b=.05, th=.06, c2=B); card(p, bkstar(.24), '#ffd23a', (s * .462, .86, .1), (0, s * H, 0), .02, .025); [card(p, rect(.1, 1.0, 0, 0), '#ffffff', (s * .46, .44, z), (0, s * H, s * .28), .02, 0) for z in (-.98, -.8)]
    top = [(1.4, .6), (1.36, .86), (1.05, 1.02), (.5, 1.1), (.22, 1.16)]; [sheet(p, [(-.42, a[1], a[0]), (.42, a[1], a[0]), (.42, b[1], b[0]), (-.42, b[1], b[0])], B, th=.04) for a, b in zip(top, top[1:])]; bx(p, .84, 1.1, .06, (0, 1.0, -1.15), A); bx(p, .84, .34, .06, (0, .6, 1.3), B, (-.5, 0, 0)); bx(p, .98, .12, 2.6, (0, .42, .08), '#ffffff'); FAR or [bx(p, .985, .05, .1, (0, .42, -1.0 + i * .3), '#3f8fe0', e=0) for i in range(8)]
    [sheet(p, [(e * .3, 1.06 + .02 + i * .03, .82 - i * .16), (e * .3, 1.08 + .03 + i * .03, .74 - i * .16), (-e * .3, 1.09 + .03 + i * .03, .62 - i * .16), (-e * .3, 1.07 + .02 + i * .03, .7 - i * .16)][::e], '#ffffff', th=.025) for i in range(3) for e in (1, -1)]; card(p, [(-.3, 0), (.3, 0), (.36, .5), (0, .62), (-.36, .5)], '#ffffff', (0, 1.12, .22), (-.55, 0, 0), .05, .04, c2=B); [card(p, oval(.13, .09, 10, e * .14, 0), '#ffd23a', (0, 1.36, .5), (-.4, 0, e * .3), .03, .016) for e in (1, -1)]
    chair(p, .78, '#8a62d0', .1); rl(p, .13, .15, .16, (0, .3, 1.42), (H - .5, 0, 0), '#e4452f', 9, .014); number(p, 7, (0, 1.2, -1.2), (0, pi, 0), .17); [beamlamp(p, x, .68, 1.44, .08) for x in (-.26, .26)]
def ktaco(p):
    A, B = '#ffc93a', '#ffdf80'; frame(p, '#e4452f'); chair(p, .85, '#4fae5a', .3); post(p, .74); arc = [(cos(t) * 1.26, .34 + sin(t) * 1.02) for t in np.linspace(0, pi, 9 if FAR else 17)]
    for s in (1, -1):
        q = lambda pts, c, x, b, th=.05, c2=None: p.a(plate(pts, th, (0, 0, 0), (0, 0, 0), 0).at((s * x, 0, 0), (0, -H, 0)).warp(lambda X, Y, Z: (X + s * (Y - .34) * .2, Y, Z)), c, 'card', c2); q(arc, EDGE, .42, 0, .05); q([(x * .955, .34 + (y - .34) * .95 + .015) for x, y in arc], A, .42, 0, .075, B)
        FAR or [q(bkdisc(.05 + .02 * (i % 3), 7, x, y), '#e89a22', .42, 0, .09) for i, (x, y) in enumerate(((-.8, .6), (-.4, .9), (.1, .62), (.5, .95), (.85, .6), (-.05, 1.16), (-.62, .46), (.36, .44)))]
        wav = lambda k, R0, n: [(cos(t) * (R0 + .055 * (i % 2)), .34 + sin(t) * (R0 * .82 + .05 * (i % 2))) for i, t in enumerate(np.linspace(.1, pi - .1, n))]; q(wav(0, 1.3, 25), '#6fc04a', .33, 0, .035, '#a4e06a'); q(wav(1, 1.22, 19), '#8a4a2a', .23, 0, .05); q(wav(0, 1.3, 21), '#a4e06a', .15, 0, .035)
        [p.a(plate(bkdisc(.15, 12), .035, (0, 0, 0), b=0).at((s * .46, .34 + sin(t) * 1.08, -cos(t) * -1.26), (0, -H, 0)), '#f0503a', 'card') for t in (.5, 1.0, 2.2, 2.7)]; [bx(p, .025, .05, .3, (s * (.38 + .04 * (i % 2)), .42 + sin(t) * 1.06, cos(t) * 1.24), '#ffe27a', (t * 1.3, 0, .2), e=0) for i, t in enumerate((.35, .75, 1.2, 1.95, 2.45, 2.85))]
    [eye(p, .15, (x * 1.5, 1.0, 1.32), (0, x * 1.4, 0), (0, .1)) for x in (-.17, .17)]; card(p, [(-.17, .06), (0, 0), (.17, .06), (0, -.09)], '#8a2a1c', (0, .74, 1.3), th=.04, border=.014); bx(p, .9, .1, .1, (0, .42, 1.2), '#e4452f'); [beamlamp(p, x, .5, 1.24, .08) for x in (-.4, .4)]; number(p, 8, (0, .72, -1.22), (0, pi, 0), .17); [bx(p, .05, .5, .05, (s * .4, .58, -1.12), '#4fae5a', e=.01) for s in (1, -1)]
def ktruck(p):
    A, W = '#e4362a', '#fff8e8'; frame(p, '#39455c'); chair(p, .84, '#39455c', .3); post(p, .72); bx(p, 1.14, .36, 2.1, (0, .5, -.02), A); bx(p, .96, .36, .78, (0, .84, .76), A); [sheet(p, [(s * .48, 1.02, 1.15), (s * .48, 1.02, .37), (0, 1.1, .37), (0, 1.1, 1.15)][::s], '#ff5a48', th=.03) for s in (1, -1)]; bx(p, 1.0, .06, .06, (0, 1.05, .36), W)
    [bx(p, .05, .5, .05, (s * .47, 1.26, .3), W, (-.2, 0, 0), e=.01) for s in (1, -1)]; bx(p, 1.0, .05, .05, (0, 1.5, .25), W, e=.01); card(p, rect(.88, .4, 0, 0), '#c4ecfa', (0, 1.06, .33), (-.2, 0, 0), .015, 0, 'lamp'); [bx(p, .05, .42, 1.3, (s * .55, .86, -.45), A) for s in (1, -1)]; bx(p, 1.1, .42, .05, (0, .86, -1.08), A); bx(p, 1.12, .05, .05, (0, 1.09, -1.08), W, e=0)
    for s in (1, -1): # ladders, each cut from one strip
        [bx(p, .035, .055, 1.5, (s * .62, y, -.36), W, e=0) for y in (.84, 1.1)]; [bx(p, .03, .26, .05, (s * .62, .97, -1.0 + i * .21), W, e=0) for i in range(7)]; bx(p, .012, .09, 1.96, (s * .578, .44, -.02), '#ffc93a', e=0); number(p, 5, (s * .5, .84, .78), (0, s * H, 0), .15); card(p, [(-.4 + .4 * cos(t), .3 * sin(t)) for t in np.linspace(0, pi, 9)], W, (s * .6, .42, .86 + s * .4), (0, s * H, 0), .03, .03) if 0 else None
    bx(p, .8, .34, .03, (0, .74, 1.17), '#dfe8f2'); FAR or [bx(p, .7, .03, .02, (0, .64 + i * .07, 1.19), '#7f8ca0', e=0) for i in range(4)]; bx(p, 1.16, .13, .12, (0, .42, 1.2), '#dfe8f2'); [beamlamp(p, x, .84, 1.2, .1) for x in (-.36, .36)]; [bx(p, .16, .13, .16, (x, 1.6, .24), c, e=.012) for x, c in ((-.3, '#5fa8ff'), (.3, '#ff7a5a'))]; [card(p, rect(.12, .09, 0, -.045), c, (x, 1.6, .33), th=.01, border=0, surf='lamp') for x, c in ((-.3, '#a8d4ff'), (.3, '#ffb09a'))]
    pfold(p, lathe([(0, .08), (.17, 0), (.1, .16), (0, .2)], seg=9).at((0, 1.12, .9)), '#ffc93a', .01); [disc(p, .22, c, (x, 1.06, -1.0), (0, H, 0), 14) for x, c in ((-.24, A), (.24, A))]; [disc(p, .15, '#f0d8a0', (-.18 + i * .09, 1.06, -1.0), (0, H, 0), 12, 0, th=.06) for i in range(5)]; words(p, 'RESCUE', .15, (0, .8, -1.115), (0, pi, 0), W)
def ksub(p):
    A, B, C = '#ffc62a', '#ffe07a', '#e4553c'; frame(p, '#3f8fa8', .36, .8); post(p, .66); y = .74; n = 10; P_ = [(-1.22, .12), (-.8, .4), (-.25, .56), (.55, .56), (1.0, .42), (1.3, .16)]
    for k in range(2):
        V = []; F = []
        for i in range(n):
            if i % 2 != k: continue
            a, b = (i - .5) / n * 2 * pi, (i + .5) / n * 2 * pi
            for j in range(5):
                if i == 0 and j in (1, 2): continue
                (z0, r0), (z1, r1) = P_[j], P_[j + 1]; o = len(V); V += [(sin(a) * r0, y + cos(a) * r0, z0), (sin(b) * r0, y + cos(b) * r0, z0), (sin(b) * r1, y + cos(b) * r1, z1), (sin(a) * r1, y + cos(a) * r1, z1)]; F.append((o + 3, o + 2, o + 1, o))
        p.a(shell(G(V, F, 1), .035), B if k else A, 'card')
    [pfold(p, lathe([(r, -.045), (r + .035, -.045), (r + .035, .045), (r, .045)], seg=n).at((0, 0, 0), (0, pi / n, 0)).at((0, y, z), (H, 0, 0)), C, 0) for z, r in ((-.24, .57), (.56, .57))]; [disc(p, r, A, (0, y, z), (0, 0 if z > 0 else pi, 0), 10, .02) for z, r in ((1.31, .17), (-1.23, .13))]
    pfold(p, lathe([(.36, 0), (.44, 0), (.42, .13), (.35, .13)], seg=10).at((0, 1.2, -.42)), C, .014); rl(p, .24, .2, .3, (0, 1.34, .42), (0, 0, 0), A, 9, .018); bx(p, .1, .5, .1, (.06, 1.72, .42), C); bx(p, .1, .1, .3, (.06, 1.98, .5), C); disc(p, .055, '#c4ecfa', (.06, 1.98, .665), (0, 0, 0), 10, .012)
    for s in (1, -1): [(disc(p, .15, C, (s * r, y + .12, z), (0, s * H, 0), 12, .02), card(p, bkdisc(.095, 12), '#c4ecfa', (s * (r + .02), y + .12, z), (0, s * H, 0), .03, 0, 'lamp')) for z, r in ((.7, .5), (.22, .555))]; sheet(p, [(s * .5, y - .04, .8), (s * .92, y - .14, .62), (s * .92, y - .14, .36), (s * .5, y - .04, .36)][::-s], C, th=.045); sheet(p, [(s * .25, y, -.72), (s * .66, y, -.98), (s * .66, y, -1.24), (s * .2, y, -1.12)][::-s], C, th=.045); beamlamp(p, s * .28, y - .02, 1.24, .09)
    flat(p, [(-.7, .3), (-1.0, .62), (-1.26, .62), (-1.14, .1)], C, 0, y); [card(p, [(-.05, 0), (.05, 0), (.13, .3), (0, .4), (-.13, .3)], '#dfa62a', (0, y, -1.3), (0, .4, a), .03, .016) for a in np.arange(0, 6.2, H)]; disc(p, .08, C, (0, y, -1.34), (0, pi, 0), 10, .012); number(p, 9, (0, y + .48, .86), (-.95, 0, 0), .14)
def kmine(p):
    A, B, C = '#a8733f', '#8a5a2f', '#7f8ca0'; frame(p, '#39455c', .42, 1.0); chair(p, .84, '#e4452f', .3); post(p, .72)
    for s in (1, -1):
        q = lambda y0, y1, c: sheet(p, [(s * (.5 + (y0 - .4) * .28), y0, -1.0 - (y0 - .4) * .2), (s * (.5 + (y0 - .4) * .28), y0, 1.0 + (y0 - .4) * .2), (s * (.5 + (y1 - .4) * .28), y1, 1.0 + (y1 - .4) * .2), (s * (.5 + (y1 - .4) * .28), y1, -1.0 - (y1 - .4) * .2)][::-s], c, th=.05); [q(.4 + i * .17, .56 + i * .17, (A, B)[i % 2]) for i in range(4)]; [card(p, rect(.12, .72, 0, 0), C, (s * .53, .38, z), (0, s * H, 0), .05, .02, warp=None) for z in (-.8, 0, .8)]
    for e in (1, -1): q = lambda y0, y1, c: sheet(p, [(-(.5 + (y0 - .4) * .28), y0, e * (1.0 + (y0 - .4) * .2)), (.5 + (y0 - .4) * .28, y0, e * (1.0 + (y0 - .4) * .2)), (.5 + (y1 - .4) * .28, y1, e * (1.0 + (y1 - .4) * .2)), (-(.5 + (y1 - .4) * .28), y1, e * (1.0 + (y1 - .4) * .2))][::e], c, th=.05); [q(.4 + i * .17, .56 + i * .17, (A, B)[i % 2]) for i in range(4)]
    r = RS(4); [bkgem(p, .17 + .1 * r.rand(), (-.42 + .84 * r.rand(), 1.0 + .22 * r.rand(), .42 + .55 * r.rand()), ('#ffd23a', '#ffb02e', '#fff0a0')[i % 3], 'foil') for i in range(6 if FAR else 14)]; bx(p, .16, .2, .16, (0, 1.36, 1.02), '#ffc93a'); card(p, rect(.11, .14, 0, -.07), '#fff0b0', (0, 1.36, 1.11), th=.015, border=0, surf='lamp'); number(p, 11, (0, .72, 1.12), (0, 0, 0), .19); [beamlamp(p, x, .52, 1.1, .08) for x in (-.36, .36)]
def kufo(p):
    A, B, C = '#8a5cf0', '#b79bff', '#7dffb0'; frame(p, '#39455c'); chair(p, .86, C, .32); post(p, .74); n = 14
    pfold(p, lathe([(0, .3), (.46, .34), (1.08, .66), (1.08, .74), (.56, .98), (.5, .98), (.44, .7), (0, .7)], seg=n).at(sc=(.94, 1, 1.16)), A, .024, B); [disc(p, .1, ('#ffe27a', '#ff8ab8', '#7dffb0', '#7fd8ff')[i % 4], (sin(a) * .84 * .94, .86, cos(a) * .84 * 1.16), (-.98, a, 0), 10, .02) for i, a in enumerate(np.arange(0, 6.2, 2 * pi / 12))]; [card(p, [(-.12, 0), (.12, 0), (0, .3)], C, (sin(a) * 1.0, .72, cos(a) * 1.24), (.5, a, 0), .03, .02) for a in (.785, 2.356, 3.927, 5.498)]
    [(rl(p, .02, .02, .5, (x, 1.18, .72), (0, 0, -x * .8), '#dfe8f2', 5, 0), bkgem(p, .1, (x * 1.55, 1.44, .72), '#ffd23a', 'foil')) for x in (-.24, .24)]; number(p, 12, (0, .6, 1.12), (.55, 0, 0), .15); [beamlamp(p, x, .62, 1.2, .08) for x in (-.36, .36)]

# ------------------------------------------------------------ wheels: a strip of card bent into a ring, and a printed disc on either side
def wring(p, r, w, tread, face, n=16, notch=0, lip=.03):
    n = 10 if FAR else n; pfold(p, lathe([(0, -w / 2), (r, -w / 2), (r, w / 2), (0, w / 2)], seg=n).at((0, 0, 0), (0, 0, H)), tread, .018)
    if notch and not FAR: [bx(p, w * 1.02, .035, .07, (0, 0, 0), notch, e=0).l.__setitem__(-1, (p.l[-1][0].at((0, r * .985, 0)).at((0, 0, 0), (a, 0, 0)), *p.l[-1][1:])) for a in np.arange(0, 6.2, 2 * pi / n)]
    return [(s, lambda q, c, x=0, surf='card', s=s: p.a(plate(q, .025, (0, 0, 0), b=0).at((s * (w / 2 + .012 + x), 0, 0), (0, s * H, 0)), c, surf)) for s in (1, -1)]
def pwheel(kind, r):
    p = P2(); D = '#ffffff'
    if kind in ('sport', 'truck'):
        for s, f in wring(p, r, .3, '#4a5468', 0, notch='#2f3848'): f(bkdisc(r * .97, 16), EDGE); f(bkdisc(r * .9, 16), '#4a5468', .008); f(bkdisc(r * .62, 14), EDGE, .016); f(bkdisc(r * .55, 14), D, .024, 'dye'); [f([(cos(a + d) * q, sin(a + d) * q) for q, d in ((r * .2, -.5), (r * .5, -.24), (r * .5, .24), (r * .2, .5))], '#fff8e8', .032) for a in np.arange(0, 6.2, 2 * pi / (5 if kind == 'sport' else 7))]; f(bkdisc(r * .14, 8), '#ffc93a', .04)
    elif kind == 'wood':
        for s, f in wring(p, r, .28, '#a8733f', 0): f(bkdisc(r * .98, 18), EDGE); f(bkdisc(r * .92, 18), '#a8733f', .008); f(bkdisc(r * .72, 16), '#6b4526', .014); [f([(cos(a) * r * .7 - sin(a) * e, sin(a) * r * .7 + cos(a) * e) for e in (-.035, .035)] + [(-cos(a) * r * .7 - sin(a) * e, -sin(a) * r * .7 + cos(a) * e) for e in (.035, -.035)], D, .022 + .004 * i, 'dye') for i, a in enumerate((0, pi / 4, H, 3 * pi / 4))]; f(bkdisc(r * .2, 9), '#ffc93a', .044)
    elif kind == 'skate':
        for s, f in wring(p, r, .3, '#fff8e8', 0): f(bkdisc(r * .98, 16), EDGE); f(bkdisc(r * .9, 16), D, .008, 'dye'); f(bkdisc(r * .5, 12), '#fff8e8', .016); f(bkstar(r * .4), '#ffc93a', .024)
    elif kind == 'donut':
        r = .36
        for s, f in wring(p, r, .26, '#e0a45a', 0): f(bkdisc(r * .98, 16), '#e0a45a'); f(bkpuff(r * .9, 9, .1, 1, 1, 27), '#ff8ac4', .01); [f([(cos(i * 2.4) * q - sin(i) * .03, sin(i * 2.4) * q + cos(i) * .03), (cos(i * 2.4) * q + sin(i) * .03, sin(i * 2.4) * q - cos(i) * .03), (cos(i * 2.4) * q + sin(i) * .03 + .018, sin(i * 2.4) * q - cos(i) * .03 + .012), (cos(i * 2.4) * q - sin(i) * .03 + .018, sin(i * 2.4) * q + cos(i) * .03 + .012)], ('#ffffff', '#ffe27a', '#7fd8ff', '#7dffb0')[i % 4], .02) for i in range(0 if FAR else 14) for q in (.2 + .02 * (i % 5),)]; f(bkdisc(r * .34, 10), EDGE, .022); f(bkdisc(r * .26, 10), D, .03, 'dye')
    elif kind == 'paw':
        r = .36
        for s, f in wring(p, r, .28, '#8a62d0', 0, notch='#b79bff'): f(bkdisc(r * .98, 16), EDGE); f(bkdisc(r * .92, 16), '#8a62d0', .008); f(oval(.13, .1, 12, 0, -.06), '#ffb0d4', .018); [f(oval(.05, .06, 9, x, y), '#ffb0d4', .018) for x, y in ((-.15, .08), (-.055, .16), (.055, .16), (.15, .08))]; f(bkdisc(.045, 8), D, .03, 'dye')
    elif kind == 'vinyl':
        r = .36; f0 = [wring(p, r, .1, '#2b3040', 0) for _ in (0,)][0]
        for s, f in f0: f(bkdisc(r * .985, 20), '#2b3040'); [f(bkdisc(r * q, 18), c, .006 + i * .005) for i, (q, c) in enumerate(((.86, '#4a5468'), (.82, '#2b3040'), (.7, '#4a5468'), (.66, '#2b3040')))]; f(bkdisc(r * .42, 14), D, .03, 'dye'); f(bkdisc(r * .1, 8), EDGE, .038)
    elif kind == 'cutter':
        r = .36
        for s, f in wring(p, r, .12, '#dfe8f2', 0): f(bkstar(r * 1.04, .86, 12), '#dfe8f2'); f(bkdisc(r * .72, 16), '#f7fafd', .01); [f(bkdisc(.035, 8, cos(a) * .19, sin(a) * .19), '#7f8ca0', .018) for a in np.arange(0, 6.2, 1.047)]; f(bkdisc(r * .3, 10), D, .024, 'dye')
    else:
        r = .36
        for s, f in wring(p, r, .28, '#ffb02e', 0): f(bkdisc(r * .98, 16), EDGE); f(bkdisc(r * .92, 16), '#ffd24a', .008); [f(bkdisc(q, 9, x, y), '#e8961e', .016) for x, y, q in ((-.15, .1, .06), (.12, .17, .045), (.17, -.08, .065), (-.06, -.19, .05), (-.2, -.08, .035))]; f(bkdisc(r * .24, 10), D, .02, 'dye')
    return p
PK = dict(cart=kcart, coop=kcoop, tub=ktub, dog=kdog, barrel=kbarrel, jet=kjet, skate=kskate, taco=ktaco, truck=ktruck, sub=ksub, mine=kmine, ufo=kufo)
def pk_kart(f): return lambda v, far: (lambda p: (f(p), p)[1])(P2())
J.update({f'pk.{n}': (pk_kart(f), 1) for n, f in PK.items()}); J.update({f'pk.w_{k}': ((lambda k, r: lambda v, far: pwheel(k, r))(k, r), 1) for k, r in (('sport', .36), ('truck', .36), ('skate', .36), ('wood', .42), ('donut', .36), ('paw', .36), ('vinyl', .36), ('cutter', .36), ('cheese', .36))})
J['pk.cushion'] = (lambda v, far: (lambda p: (bx(p, .7, .2, .64, (0, -.15, 0), '#e4452f'), bx(p, .66, .2, .6, (0, -.36, 0), '#ffc93a'), p)[2])(P2()), 1)

# ------------------------------------------------------------ small things: the real shapes, flattened into facets
def facets(g, tris):
    g = modded(g, ('WELD', dict(merge_threshold=.004)), ('TRIANGULATE', {})); n = len(g.f)
    if n > tris: g = modded(g, ('DECIMATE', dict(ratio=tris / n)))
    g = modded(g, ('DECIMATE', dict(decimate_type='DISSOLVE', angle_limit=.3))); g.sharp = 1; return g
def bright(c, k=.16): c = np.array(c); return np.clip(c + (1 - c) * k * .35 + .012, 0, 1)
def craft(src, dense=80, small=.05, edge=.012, most=90):
    p = P2(); S = {k: SURF[k][0] / 255 for k in ('card', 'lamp', 'dye', 'foil')}
    for g, col, fin, tint, c2, ax in src.l:
        big = np.ptp(g.v, axis=0).max()
        if big < small: continue
        T = g.v; A = sum(np.linalg.norm(np.cross(T[f[k]] - T[f[0]], T[f[k + 1]] - T[f[0]])) / 2 for f in g.f for k in range(1, len(f) - 1)); h = facets(g, max(6, int(max(8, min(most, A * dense + 6))) // (3 if FAR else 1)))
        if not h.f: continue
        metal, glow = fin[1] > .5, fin[2] > .5; s, f = (S['lamp'], 'cloth') if glow else (S['dye'], 'cloth') if tint else (S['foil'], 'steel') if metal and col[0] > col[2] * 1.6 else (S['card'], 'cloth')
        c = lin('#ffffff') if tint else bright(np.array(col) * .9 + .08 if metal and s == S['card'] else col); p.add(h, '#ffffff', f, s, None, ax); q = p.l[-1]; p.l[-1] = (q[0], c, q[2], q[3], None if c2 is None or tint else bright(c2), q[5])
        if not FAR and big > .2 and not glow:
            e = edges(h, edge, .05, .5)
            if e: p.a(e, EDGE, 'card')
    return p
J.update({f'pk.{n}': ((lambda f: lambda v, far: craft(f()))(f), 1) for d in (KP.ENGINES, KP.EXTRAS) for n, f in d.items()})

# ------------------------------------------------------------ what you throw, drop and carry: hinged in the same places as items.py
def bend_(p, w0, pts, col, c2=None, th=.035, b=.03): # a strip creased where its points are: (distance across, place)
    for (wa, a), (wb, c) in zip(pts, pts[1:]): sheet(p, [(-wa, a[1], a[2]), (-wb, c[1], c[2]), (wb, c[1], c[2]), (wa, a[1], a[2])], col, th=th); c2 and sheet(p, [(-wa * .7, a[1] - th * .8, a[2]), (-wb * .7, c[1] - th * .8, c[2]), (wb * .7, c[1] - th * .8, c[2]), (wa * .7, a[1] - th * .8, a[2])], c2, th=.01, rim=False)
    return p
def crumple(p, r, col, c2, seed, n=2, k=.1): # a sheet of paper screwed up into a ball
    q = RS(seed); g = ball0(r, seg=8 if FAR else 11); g = G([v * (1 - k + 2 * k * q.rand()) for v in g.v], g.f, 1); return pfold(p, modded(g, ('TRIANGULATE', {})), col, r * .022, c2, turn=.62)
def pibanana(v, far):
    p = P2()
    if v == 1: return bend_(p, 0, [(.2, (0, 0, 0)), (.3, (0, .02, .42)), (.24, (0, -.4, .84)), (.03, (0, -.86, 1.24))], '#ffd23a', '#fff6cf', .05)
    pfold(p, lathe([(0, .26), (.25, .28), (.37, .8), (.29, 1.32), (.13, 1.72), (0, 1.74)], seg=7), '#ffd23a', .02, '#ffe98a'); bx(p, .15, .3, .15, (.03, 1.84, .02), '#8a5a2a', (0, 0, -.2), e=.012); card(p, [(-.16, .06), (0, 0), (.16, .06), (0, -.07)], INKC, (0, 1.0, .37), th=.03, border=0); [card(p, oval(.06, .035, 8), '#ff9a5a', (e * .24, 1.12, .29), (0, e * .7, 0), .02, 0) for e in (-1, 1)]; [card(p, rect(.17, .045, 0, 0), '#8a5a2a', (e * .13, 1.44, .3), (0, 0, -e * .35), .03, 0) for e in (-1, 1)]; return p
def pimissile(v, far):
    p = P2()
    if v == 1: [p.a(plate([(.42, -.3), (.98, -1.0), (1.02, -1.42), (.42, -.95)], .05, (0, 0, 0), (H, 0, 0), 0).at((0, 0, 0), (0, 0, i * H)), '#ffc93a', 'card') or p.a(plate([(.44, -.3), (1.03, -1.0), (1.07, -1.47), (.42, -1.0)], .035, (0, 0, 0), (H, 0, 0), 0).at((0, 0, 0), (0, 0, i * H)), EDGE, 'card') for i in range(4)]; return p
    n = 8; rl(p, .5, .55, 1.95, (0, 0, .02), (H, 0, 0), '#fff8e8', n, .03); rl(p, .55, 0, .74, (0, 0, 1.36), (H, 0, 0), '#e4452f', n, .03, '#ff8468'); p.a(lathe([(.54, -.3), (.575, -.3), (.575, .0), (.54, .0)], seg=n).at((0, 0, 0), (H, 0, 0)), '#e4452f', 'card'); p.a(lathe([(.54, .1), (.575, .1), (.575, .2), (.54, .2)], seg=n).at((0, 0, 0), (H, 0, 0)), '#ffc93a', 'card')
    [card(p, bkstar(q, .5, 7), c, (0, 0, -1.0 - .05 * i), (0, 0, i * .4), .03, 0, 'lamp') for i, (q, c) in enumerate(((.52, '#ff8a3a'), (.3, '#ffe27a')))]; [card(p, rect(.36, .08, 0, 0), INKC, (e * .32, .46, .7), (-.3, e * .3, e * .45), .03, 0) for e in (-1, 1)]; card(p, [(-.42, .05), (.42, .05), (.3, -.17), (-.3, -.17)], INKC, (0, -.12, .985), (0, 0, 0), .04, 0, warp=lambda x, y, z: (x * 1.1, y, z - x * x * 1.0)); return p if far else p.a([box0(.09, .11, .04, (x, -.13, 1.0 - x * x * 1.0), (0, 0, 0), 0) for x in (-.26, -.09, .09, .26)], '#ffffff', 'card')
def pihen(v, far):
    p = P2(); W = '#ffffff'
    if v == 1: [card(p, [(0, -.16 + k * .02), (.5 + .1 * k, -.32 - .1 * k), (.86 - .1 * k, -.3 + .2 * k), (.5, .1), (0, .22)], (W, '#ffe9c8')[k % 2], (0, .03 * k, 0), (H, 0, 0), .03, .03) for k in range(3)]; return p
    if v == 2:
        rl(p, .46, .3, .62, (0, .1, -.02), (.18, 0, 0), W, 7, .02); pfold(p, lathe([(0, -.36), (.3, -.26), (.38, 0), (.3, .26), (0, .36)], seg=8).at((0, .46, .14)), W, .018); [card(p, bkpuff(.17, 5, .1), '#e4452f', (0, .84 - .04 * i, .3 - i * .18), (0, H, 0), .07, .02) for i in range(3)]; [card(p, oval(.09, .16, 9), '#e4452f', (e * .1, .12, .53), (0, e * .3, 0), .03, .016) for e in (-1, 1)]
        sheet(p, [(-.16, .46, .44), (.16, .46, .44), (0, .4, .9)], '#ffb02e', th=.03); sheet(p, [(.15, .34, .44), (-.15, .34, .44), (0, .38, .88)], '#ff8a2e', th=.03); [card(p, rect(.3, .08, 0, 0), '#e4452f', (e * .2, .74, .48), (0, 0, -e * .45), .04, 0) for e in (-1, 1)]; return p
    if v == 3: bx(p, .09, .5, .05, (0, -.2, 0), '#ffb02e', e=0); return card(p, [(-.05, -.1), (.05, -.1), (.22, .3), (.05, .16), (0, .34), (-.05, .16), (-.22, .3)], '#ffb02e', (0, -.5, 0), (H, 0, 0), .04, .016)
    pfold(p, lathe([(0, -.86), (.42, -.7), (.74, -.1), (.66, .45), (.3, .82), (0, .86)], seg=8).at((0, 1.0, 0), (H, 0, 0)), W, .024, '#fff3dc'); [card(p, [(-.12, 0), (.12, 0), (.2, .55), (0, .9), (-.2, .55)], ('#ffe0a8', '#ffffff')[i % 2], (x * .22, 1.3, -.8), (-.8, x * .3, -x * .4), .035, .03) for i, x in enumerate((-2, -1, 0, 1, 2))]; [card(p, bkpuff(.3, 5, .12), '#ffe9c8', (sin(a) * .7, 1.05, cos(a) * .2 + .1), (-.1, a, 0), .03, .02) for a in (H, -H)]; return p
def pipotato(v, far):
    p = P2()
    if v == 1: bx(p, .44, .09, .06, (-.24, .1, .06), '#c98a4e', (0, 0, -.5), e=.01); card(p, bkpuff(.18, 5, .14), '#ffffff', (-.46, .36, .12), th=.08, border=.02); return p
    if v == 2: bx(p, .11, .36, .06, (0, -.12, 0), '#c98a4e', e=.01); return bx(p, .26, .16, .42, (0, -.38, .07), '#e4452f', e=.018)
    q = RS(8); g = lathe([(0, -.92), (.5, -.76), (.82, -.2), (.76, .4), (.44, .84), (0, .92)], seg=8); pfold(p, G([(x * (1 + .1 * q.rand()), y, z * .93 * (1 + .1 * q.rand())) for x, y, z in g.v], g.f, 1), '#d99a5a', .026, '#f0c088'); rl(p, .3, .26, .2, (0, .96, 0), (0, 0, 0), '#4a5468', 8, .018); bx(p, .06, .3, .02, (.05, 1.2, 0), '#fff8e8', (0, 0, -.3), e=0); bx(p, .06, .26, .02, (.19, 1.42, 0), '#fff8e8', (0, 0, -.7), e=0); card(p, bkstar(.17, .5, 6), '#ffc93a', (.3, 1.56, 0), th=.04, border=0, surf='lamp')
    [card(p, rect(.46, .12, 0, 0), '#6b3a1a', (e * .3, .48, .77), (-.15, 0, e * .42), .06, 0) for e in (-1, 1)]; card(p, oval(.36, .19, 12), '#5a1a14', (0, -.24, .84), th=.03, border=0); [card(p, rect(.12, .11, x, 0), '#ffffff', (0, -.19, .86), th=.03, border=0) for x in (-.21, -.07, .07, .21)]; [card(p, bkdisc(.12, 9), '#ff8468', (e * .56, -.06, .64), (0, e * .6, 0), .02, 0) for e in (-1, 1)]; return p
def pisheep(v, far):
    p = P2(); D = '#3a3648'
    if v == 1: bx(p, .15, .6, .1, (0, -.26, 0), D, e=.012); return bx(p, .22, .14, .26, (0, -.62, .04), '#231f2e', e=.012)
    if v == 3: return card(p, [(0, .1), (-.24, .14), (-.46, -.12), (-.26, -.16), (0, -.1)], D, (0, 0, 0), th=.05, border=.02)
    if v == 2: bx(p, .58, .62, .5, (0, .12, .2), D, e=.02); bx(p, .42, .36, .34, (0, -.02, .58), '#57526a', e=.018); [card(p, bkpuff(.34 - .05 * i, 6, .16), '#ffffff', (0, .5, .02 + .14 * i), th=.05, border=.024) for i in range(3)]; [card(p, oval(.05, .035, 7), '#14121c', (e * .09, .06, .77), th=.02, border=0) for e in (-1, 1)]; [card(p, bkpuff(.2, 4, .12), '#e8d4a0', (e * .42, .3, -.02), (0, e * H, 0), .06, .02) for e in (-1, 1)]; return card(p, [(-.12, .02), (0, -.04), (.12, .02), (0, -.09)], '#ff9ab0', (0, -.1, .77), th=.02, border=0)
    [card(p, bkpuff(q, 8, .13, 1, .92, 32), ('#ffffff', '#f0ece2')[i % 2], (0, 1.26, z), th=.16, border=.05) for i, (z, q) in enumerate(((-.92, .5), (-.6, .76), (-.28, .88), (.06, .92), (.4, .86), (.7, .66)))]; card(p, bkpuff(.2, 5, .14), '#ffffff', (0, 1.42, -1.14), th=.08, border=.02); pfold(p, lathe([(.42, -.07), (.52, -.07), (.52, .07), (.42, .07)], seg=10).at((0, 1.38, .84), (H - .5, 0, 0)), '#e4452f', .012); return bkgem(p, .17, (0, .95, 1.1), '#ffd23a', 'foil')
def pibee(v, far):
    p = P2()
    if v == 1: return card(p, oval(.42, .26, 12, .4, 0), '#e8f8ff', (0, 0, -.05), (H, 0, 0), .025, .03, 'lamp')
    n = 8; Q = [(-.7, .02, '#3a3040'), (-.5, .26, '#ffc93a'), (-.24, .42, '#3a3040'), (.04, .45, '#ffc93a'), (.3, .38, '#3a3040')]
    for (z0, r0, c), (z1, r1, _) in zip(Q, Q[1:] + [(.44, .3, 0)]): p.a(lathe([(0, z0), (r0, z0), (r1, z1), (0, z1)], seg=n).at((0, 0, 0), (H, 0, 0)), c, 'card')
    pfold(p, lathe([(0, -.3), (.26, -.2), (.32, .06), (.18, .28), (0, .3)], seg=8).at((0, .1, .6), (H, 0, 0)), '#ffc93a', .016); [(bx(p, .03, .3, .03, (e * .13, .46, .74), '#3a3040', (.3, 0, -e * .3), e=0), disc(p, .06, '#3a3040', (e * .18, .62, .8), (0, 0, 0), 8, 0)) for e in (-1, 1)]; return p
def picoin(v, far): p = P2(); card(p, bkdisc(.5, 18), '#ffc93a', th=.09, border=.05, c2='#ffe27a'); [card(p, bkstar(.27), '#fff3c0', (0, 0, e * .085), (0, 0 if e > 0 else pi, 0), .02, 0) for e in (1, -1)]; return p
def pieye(v, far): p = P2(); card(p, bkdisc(1, 16), '#ffffff', (0, 0, .25), th=.16, border=0); card(p, bkdisc(1.08, 16), INKC, (0, 0, .2), th=.12, border=0); card(p, bkdisc(.52, 12), INKC, (0, 0, .36), th=.1, border=0); return card(p, bkdisc(.17, 8), '#ffffff', (.2, .24, .43), th=.06, border=0)
def pihat(v, far): p = P2(); pfold(p, lathe([(0, .04), (1.06, .04), (1.06, .12), (.6, .12), (.62, 1.3), (0, 1.3)], seg=12), '#3a3052', .03); p.a(lathe([(.6, .18), (.64, .18), (.645, .46), (.6, .46)], seg=12), '#ff5fa0', 'card'); card(p, bkstar(.26), '#ffd23a', (0, .74, .64), th=.05, border=.03); return rl(p, .05, .05, 1.9, (-.05, .9, .7), (0, 0, -.6), '#fff8e8', 6, 0)
def pibit(v, far): p = P2(); c = ['#ff8a3a', '#fff8e8', '#5fc0f0'][v]; sheet(p, [(-.3, 0, -.2), (.28, .05, -.25), (.1, .0, .3)], c, th=.03); return sheet(p, [(.28, .05, -.25), (.36, .26, .1), (.1, .0, .3)], c, th=.03)
J.update({f'pi.{n}': (f, k) for n, (f, k) in dict(banana=(pibanana, 2), missile=(pimissile, 2), snow=(lambda v, far: crumple(P2(), .98, '#ffffff', '#dcecf8', 5), 1), stone=(lambda v, far: crumple(P2(), .56, '#ffb04a', '#ffe27a', 9), 1), hen=(pihen, 4), potato=(pipotato, 3), sheep=(pisheep, 4), bee=(pibee, 2), hat=(pihat, 1), bit=(pibit, 3), coin=(picoin, 1), eye=(pieye, 1)).items()})
def piclock(v, far):
    p = P2(); D = '#3a3052'
    if v == 1: return card(p, [(-.035, -.1), (.035, -.1), (.04, .34), (0, .52), (-.04, .34)], D, th=.03, border=0)
    if v == 2: return card(p, [(-.05, -.08), (.05, -.08), (.06, .2), (0, .36), (-.06, .2)], '#e4452f', th=.03, border=0)
    if v == 3: bx(p, .05, .34, .03, (0, .17, 0), '#8f9bb0', e=0); return disc(p, .12, '#e4452f', (0, .34, 0), (0, 0, 0), 9, .02, th=.08)
    rl(p, .74, .76, .46, (0, .95, 0), (H, 0, 0), '#9a62f0', 14, .024, '#c09aff'); card(p, bkdisc(.76, 18), '#ffc93a', (0, .95, .235), th=.05, border=.03); card(p, bkdisc(.64, 18), '#fffaf0', (0, .95, .262), th=.03, border=0); [card(p, rect(.08 if i % 3 == 0 else .045, .16 if i % 3 == 0 else .09, 0, -.05), D, (sin(i * pi / 6) * .52, .95 + cos(i * pi / 6) * .52, .285), (0, 0, -i * pi / 6), .015, 0) for i in range(12)]
    [rl(p, .34, .1, .24, (e * .44, 1.62, 0), (0, 0, -e * .55), '#ffc93a', 9, .016) for e in (-1, 1)]; [card(p, [(-.09, 0), (.09, 0), (.05, .4), (-.05, .4)], '#ffc93a', (e * .6, .02, 0), (0, 0, e * .4), .08, .016) for e in (-1, 1)]; card(p, [(cos(a) * r, sin(a) * r) for r, l in ((.2, np.linspace(0, pi, 8)), (.13, np.linspace(pi, 0, 8))) for a in l], '#8f9bb0', (0, 1.78, 0), th=.05, border=0); return p
J['pi.clock'] = (piclock, 4)
J.update({f'pi.{n}': ((lambda n: lambda v, far: craft(J['gd.' + n][0](v, far), 60, .05, .02, 80))(n), 1) for n in ('lid', 'pogo', 'vac', 'hand')})
