"""Mount Grumble, page seventeen: a sleepy paper giant, his meter, what he throws and who lives on him. Same card, same scissors."""
ROCK, ROCK2, HOT, HOT2, SUNNY = '#3a2642', '#5a3a60', '#ff5a26', '#ff9a2e', '#ffe05a'
def crumple(r, seed, seg=9, k=.17): # a sheet of paper screwed up into a ball
    R = RS(seed); q = {}; g = ball0(r, seg=6 if FAR else seg)
    def w(x, y, z):
        key = (round(x, 2), round(y, 2), round(z, 2)); q.setdefault(key, 1 - k * R.rand() + k * .4 * (sum(ord(c) for c in str(key)) % 5 == 0)); m = q[key]; return (x * m, y * m, z * m)
    return g.warp(w)
def flame(h, w, k=0): return [(-w * .42, 0), (w * .42, 0), (w * .62, h * .24), (w * .36, h * .5), (w * (.46 + k), h * .72), (w * .02, h), (-w * .14, h * .7), (-w * .46, h * .56), (-w * .64, h * .26)]
def uball(v, far): p = P2(); pfold(p, crumple(1.0, 11 + v), (HOT, '#ff7a2a')[v], .035, HOT2, 'lamp', turn=.35); pfold(p, crumple(1.03, 31 + v, 8, .3), '#8a3a4a', .02, '#c8483a', turn=.4); return p
def uplume(v, far): # a jet of crepe-paper flames, one tall unit of it
    p = P2(); cs = [HOT, HOT2, SUNNY, '#ff7a2e']
    for i in range(4 if far else 8): a = i * pi / 4; s = .72 + .28 * ((i * 3) % 4) / 3; card(p, flame(12.5 * s, 2.5, .1 * (i % 3)), cs[i % 4], (0, 0, 0), (0, a, 0), .12, .14, 'lamp', edge='#fff0b0', warp=lambda x, y, z, s=s: (x + .22 * sin(y * .9 + s * 9), y, z + .012 * y * y * s))
    return p
def uflam(v, far): # one tongue of the fire in the crater
    p = P2(); [card(p, flame(h, w, .1 * i), c, (x, -.4, z), (0, a, 0), .2, .16, 'lamp', edge='#fff0b0', warp=lambda X, y, Z, i=i: (X + .25 * sin(y * .8 + i), y, Z + .05 * y * y * (.4 - .3 * i))) for i, (h, w, c, x, z, a) in enumerate(((7.6, 4.6, HOT, 0, 0, 0), (5.8, 3.6, HOT2, .5, .5, .3), (3.9, 2.5, SUNNY, .1, .9, -.2)))]; return p
def uvent(v, far): # a crack in the road that somebody has tried to stick down again
    p = P2(); card(p, bkpuff(2.5, 9, .22), '#241628', (0, .03, 0), (-H, 0, 0), .04, .14, c2=ROCK); card(p, bkpuff(1.7, 7, .26), HOT, (0, .07, 0), (-H, 0, .6), .04, .1, 'lamp', edge='#ffd84a'); card(p, bkpuff(.95, 6, .24), SUNNY, (0, .11, 0), (-H, 0, 0), .04, 0, 'lamp')
    [card(p, rect(1.7, .42, -.85, -.21), '#ffd9b0', (sin(a) * 2.3, .14, cos(a) * 2.3), (-H, 0, a), .03, .04, c2='#fff0d8') for a in (.8, 3.4)]; return p
