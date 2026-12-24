"""Bolt-on parts for the kart workshop. Wheels roll on x and are drawn for a radius of .36; engines and extras stand on their origin.  python3 art/build.py parts"""
from kit import *
sin, cos, pi = math.sin, math.cos, math.pi
IV, GO, RD, INK, CR, ST = '#fff3d6', '#f5b81f', '#e8432e', '#171b26', '#d5dbe4', '#8c94a3'
R = .36
def hub(p, x, r=.075): p.add(cyl(r, r * 1.15, .05, (x, 0, 0), (0, 0, -H if x > 0 else H), 18, .012), '#ff00ff', 'paint', 1).add(cyl(r * .4, r * .4, .03, (x + (.03 if x > 0 else -.03), 0, 0), (0, 0, H), 6, .005), GO, 'brass')
def donut():
    p = Part(); p.add(torus(.225, .13, (0, 0, 0), (0, H, 0), seg=34, m=14, sc=(1, 1, 1.25)), '#d99a4e', 'bread', c2='#e8b06a')
    for s in (1, -1):
        p.add(torus(.225, .125, (0, 0, 0), (0, H, 0), seg=34, m=14, sc=(1, 1, 1.25)).at((s * .022, 0, 0), sc=(1, .93, .93)), '#ff7ab8', 'wet')
        for i in range(22): a = i * 2.4; q = .15 + (i * 7 % 10) * .014; x = s * (.022 + .155 * math.sqrt(max(0, 1 - ((q - .21) / .118) ** 2))); p.add(tube([(x, cos(a) * q - .018 * sin(i), sin(a) * q - .018 * cos(i)), (x, cos(a) * q + .018 * sin(i), sin(a) * q + .018 * cos(i))], .0085, 5, 2), ('#fff3d6', '#3fd0ff', '#ffd21f', '#8be04e', '#ffffff')[i % 5], 'plastic')
        p.add(cyl(.1, .1, .02, (s * .08, 0, 0), (0, 0, H), 18), ST, 'steel'); hub(p, s * .1, .06)
    return p
def paw():
    p = Part(); c, d = '#7a5cf0', '#5a3fd0'; p.add(cyl(.29, .29, .3, (0, 0, 0), (0, 0, H), 24, .05), d, 'fur')
    for r in range(4):
        for i in range(16): a = (i + .5 * (r % 2)) * pi / 8; x = -.13 + r * .087; p.add(tube([(x, cos(a) * .25, sin(a) * .25), (x + .01, cos(a + .12) * .325, sin(a + .12) * .325), (x, cos(a + .34) * .35, sin(a + .34) * .35)], [.04, .045, .004], 6, 4, .6), (c, d, '#9a80ff')[(i + r) % 3], 'fur')
    for i in range(6): a = i * pi / 3; p.add([cyl(.03, .002, .1, (x, cos(a) * .37, sin(a) * .37), (a, 0, 0), 8) for x in (-.09, .09)], '#fffaf0', 'wet')
    for s in (1, -1): p.add(ball((.03, .095, .105), (s * .15, -.03, 0), seg=16), '#ff9ac8', 'skin').add([ball((.025, .042, .045), (s * .15, .1 - .035 * abs(q), q * .085), seg=12) for q in (-1, 0, 1)], '#ff9ac8', 'skin'); hub(p, s * .175, .05)
    return p
def vinyl():
    p = Part()
    for s in (1, -1):
        x = s * .07; p.add(cyl(R * .985, R * .985, .035, (x, 0, 0), (0, 0, H), 40, .008), '#14151c', 'plastic'); p.add([torus(q, .0035, (x + s * .018, 0, 0), (0, H, 0), seg=40, m=4) for q in (.19, .22, .25, .28, .31, .335)], '#3a3d4c', 'chrome').add(cyl(.14, .14, .012, (x + s * .02, 0, 0), (0, 0, H), 30, .003), '#ff00ff', 'paint', 1).add([box(.004, .012, .13, (x + s * .028, q, 0), b=0) for q in (.06, .085)], IV, 'paint').add(cyl(.024, .024, .05, (x + s * .02, 0, 0), (0, 0, H), 12, .004), CR, 'chrome')
    return p.add(cyl(.1, .1, .13, (0, 0, 0), (0, 0, H), 18, .01), '#3a4050', 'steel').add(torus(R * .93, .02, (0, 0, 0), (0, H, 0), seg=36, m=6), '#2b2f3a', 'rubber')
