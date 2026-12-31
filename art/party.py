"""After the race: the podium, cream pies, and the line that knocks out whoever crosses it last."""
def ppod(v, far): # the podium, first in the middle, second on its left as you look at it, third on its right. Fronts face +z
    p = P2(); R, C, N = '#e8432e', '#fff3d6', '#1d3f72'
    for x, h, col, n in ((0, 1.7, '#ffd23a', '1'), (-2.75, 1.15, '#dfe6ee', '2'), (2.75, .75, '#e8935a', '3')):
        p.a(box(2.7, h, 2.6, (x, h / 2, 0), b=.07, seg=2), N, 'paint').a(box(2.8, .16, 2.7, (x, h - .02, 0), b=.05, seg=2), col, 'brass' if n == '1' else 'metal').a(box(2.8, .14, 2.7, (x, .07, 0), b=.04), col, 'brass' if n == '1' else 'metal')
        p.a(text(n, min(1.15, h * .82), .1, (x, h / 2 + .02, 1.33)), col, 'glow' if n == '1' else 'paint')
        p.a([star(.12, .05, (x + e * 1.05, h * .5, 1.33)) for e in (-1, 1)], C, 'paint')
    p.a(box(9.4, .22, 4.2, (0, -.05, .2), b=.08, seg=2), R, 'cloth').a([box(9.5, .1, .16, (0, .02, z), b=.03) for z in (-1.85, 2.25)], '#ffd23a', 'brass')
    return p
def ppie(v, far): # 0 the pie, cream side up; 1 what is left of it on somebody: a big splat to stick on a face or a bonnet
    p = P2(); r = RS(7)
    if v == 0:
        p.a(lathe([(0, 0), (.5, 0), (.68, .2), (.74, .22), (.72, .27), (.5, .24)], seg=26), '#c9ced6', 'metal').a(torus(.62, .085, (0, .25, 0), (H, 0, 0), seg=26, m=7), '#d99a4a', 'cloth').a(lathe([(.6, .24), (.56, .42), (.36, .56), (.14, .66), (0, .68)], seg=24), '#fff8ea', 'snow')
        p.a([ball((.17, .15, .17), (sin(a) * .42, .47, cos(a) * .42), seg=10) for a in np.arange(0, 6.2, 6.283 / 8)], '#ffffff', 'snow').a(ball((.26, .2, .26), (0, .66, 0), seg=12), '#ffffff', 'snow').a(ball(.13, (0, .9, 0), seg=12), '#e8203a', 'smooth').a(tube([(0, 1.0, 0), (.04, 1.12, 0), (.14, 1.2, .02)], .014, 5, 4), '#4f8a3a', 'smooth'); return p
    pts = []; n = 60
    for i in range(n): a = i / n * 6.283; k = .5 + .09 * sin(a * 7 + .6) + .07 * sin(a * 11 + 2) + .05 * sin(a * 3); pts.append((sin(a) * k, cos(a) * k))
    p.a(plate(pts, .11, b=.05, seg=3), '#fff6e6', 'snow').a([ball((.2 - .02 * i, .18 - .02 * i, .12), (sin(i * 2.4) * .22, cos(i * 2.4) * .2, .06), seg=10) for i in range(5)], '#ffffff', 'snow').a([tube([(x, -.3, .03), (x + .01, -.55, .05), (x, -.72 - .1 * i, .05)], [.07, .06, .075], 7, 4) for i, x in enumerate((-.2, .08, .26))], '#fff6e6', 'snow').a(ball(.09, (.16, .2, .16), seg=10), '#e8203a', 'smooth'); return p
def pgate(v, far): # one side of a knockout line: a fat striped post with a light on top. 1 a strip of the line itself, 4 wide
    p = P2()
    if v == 1: return p.a([box(.98, .05, .62, (x - 1.5, .02, z), b=0) for x in range(4) for z in (-.32, .32) if (x + (z > 0)) % 2 == 0], '#e8203a', 'paint').a([box(.98, .05, .62, (x - 1.5, .02, z), b=0) for x in range(4) for z in (-.32, .32) if (x + (z > 0)) % 2], '#ffffff', 'paint')
    p.a(cyl(.62, .74, .4, (0, .2, 0), seg=18, b=.05), '#2b3350', 'paint')
    for i in range(6): p.a(cyl(.3, .3, .72, (0, .74 + i * .7, 0), seg=16), ('#e8203a', '#ffffff')[i % 2], 'paint')
    p.a(cyl(.42, .42, .16, (0, 4.62, 0), seg=18, b=.04), '#ffd23a', 'brass').a(ball((.46, .5, .46), (0, 5.05, 0), seg=16), '#ff3a4a', 'glow').a(torus(.44, .05, (0, 4.95, 0), (H, 0, 0), seg=18, m=6), '#ffd23a', 'brass'); return p
J.update({'pd.' + k: q for k, q in dict(podium=(ppod, 1), pie=(ppie, 2), gate=(pgate, 2)).items()})