def uliz(v, far): # a salamander with a fiery ruff. Looks along +z, four and a half metres nose to tail
    p = P2(); A, B, C = [('#2fb89a', '#7ae0c0', '#ff8a2e'), ('#7a5ad0', '#b09af0', '#ffc93a')][v]; pfold(p, lathe([(0, -1.9), (.5, -1.5), (.95, -.4), (.9, .6), (.55, 1.5), (0, 1.7)], seg=6 if far else 10).at((0, .78, -.2), (H, 0, 0)), A, .05, B)
    pfold(p, ball0(1.0, seg=6 if far else 9).at((0, 1.5, 1.85), sc=(1.12, .78, 1.05)), A, .05, B); [card(p, bkdisc(.3 - .03 * i, 9), C, (0, 1.66 + .06 * (i == 1), .3 - i * .75), (-H, 0, 0), .16, .04) for i in range(3)]
    pts = [(0, .8, -2.0), (.3, .75, -2.9), (1.0, .8, -3.4), (1.5, 1.2, -3.0), (1.2, 1.6, -2.7)]; p.a(tube(pts, [.42, .32, .24, .17, .08], 7, 6 if far else 12), A, 'card', B)
    for i in range(7): a = -1.35 + i * .45; card(p, flame(1.5, .75, .1), (HOT, HOT2, SUNNY)[i % 3], (sin(a) * .7, 1.5 + cos(a) * .62, 1.2), (-.4, 0, -a), .08, .05, 'lamp', edge='#fff0b0')
    [card(p, [(-.32, 0), (.32, 0), (.26, 1.2), (-.26, 1.2)], B, (e * .85, .02, z), (.2, 0, -e * .72), .24, .05) for e in (-1, 1) for z in (.75, -1.1)]; [card(p, bkpuff(.46, 4, .3), C, (e * 1.25, .1, z + .15), (-H, 0, 0), .1, .05) for e in (-1, 1) for z in (.85, -1.0)]
    [p.a(ball((.34, .36, .3), (e * .62, 2.12, 2.1), seg=10), '#ffffff', 'card').a(ball(.19, (e * .68, 2.16, 2.36), seg=8), INKC, 'card') for e in (-1, 1)]; card(p, arcp(.75, pi + .3, 2 * pi - .3, 9) + arcp(.62, 2 * pi - .4, pi + .4, 9), INKC, (0, 1.62, 2.86), (-.15, 0, 0), .05, 0); [card(p, bkdisc(.09, 7), INKC, (e * .22, 1.66, 2.92), th=.05, border=0) for e in (-1, 1)]; return p
def uptero(v, far): # 0 = the bird itself, looks along +z; 1 = one wing, hinged at x = 0
    p = P2(); A, B, C = '#3f8fd8', '#8cc4f4', '#ffb02e'
    if v: card(p, [(0, .9), (2.0, 1.5), (4.4, 1.0), (6.6, -.6), (4.8, -.5), (3.4, -1.5), (2.2, -.9), (0, -1.6)], A, (0, 0, 0), (H, 0, 0), .12, .14, c2=B, warp=lambda x, y, z: (x, y, z - .06 * abs(x - 3))); return p
    pfold(p, lathe([(0, -2.0), (.6, -1.2), (.8, 0), (.55, 1.2), (0, 1.8)], seg=6 if far else 9).at((0, 0, 0), (H, 0, 0)), A, .05, B); pfold(p, ball0(.66, seg=7).at((0, .75, 1.75)), A, .04, B); pfold(p, lathe([(0, 0), (.36, .1), (.05, 2.2), (0, 2.2)], seg=5).at((0, .66, 2.1), (H + .12, 0, 0)), C, .04); pfold(p, lathe([(0, 0), (.3, .1), (.04, 1.8), (0, 1.8)], seg=5).at((0, 1.05, 1.5), (-H + .5, 0, 0)), C, .04)
    [p.a(ball(.24, (e * .42, 1.0, 2.1), seg=8), '#ffffff', 'card').a(ball(.13, (e * .48, 1.02, 2.28), seg=7), INKC, 'card') for e in (-1, 1)]; [p.a(tube([(e * .35, -.4, -.4), (e * .4, -1.3, -.2), (e * .3, -1.7, .2)], .09, 5, 5), C, 'card') for e in (-1, 1)]; return card(p, [(-.7, -1.4), (.7, -1.4), (0, 0)], B, (0, 0, -1.6), (H, 0, 0), .1, .08)