def cutter():
    p = Part(); p.add(lathe([(0, -.03), (.24, -.028), (.32, -.016), (.36, 0), (.32, .016), (.24, .028), (0, .03)], (0, 0, 0), (0, 0, H), 44), '#e3e9f0', 'chrome')
    p.add([cyl(.03, .03, .064, (0, cos(a) * .2, sin(a) * .2), (0, 0, H), 12) for a in [k * pi / 3 for k in range(6)]], '#39404d', 'steel')
    for s in (1, -1): p.add(cyl(.115, .13, .1, (s * .075, 0, 0), (0, 0, -s * H), 22, .02), '#ff00ff', 'paint', 1).add(cyl(.05, .05, .04, (s * .14, 0, 0), (0, 0, H), 6, .008), GO, 'brass').add([ball((.012, .03, .026), (s * .032, cos(a) * .26, sin(a) * .26), seg=8) for a in (.4, 2.2, 4.4)], '#ffd34a', 'wet')
    return p
def cheese():
    p = Part(); p.add(lathe([(0, -.17), (.32, -.17), (.355, -.14), (.36, 0), (.355, .14), (.32, .17), (0, .17)], (0, 0, 0), (0, 0, H), 36), '#ffcf3f', 'wet', c2='#ffdc6a').add([torus(.352, .016, (x, 0, 0), (0, H, 0), seg=36, m=6) for x in (-.13, .13)], '#d8322c', 'plastic')
    for i in range(9): a = i * 2.4; q = .14 + (i % 3) * .07; [p.add(ball((.014, .03 + .012 * (i % 3), .03 + .012 * (i % 3)), (s * .168, cos(a + s) * q, sin(a + s) * q), seg=12), '#e09a1a', 'skin') for s in (1, -1)]
    for i in range(10): a = i * .63; p.add(ball((.035 + .01 * (i % 3), .035, .014), (-.08 + .08 * (i % 3), cos(a) * .356, sin(a) * .356), (a - H if 0 else -a + pi, 0, 0) if 0 else (a + H, 0, 0), 10), '#e09a1a', 'skin')
    for s in (1, -1): hub(p, s * .185)
    return p
# ---- engines: origin is where they sit on the back of the kart
def popcorn():
    p = Part(); p.add(box(.44, .06, .4, (0, .03, 0), b=.015), GO, 'brass')
    for i in range(8): x = -.185 + i * .053; [p.add(box(.053, .3, .02, (x, .21, z), b=.004), (RD, IV)[i % 2], 'card') for z in (-.18, .18)]
    for i in range(7): z = -.16 + i * .053; [p.add(box(.02, .3, .053, (x, .21, z), b=.004), (IV, RD)[i % 2], 'card') for x in (-.21, .21)]
    p.add(ball((.2, .06, .17), (0, .36, 0), seg=14), '#ffe9a8', 'bread')
    for i in range(30): a = i * 2.4; q = .02 + (i % 6) * .035; y = .4 + .1 * (1 - q / .2) + .02 * sin(i * 5); p.add(fuse([ball(.034, (cos(a) * q, y, sin(a) * q)), ball(.028, (cos(a) * q + .028, y + .014, sin(a) * q)), ball(.026, (cos(a) * q - .018, y + .02, sin(a) * q + .022))], 70, .014, 1), ('#fffaf0', '#ffefb8')[i % 2], 'bread')
    p.add([ball(.034, q, seg=8) for q in ((.17, .62, .02), (-.12, .68, .06), (.03, .75, -.05))], '#fffaf0', 'bread')
    for s in (1, -1): p.add(lathe([(.04, 0), (.05, .1), (.075, .2), (.065, .2), (.035, .05)], (s * .15, .12, -.2), (-H - .2, 0, 0), 16), CR, 'chrome')
    return p