def urock(v, far): p = P2(); pfold(p, crumple(2.35, 5, 8, .2).at((0, 2.1, 0)), ROCK, .07, ROCK2); qeyes(p, .72, 2.5, 2.02, .42); [card(p, rect(1.0, .24, 0, 0), INKC, (e * .74, 3.0, 2.12), (0, 0, -e * .38), .1, 0) for e in (-1, 1)]; card(p, band(.42, .58, .3, pi - .3, 9), INKC, (0, 1.32, 2.16), th=.08, border=0); return p
GAUGE = ['#4fc06a', '#7ccf58', '#b4dc48', '#f0dc3a', '#ffc42e', '#ffa02a', '#ff7a26', '#f4552a', '#dc3430', '#b01f3c']
def ugauge(v, far): # 0 = the Grumble-o-meter, looking along +z, its needle's pin at (0, 13, .9); 1 = the needle, pointing up from its pin; 2 = a stroke of the pen on the paper below, one metre high
    p = P2()
    if v == 1: card(p, [(-.42, -1.6), (.42, -1.6), (.2, 6.6), (0, 7.4), (-.2, 6.6)], '#e4322e', th=.2, border=.09); card(p, bkdisc(.95, 16), INKC, (0, 0, .1), th=.3, border=.12, edge='#ffc93a'); return p
    if v == 2: p.a(box0(.42, 1, .12, (0, 0, 0), (0, 0, 0), 0, 1), '#e4322e', 'card'); return p
    card(p, arcp(10.2, -.12, pi + .12, 14 if far else 34, 0, 13) + [(-10.2, 1.0), (10.2, 1.0)], '#fff8e8', (0, 0, 0), th=.7, border=.4, edge='#8a5a3a')
    for i, c in enumerate(GAUGE): a0, a1 = pi - i * pi / 10, pi - (i + 1) * pi / 10; card(p, band(5.6 - .09 * i, 8.9, a1 + .015, a0 - .015, 6), c, (0, 13, .42), th=.16, border=.06)
    [p.a(text(str(i), 1.35, .1, (cos(pi - i * pi / 10) * 4.65, 13 + sin(pi - i * pi / 10) * 4.65, .46), (0, 0, 0)), INKC, 'card') for i in range(0, 11, 2)]
    card(p, rect(19, 6.4, 0, 1.7), '#dff0e8', (0, 0, .4), th=.16, border=.2, edge='#8a5a3a'); [card(p, rect(18.2, .06, 0, y), '#8fb4c0', (0, 0, .52), th=.04, border=0) for y in (3.3, 4.9, 6.5)]; [rll(p, .75, .75, 7.2, (e * 9.9, 4.9, .4), (0, 0, 0), '#8a5a3a', 9, .08, '#b8814f') for e in (-1, 1)]
    p.a(text('GRUMBLE-O-METER', 1.75, .1, (0, 10.0, .5), (0, 0, 0)), '#7a2f4a', 'card'); [bxx(p, 1.1, 5, 1.1, (e * 6.4, -1.4, 0), '#8a5a3a', e=.1, c2='#b8814f') for e in (-1, 1)]; card(p, flame(3.4, 2.6), HOT, (0, 22.8, 0), th=.3, border=.14, surf='lamp', edge='#ffd84a'); card(p, flame(2.0, 1.5), SUNNY, (.1, 22.9, .2), th=.3, border=0, surf='lamp'); return p
def uface(v, far): # his face, in pieces, each on its own middle: 0 eyeball, 1 pupil, 2 eyelid (hangs down from its top edge, two high), 3 brow, 4 a small asleep mouth, 5 the big open one
    p = P2()
    if v == 0: return card(p, oval(1, 1.08, 26), '#fffdf4', th=.16, border=.07, edge='#4a2a4c')
    if v == 1: card(p, bkdisc(.46, 18), INKC, th=.1, border=0); card(p, bkdisc(.3, 14), '#ff7a26', (0, 0, .02), th=.12, border=0, surf='lamp'); card(p, bkdisc(.2, 12), INKC, (0, 0, .04), th=.14, border=0); return card(p, bkdisc(.11, 9), '#ffffff', (.16, .18, .06), th=.14, border=0)
    if v == 2: card(p, oval(1.1, 1.14, 26, 0, -1.1), ROCK2, th=.14, border=.05, edge='#4a2a4c', c2='#6e4a74'); [card(p, [(-.05, 0), (.05, 0), (0, -.34)], INKC, (x, -2.18 + .3 * x * x, .1), (0, 0, x * .7), .08, 0) for x in (-.7, -.35, 0, .35, .7)]; return p
    if v == 3: return card(p, [(-1.3, -.1), (-.6, .34), (.5, .42), (1.35, .1), (1.2, -.28), (.3, -.02), (-.7, -.1)], '#4a2a4c', th=.24, border=.05, c2=ROCK)
    if v == 4: card(p, arcp(1.4, pi + .25, 2 * pi - .25, 15, 0, .7) + arcp(1.12, 2 * pi - .3, pi + .3, 15, 0, .7), INKC, th=.12, border=0); return card(p, [(0, 0), (.34, .1), (.3, -.5), (.08, -.62), (-.08, -.4)], '#8fd8f4', (1.15, -.1, .1), th=.1, border=.03)
    card(p, bkpuff(1.7, 7, .1, 1.25, .8), '#4a1a2c', th=.14, border=.1, edge='#8a5a8c'); card(p, bkpuff(1.05, 6, .14, 1.2, .62), HOT, (0, -.5, .06), th=.14, border=0, surf='lamp'); [card(p, rect(.6, .55, x, 0), '#fff8e8', (0, .72 - abs(x) * .12, .1), th=.12, border=.04) for x in (-.75, 0, .75)]; return card(p, bkpuff(.62, 3, .1, 1.2, .6), '#ff8aa0', (.1, -.92, .14), th=.12, border=0)
CAVE, CAVE2, CAVE3 = '#2c2434', '#413549', '#584a5e'
def spike(p, h, w, col, pos, down=1, seed=0, c2=None): # one dripstone: a long folded cone, a bit crooked
    R = RS(seed); n = 5 if FAR else 7; pfold(p, lathe([(0, 0), (w, 0), (w * .74, -h * .25), (w * .4, -h * .62), (.03, -h), (0, -h)], seg=n).warp(lambda x, y, z: (x + .1 * w * sin(y * 2.1 + seed), y, z + .1 * w * cos(y * 1.7 + seed))).at(pos, (0 if down > 0 else pi, R.rand() * 6, 0)), col, .035, c2 or CAVE3); return p