def hamster():
    p = Part(); p.add(box(.5, .06, .3, (0, .03, 0), b=.02), '#2f9e8f', 'plastic')
    for s in (1, -1): p.add(torus(.25, .018, (s * .13, .32, 0), (0, H, 0), seg=34, m=7), GO, 'brass').add([tube([(s * .13, .32, 0), (s * .13, .32 + cos(a) * .25, sin(a) * .25)], .009, 5, 2) for a in [k * pi / 3 for k in range(6)]], GO, 'brass').add(tube([(s * .17, .05, 0), (s * .17, .32, 0)], .02, 6, 2), '#2f9e8f', 'plastic')
    p.add([tube([(-.13, .32 + cos(a) * .25, sin(a) * .25), (.13, .32 + cos(a) * .25, sin(a) * .25)], .009, 5, 2) for a in [k * pi / 12 for k in range(24)]], IV, 'plastic').add(cyl(.02, .02, .4, (0, .32, 0), (0, 0, H), 10), ST, 'chrome')
    f = '#e8a04a'; p.add(fuse([ball((.09, .085, .125), (0, .185, 0)), ball(.075, (0, .215, -.1)), ball(.022, (.05, .275, -.09)), ball(.022, (-.05, .275, -.09))], 420, .014, 3), f, 'fur', c2='#f0b868').add(ball((.06, .055, .08), (0, .16, -.03), seg=12), '#fff3e0', 'fur')
    for s in (1, -1): p.add(ball(.014, (s * .036, .235, -.162), seg=8), INK, 'wet').add([ball((.018, .014, .03), (s * .045, .105, z), seg=8) for z in (-.07, .07)], '#ffc0a8', 'skin').add(ball((.026, .022, .018), (s * .03, .2, -.165), seg=8), '#ffe0c8', 'fur')
    return p.add(ball(.012, (0, .215, -.182), seg=7), '#ff8a9a', 'wet')
def kettle():
    p = Part(); cu = '#e07a3c'; p.add(lathe([(0, 0), (.2, 0), (.25, .04), (.255, .14), (.21, .26), (.12, .32), (0, .33)], (0, .04, 0), seg=32), cu, 'brass', c2='#ffab6a').add(torus(.253, .016, (0, .12, 0), (H, 0, 0), seg=32, m=6), GO, 'brass').add(ball((.1, .04, .1), (0, .37, 0), seg=16), cu, 'brass').add(ball(.03, (0, .425, 0), seg=12), INK, 'plastic')
    p.add(tube([(-.19, .28, 0), (-.17, .5, 0), (0, .58, 0), (.17, .5, 0), (.19, .28, 0)], .024, 9, 14), INK, 'plastic')
    for s in (1, -1): p.add(tube([(s * .13, .14, -.17), (s * .16, .18, -.32), (s * .17, .3, -.42)], [.07, .055, .042], 12, 8), cu, 'brass').add(torus(.045, .014, (s * .171, .31, -.427), (-.75, 0, 0), seg=14, m=6), GO, 'brass').add(ball((.03, .03, .03), (s * .172, .315, -.432), seg=9), '#ffb52e', 'glow')
    return p.add(cyl(.27, .29, .05, (0, .025, 0), seg=28, b=.012), '#39404d', 'steel').add(cyl(.06, .06, .02, (0, .2, -.235), (H - .15, 0, 0), 18, .005), IV, 'paint').add(box(.01, .045, .012, (.01, .21, -.25), (0, 0, -.7), b=.002), RD, 'paint')