def ucave(v, far): # the way in: a ragged hole in the rock. z = 0 is the edge, the road goes on along -z. 15 metres of room either side
    p = P2(); R = RS(17); n = 13 if far else 27; T_ = np.linspace(0, pi, n); jag = lambda r, h, k, sd: [(cos(t) * r * (1 + k * (RS(sd + i).rand() - .5)), -1.2 + sin(t) * h * (1 + k * (RS(sd + 50 + i).rand() - .5))) for i, t in enumerate(T_)]
    for z, r, h, r0, h0, c, c2, sd in ((-2.6, 27, 25, 15.2, 14.6, CAVE, CAVE2, 3), (-1.1, 22.4, 20.6, 15.2, 14.2, CAVE2, CAVE3, 9), (.5, 18.8, 17.2, 15.4, 14.0, CAVE3, '#74647a', 14)): o = jag(r, h, .16, sd); q = jag(r0, h0, .05, sd + 30); card(p, o + q[::-1], c, (0, 0, z), th=.8, border=.26, c2=c2)
    for i in range(7 if far else 13): x = -12.6 + i * 25.2 / (6 if far else 12); y = -1.2 + math.sqrt(max(.05, 1 - (x / 15.4) ** 2)) * 14.4; spike(p, 1.6 + 2.4 * R.rand() * (1 - abs(x) / 20), .5 + .35 * R.rand(), CAVE2, (x, y + .3, -.4 - .5 * (i % 2)), 1, i)
    for e in (-1, 1): [pfold(p, crumple(r, 70 + int(x * 3), 8, .3).at((e * x, r * .5 - .8, z), sc=(1, .85, 1)), (CAVE, CAVE2, CAVE3)[k % 3], .07, CAVE3) for k, (x, z, r) in enumerate(((17.4, 1.8, 3.2), (21.2, .6, 4.2), (15.6, 3.2, 1.5), (24.6, 1.8, 2.4)))]
    [card(p, [(-.12, 0), (.12, 0), (.1, -h_), (-.1, -h_)], '#1f6a4a', (x, y, .95), (0, 0, .06 * x / 10), .08, 0) for x, y, h_ in ((-11, 11.6, 4.6), (-9.8, 12.8, 3.0), (10.4, 12.2, 5.2), (8.8, 13.2, 2.6), (3.2, 15.6, 2.2))]
    card(p, [(-6.0, 0), (6.0, 0), (5.7, 2.6), (-5.7, 2.8)], '#8a5a3a', (0, 17.0, 1.4), (0, 0, .04), .4, .14, c2='#b8814f'); p.a(text('MIND YOUR HEAD', 1.05, .1, (0, 18.35, 1.72), (0, 0, .04)), '#fff0c8', 'card'); return p
def ustal(v, far): # 0 hangs from y = 0, 1 and 2 stand on the ground
    p = P2()
    if v == 0: spike(p, 4.2, .8, CAVE2, (0, 0, 0), 1, 2); spike(p, 2.6, .5, CAVE3, (.85, 0, .3), 1, 5); return spike(p, 1.8, .42, CAVE2, (-.7, 0, -.35), 1, 7)
    spike(p, (3.4, 2.2)[v - 1], (.95, .8)[v - 1], CAVE2, (0, -.3, 0), -1, 3 + v); spike(p, 1.6, .55, CAVE3, (.95, -.3, .35), -1, 9 + v); return spike(p, 1.1, .45, CAVE, (-.8, -.3, .5), -1, 12 + v)
def udrop(v, far): p = P2(); spike(p, 6.6, 1.7, CAVE2, (0, 6.6, 0), 1, 4, '#74647a'); [spike(p, 3.0, .75, CAVE3, (sin(a) * 1.3, 6.6, cos(a) * 1.3), 1, 20 + i) for i, a in enumerate((.6, 2.7, 4.6))]; qeyes(p, .52, 4.9, 1.32, .34, (0, -.8)); return p
def ucrys(v, far): # a clump of paper crystals with a light inside
    p = P2(); a, b = [('#2fd8c8', '#a0fff0'), ('#9a5cff', '#d8bcff'), ('#ff4fa0', '#ffc0e0')][v]
    for i, (x, z, h, w, l) in enumerate(((0, 0, 3.4, .62, 0), (.8, .2, 2.2, .46, -.42), (-.75, .3, 2.5, .46, .36), (.25, .8, 1.5, .36, -.12), (-.35, -.7, 1.9, .4, .2))[:3 if far else 5]): pfold(p, lathe([(0, -.3), (w * .7, -.3), (w, h * .7), (0, h)], seg=5).at((x, 0, z), (.35 * z, i * .7, l)), a, .04, b, 'lamp')
    return p
def ubat(v, far): # 0 body, looks along +z; 1 one wing, hinged at x = 0
    p = P2()
    if v: return card(p, [(0, .35), (1.1, .75), (2.3, .35), (2.0, -.35), (1.45, -.1), (1.1, -.6), (.6, -.2), (0, -.45)], '#4a3a5c', (0, 0, 0), (H, 0, 0), .06, .06, c2='#6a5480')
    pfold(p, ball0(.55, seg=6 if far else 8).at(sc=(.9, 1, .9)), '#5a4870', .03, '#7a64a0'); [card(p, [(-.17, 0), (.17, 0), (.05, .55)], '#5a4870', (e * .28, .4, .1), (0, 0, -e * .25), .08, .04, c2='#ff9ab0') for e in (-1, 1)]; qeyes(p, .2, .1, .5, .17); [card(p, [(-.05, 0), (.05, 0), (0, -.16)], '#ffffff', (e * .1, -.18, .54), th=.05, border=0) for e in (-1, 1)]; return p
def umini(v, far): # a baby volcano, fast asleep
    p = P2(); a, b = [('#6a2f4c', '#8c4464'), ('#34406e', '#4c5c94'), ('#7a4028', '#a05a38')][v]; pfold(p, lathe([(0, -.3), (2.6, -.3), (1.9, 1.4), (1.1, 3.3), (.72, 3.5), (.5, 3.0), (0, 2.9)], seg=6 if far else 10), a, .07, b); card(p, flame(1.5, 1.1), HOT, (0, 3.2, 0), (0, .4, 0), .12, .06, 'lamp', edge='#ffd84a'); card(p, bkpuff(1.02, 8, .24), HOT2, (0, 3.42, 0), (-H, 0, 0), .16, 0, 'lamp')
    [card(p, arcp(.3, pi, 2 * pi, 8) + arcp(.2, 2 * pi, pi, 8), INKC, (e * .56, 1.85, 1.86), (-.45, e * .2, 0), .08, 0) for e in (-1, 1)]; card(p, bkdisc(.16, 9), INKC, (0, 1.25, 2.1), (-.4, 0, 0), .08, 0); [card(p, bkdisc(.22, 9), '#ff9ab0', (e * .95, 1.35, 1.92), (-.45, e * .4, 0), .06, 0) for e in (-1, 1)]; return p
def ufern(v, far): p = P2(); cs = [('#1f6a4a', '#358a5c'), ('#1c5c62', '#2f7f80')][v]; [card(p, [(0, 0), (.5, 1.0), (.95, 2.4), (.8, 4.0), (.3, 5.2), (0, 5.6), (-.3, 5.2), (-.8, 4.0), (-.95, 2.4), (-.5, 1.0)], cs[i % 2], (0, -.2, 0), (0, i * 2 * pi / n, 0), .07, .12, warp=lambda x, y, z, i=i: (x, y * (.9 - .035 * y * (1 + .3 * (i % 2))), z + .09 * y * y - .16 * abs(x))) for n in ((4 if far else 8),) for i in range(n)]; return p
def ueng(v, far): # the fire engine: looks along +z, its hose points up and forward from (0, 7.2, 1.4)
    p = P2(); A, B, C = '#e4322e', '#ff6a56', '#ffffff'; bxx(p, 4.4, 3.0, 10.4, (0, 2.7, -.6), A, e=.1, c2=B); bxx(p, 4.2, 2.6, 3.4, (0, 5.2, 3.0), A, e=.1, c2=B); [card(p, rect(2.6, 1.7, 0, 0), '#bfe8fa', (e * 2.14, 4.5, 3.0), (0, H, 0), .1, .12) for e in (-1, 1)]; card(p, rect(3.4, 1.7, 0, 0), '#bfe8fa', (0, 4.5, 4.74), th=.1, border=.12); bxx(p, 4.6, .5, 10.6, (0, 1.9, -.6), C, e=.04); [rll(p, 1.15, 1.15, .8, (e * 2.1, 1.05, z), (0, 0, H), INKC, 12, .05) for e in (-1, 1) for z in (3.0, -3.6)]; [card(p, bkdisc(.6, 10), '#ffc93a', (e * 2.56, 1.05, z), (0, H, 0), .12, .06) for e in (-1, 1) for z in (3.0, -3.6)]
    [bxx(p, .3, .3, 9.4, (e * .8, 6.6, -1.6), '#ffc93a', (-.16, 0, 0), e=.03) for e in (-1, 1)]; [bxx(p, 1.6, .2, .2, (0, 5.9 + i * .23, -5.6 + i * 1.35), '#ffc93a', e=.02) for i in range(7)]; bxx(p, .9, .7, .9, (0, 6.9, 3.0), '#4cc9ff', e=.06); rll(p, .42, .3, 3.0, (0, 7.4, .6), (.75, 0, 0), '#ffc93a', 9, .05); qeyes(p, .95, 5.5, 4.9, .55); card(p, band(.8, 1.0, pi + .4, 2 * pi - .4, 9), INKC, (0, 3.6, 4.72), th=.1, border=0); return p