def volcano():
    p = Part(); p.add(lathe([(0, 0), (.3, 0), (.29, .05), (.21, .2), (.14, .37), (.115, .42), (.085, .4), (0, .34)], seg=22).warp(lambda x, y, z: (x * (1 + .09 * sin(math.atan2(x, z) * 5)), y, z * (1 + .09 * cos(math.atan2(x, z) * 4)))), '#5a3a34', 'wood', c2='#8a5a48')
    p.add(ball((.1, .035, .1), (0, .385, 0), seg=14), '#ffb52e', 'glow')
    for i in range(5): a = i * 1.257 + .3; L = .2 + .13 * (i % 2); p.add(tube([(sin(a) * .1, .415, cos(a) * .1), (sin(a) * .15, .36, cos(a) * .15), (sin(a) * (.15 + L * .4), .36 - L * .8, cos(a) * (.15 + L * .4))], [.03, .034, .026], 8, 7, .6), '#ff5a1f', 'glow')
    p.add([ball(.022, q, seg=8) for q in ((.05, .5, .02), (-.06, .56, -.03), (.01, .64, .04))], '#ff8a2a', 'glow').add([ball((.035, .025, .03), (sin(a) * .28, .02, cos(a) * .28), seg=8) for a in (.9, 2.6, 4.1, 5.4)], '#6fae3a', 'fur')
    return p.add(torus(.27, .02, (0, .03, 0), (H, 0, 0), seg=26, m=6), ST, 'steel')
def fan():
    p = Part(); p.add(box(.34, .08, .2, (0, .04, 0), b=.02), '#39404d', 'steel').add([tube([(s * .14, .06, 0), (s * .1, .22, .02), (0, .38, .03)], .022, 7, 6) for s in (1, -1)], '#39404d', 'steel').add(cyl(.07, .08, .14, (0, .4, .02), (H, 0, 0), 16, .02), RD, 'paint')
    for z in (-.09, .03): p.add([torus(q, .009 if q < .3 else .016, (0, .4, z), seg=36, m=5) for q in (.12, .22, .32)], GO, 'brass').add([tube([(0, .4, z), (sin(a) * .32, .4 + cos(a) * .32, z)], .007, 5, 2) for a in [k * pi / 4 for k in range(8)]], GO, 'brass')
    for k in range(3): a = k * 2.094; p.add(plate([(-.03, .02), (.03, .02), (.085, .2), (.05, .28), (-.04, .27)], .018, (0, 0, 0), (0, .45, 0), .006).at((0, 0, 0), (0, 0, a)).at((0, .4, -.04)), '#3fd0c0', 'plastic')
    return p.add(ball(.045, (0, .4, -.1), seg=12), RD, 'paint')
# ---- extras: origin is the bonnet
def fin():
    p = Part(); p.add(plate([(-.2, 0), (.24, 0), (.2, .09), (.19, .22), (.24, .4), (.12, .37), (-.02, .25), (-.13, .12)], .07, (0, 0, 0), (0, H, 0), .028), '#6d8fae', 'skin').add(torus(.13, .02, (0, .015, 0), (H, 0, 0), sc=(.55, 1.7, 1), seg=24, m=6), '#ffffff', 'wet')
    return p.add([tube([(s * .036, .1 + q * .035, .02 + q * .01), (s * .036, .17 + q * .02, .06 + q * .015)], .006, 4, 2) for s in (1, -1) for q in range(3)], '#4a6a88', 'skin').add(box(.012, .07, .1, (.0, .3, -.18), (.5, 0, 0), b=0), '#6d8fae', 'skin')