def upara(v, far): # a pebble coming down by parachute
    p = P2(); a, b = [('#ff7a5e', '#fff3dc'), ('#4fb8e8', '#ffffff'), ('#ffc93a', '#fff3dc')][v]; can(p, a, 3.4, 1.6, 1.4, 10, (0, 4.6, 0), b); can(p, a, 1.6, .05, .7, 10, (0, 6.0, 0), b); [p.a(tube([(sin(t) * 3.3, 4.6, cos(t) * 3.3), (0, .9, 0)], .045, 4, 2), KRAFT, 'card') for t in np.arange(0, 6.2, 1.2566)]; pfold(p, crumple(1.05, 60 + v, 7, .2), ROCK, .05, ROCK2); qeyes(p, .34, .2, .92, .22); return p
def ulava(v, far): c = (HOT, '#ff7a28', HOT2, SUNNY)[v]; p = P2(); return card(p, bkpuff(1, (9, 8, 7, 6)[v], .11, n=30 if far else 60), c, (0, 0, 0), (-H, 0, 0), .02, .03, 'lamp', edge='#ffe08a')
def ububb(v, far): p = P2(); pfold(p, lathe([(1, 0), (.92, .4), (.6, .8), (0, 1)], seg=7 if far else 11), HOT2, .03, SUNNY, 'lamp'); return p
def ufall(v, far): # crepe-paper lava, a strip five wide and ten high, waves run down it
    p = P2(); [card(p, [(x - .8, 0)] + [(x + .8 + .16 * sin(y * 1.4 + i), y) for y in np.linspace(0, 10, 9)] + [(x - .8 + .16 * sin(y * 1.4 + i), y) for y in np.linspace(10, 0, 9)], (HOT, SUNNY, HOT2, HOT)[i], (0, 0, .16 * (i % 2)), th=.08, border=.0, surf='lamp', warp=lambda X, y, z, i=i: (X, y, z + .22 * sin(y * 1.9 + i * 1.3))) for i, x in enumerate((-1.8, -.6, .6, 1.8))]; return p
J.update({'pp.' + k: q for k, q in dict(vball=(uball, 2), vplume=(uplume, 1), vflam=(uflam, 1), vvent=(uvent, 1), liz=(uliz, 2), ptero=(uptero, 2), vrock=(urock, 1), gauge=(ugauge, 3), vface=(uface, 6), vcave=(ucave, 1), vstal=(ustal, 3), vdrop=(udrop, 1), vcrys=(ucrys, 3), vbat=(ubat, 2), vmini=(umini, 3), fern=(ufern, 2), veng=(ueng, 1), vpara=(upara, 3), vlava=(ulava, 4), vbub=(ububb, 1), vfall=(ufall, 1)).items()})