def duck():
    y = '#ffd21f'; p = Part(); p.add(fuse([ball((.15, .11, .19), (0, .11, -.01)), ball(.105, (0, .27, .08)), cyl(.075, .1, .1, (0, .19, .05)), ball((.05, .05, .07), (0, .19, -.18), (-.7, 0, 0))], 900, .014, 4), y, 'wet', c2='#ffe05a').add(fuse([ball((.06, .02, .06), (0, .255, .185)), ball((.045, .016, .05), (0, .235, .18))], 160, .01, 2), '#f58a1f', 'plastic')
    for s in (1, -1): p.add(ball((.022, .028, .015), (s * .052, .305, .157), (0, s * .5, 0), 12), INK, 'wet').add(ball(.008, (s * .05, .315, .172), seg=6), '#ffffff', 'glow').add(ball((.03, .06, .1), (s * .14, .13, -.02), (.2, 0, s * .2), 12), '#f5b81f', 'wet')
    return p.add(torus(.13, .012, (0, .005, 0), (H, 0, 0), sc=(1, 1.3, 1), seg=20, m=5), '#ffffff', 'wet').add(plate([(-.05, 0), (.05, 0), (.035, .07), (-.035, .07)], .1, (0, .365, .07), b=.012), INK, 'cloth').add(box(.15, .014, .15, (0, .366, .07), b=.004), INK, 'cloth')
def anvil():
    p = Part(); d = '#4a5160'; p.add(box(.34, .07, .26, (0, .035, 0), b=.02), d, 'steel').add(box(.17, .1, .15, (0, .11, 0), b=.03), d, 'steel').add(box(.2, .11, .34, (0, .21, -.02), b=.018), '#5a6272', 'steel').add(tube([(0, .225, .13), (0, .235, .24), (0, .255, .34)], [.075, .05, .008], 12, 7), '#5a6272', 'steel').add(box(.19, .012, .3, (0, .268, -.03), b=.004), '#9aa3b2', 'chrome')
    return p.add(text('1', .09, .012, (.105, .175, -.02), (0, H, 0)), IV, 'paint').add(text('TON', .06, .012, (0, .19, -.195), (0, pi, 0)), IV, 'paint')
def plunger():
    p = Part()
    for s in (1, -1):
        q = Part(); q.add(tube([(0, 0, 0), (0, .32, 0)], .02, 9, 2), '#d9a35a', 'wood').add(ball(.026, (0, .0, 0), seg=10), '#d9a35a', 'wood').add(lathe([(0, .3), (.03, .3), (.05, .33), (.1, .36), (.12, .42), (.115, .46), (.095, .46), (.08, .39), (0, .37)], seg=24), RD, 'rubber').add(torus(.112, .012, (0, .455, 0), (H, 0, 0), seg=24, m=6), '#c22a1c', 'rubber'); p.join(q, (s * .13, .1, -.05), (1.15, 0, -s * .42))
    return p.add(box(.4, .09, .12, (0, .07, -.05), b=.02), '#39404d', 'steel').add([cyl(.02, .02, .02, (x, .12, -.05), seg=6, b=.004) for x in (-.16, 0, .16)], GO, 'brass')
def balloon():
    p = Part().add(cyl(.03, .035, .05, (0, .02, 0), seg=12, b=.008), GO, 'brass')
    for (x, y, z), c in zip(((-.15, .62, .02), (.14, .7, -.04), (.0, .86, .05)), (RD, '#3fd0ff', GO)):
        p.add(ball((.135, .165, .135), (x, y, z), seg=22), c, 'wet').add(cyl(.004, .025, .03, (x, y - .175, z), seg=8), c, 'wet').add(ball((.025, .045, .012), (x + .055, y + .06, z + .112), (0, .4, -.4), 9), '#ffffff', 'glow').add(tube([(0, .04, 0), (x * .3 + .02, .24, z), (x, y - .18, z)], .0045, 4, 8), '#ffffff', 'cloth')
    return p
WHEELS = dict(donut=donut, paw=paw, vinyl=vinyl, cutter=cutter, cheese=cheese); ENGINES = dict(popcorn=popcorn, hamster=hamster, kettle=kettle, volcano=volcano, fan=fan); EXTRAS = dict(fin=fin, duck=duck, anvil=anvil, plunger=plunger, balloon=balloon)
def build():
    out = {}
    for pre, d in (('wheel', WHEELS), ('part', {**ENGINES, **EXTRAS})):
        for n, f in d.items(): p = f(); o = bvh(p.solid()); out[f'{pre}.{n}'] = bake(p, o, .2, own=o); print(n, len(out[f'{pre}.{n}']['i']) // 3)
    return out
