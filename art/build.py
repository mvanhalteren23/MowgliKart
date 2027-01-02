"""python3 art/build.py [names...]  ->  models for the Xbox game; then `python3 art/build.py native` unpacks them into native/assets. MK_WEB=1 writes src/assets/models.bin for the browser instead   (needs: pip install bpy)"""
import sys, os, time, pickle
sys.path.insert(0, os.path.dirname(__file__)); from kit import *; import drivers as D
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'models.bin') if os.environ.get('MK_WEB') else os.environ.get('MK_OUT', '/tmp/mk-native/models.bin'); TMP = os.environ.get('MK_CACHE', '/tmp/mk-parts'); os.makedirs(TMP, exist_ok=True)
def tris(p): return sum(sum(len(f) - 2 for f in q[0].f) for q in p.l)
def look(v):  # rotation taking +z to v, as the game's setFromUnitVectors does
    return np.array(Vector((0, 0, 1)).rotation_difference(Vector(v)).to_matrix())
def spin(p, M, pos, sc=(1, 1, 1)):
    o = Part()
    for g, *q in p.l:
        v = (g.v * np.array(sc)) @ M.T + np.array(pos); o.l.append((G(v, g.f if np.prod(sc) > 0 else [x[::-1] for x in g.f], g.sharp), *q))
    return o
def driver(n):
    P = D.CAST[n](); w, h = D.SIZE[n]; hp = (0, .8 * h * .98 + .02, .02); I = np.eye(3); whole = Part(); put = {}; piv = lambda k: D.PIV.get(k, {}).get(n, (0, 0, 0)); ey = D.EYE[n]
    def place(k, p, M, pos, sc=(1, 1, 1), far=True): q = spin(p, M, pos, sc); put[k] = (p, M, pos, sc); (whole.l.extend(q.l) if far else None)
    place('body', P['body'], I, (0, 0, 0), (w, h, w)); place('head', P['head'], I, hp)
    if 'eyes' in P: place('eyes', P['eyes'], I, (hp[0], hp[1] + ey, hp[2]))
    if 'smile' in P: place('smile', P['smile'], I, hp); place('open', P['open'], I, hp, far=False)
    for s, k in ((1, 'L'), (-1, 'R')):
        a = np.array([s * .26 * w, .46 * h, .03]); t = np.array([s * cos_(.25) * .2, .28 + math.sin(.25) * .18, .565]); d = t - a; L = np.linalg.norm(d); M = look(d / L)
        place('arm' + k, P['arm'] if s > 0 else Part().join(P['arm'], sc=(-1, 1, 1)), M, a, (1, 1, L)); place('hand' + k, P['hand'] if s > 0 else Part().join(P['hand'], sc=(-1, 1, 1)), M, t)
    place('wheel', D.wheelpart(), np.array(rot((-.45, 0, 0))), (0, .28, .58)); plus = lambda a, b: tuple(x + y for x, y in zip(a, b))
    chain = dict(scarf=[(.1, .56, -.16), (0, 0, -.24)], tail=[(0, .14, -.32), (0, .02, -.24)])
    for k in ('scarf', 'tail'):
        o = (0, 0, 0)
        for i, p in enumerate(P.get(k, [])): o = plus(o, chain[k][1 if i else 0]); place(f'{k}{i}', p, I, o)
    for i, p in enumerate(P.get('ears', [])): e = piv('ears'); place(f'ears{i}', p, I, plus(hp, ((1 if i else -1) * e[0], e[1], e[2])))
    for i, p in enumerate(P.get('feet', [])): place(f'feet{i}', p, I, ((1 if i else -1) * .38, .22, .86))
    for k in ('tip', 'prop', 'hair', 'ant'):
        if k in P: place(k + '0', P[k][0], I, plus(hp, piv(k)))
    if 'cape' in P: place('cape0', P['cape'][0], np.array(rot((-.5, 0, 0))), piv('cape'))
    if 'jaw' in P: place('jaw0', P['jaw'][0], np.array(rot((.1, 0, 0))), plus(hp, (0, 0, .02)))
    if 'wag' in P: place('wag0', P['wag'][0], np.array(rot((-.7, 0, 0))), (0, .12, -.3))
    occ = bvh(whole.solid()); out = {}
    for k, (p, M, pos, sc) in put.items():
        if k == 'wheel' and n != 'mowgli': continue
        w_ = spin(p, M, pos, sc); q = bake(w_, occ, .4, own=bvh(w_.solid())); inv = np.array(sc); out[('drv.wheel' if k == 'wheel' else f'{n}.{k}')] = {**q, 'p': ((q['p'] - np.array(pos)) @ M) / inv, 'n': (q['n'] @ M) * inv}
    out[f'{n}.far'] = bake(whole, occ, .4, tris=1100); print(f"{n}: {tris(whole)} triangles, {sum(len(q['i']) for q in out.values()) // 3} visible, far {len(out[f'{n}.far']['i']) // 3}", flush=True); return out
def stand(n):
    """Standing parts for the character select: n.stand, n.leg, n.foot (left; the game mirrors them)."""
    P = D.CAST[n](); w, h = D.SIZE[n]; hip, leg, foot, more = D.under(n); b = Part()
    for g, *q in P['body'].l:
        c = g.v.mean(0); z1 = g.v[:, 2].max(); x = abs(c[0]) > .09
        if x and (c[1] < .14 and c[2] > .06 and z1 > .1 or c[1] < .26 and c[2] > .235 and n in ('matt', 'nick', 'mowgli', 'mads')): continue
        if n == 'dave' and c[0] > .25 and c[1] < .45 and abs(c[2] + .03) < .15: continue  # the mug is in his hand
        if n == 'matt' and c[2] < -.3: continue  # the board is under his feet instead
        b.l.append((g, *q))
    if hip: b.join(hip)
    I = np.eye(3); whole = Part(); B = spin(b, I, (0, 0, 0), (w, h, w)); hd = spin(P['head'], I, (0, .8 * h * .98 + .02, .02)); L = spin(leg, look(np.array((0, -1, 0.0001))), (.13, -.05, 0), (1, 1, .42)); whole.l = [*B.l, *hd.l, *L.l]; occ = bvh(whole.solid()); out = {}
    q = bake(B, occ, .4, own=bvh(B.solid())); s = np.array((w, h, w)); out[n + '.stand'] = {**q, 'p': q['p'] / s, 'n': q['n'] * s}
    for k, p in (('leg', leg), ('foot', foot), *more.items()): out[f'{n}.{k}'] = bake(p, bvh(p.solid()), .2, own=bvh(p.solid()))
    print(n, 'standing', sum(len(v['i']) for v in out.values()) // 3, flush=True); return out
cos_ = math.cos
if __name__ == '__main__' and sys.argv[1:] == ['native']:
    import gzip
    for f in ('models.bin', 'stand.bin'):
        q = OUT.replace('models.bin', f)
        if os.path.exists(q): d = gzip.open(q).read(); open(os.path.join(os.path.dirname(__file__), '..', 'native', 'assets', f), 'wb').write(d); print(f, len(d) // 1024, 'KB')
    sys.exit()
if __name__ == '__main__' and sys.argv[1:2] == ['stand']:  # python3 art/build.py stand [names]  ->  stand.bin, fetched when the character select opens
    f = OUT.replace('models.bin', 'stand.bin'); parts = read(f) if os.path.exists(f) else {}
    for n in sys.argv[2:] or D.CAST: parts.update(stand(n))
    print(len(parts), 'parts', write(f, parts) // 1024, 'KB')
elif __name__ == '__main__' and sys.argv[1:2] == ['parts']:
    import parts as W; q = read(OUT); q.update(W.build()); print(len(q), 'parts', write(OUT, q) // 1024, 'KB')
elif __name__ == '__main__':
    try: import karts as K
    except ImportError: K = None
    want = sys.argv[1:]; jobs = [*D.CAST, *(K.KARTS if K else [])] + (['wheels'] if K else [])
    for n in jobs:
        f = f'{TMP}/{n}.pkl'
        if want and n not in want and os.path.exists(f): continue
        if want and n not in want: continue
        t = time.time(); pickle.dump(driver(n) if n in D.CAST else K.build(n, tris), open(f, 'wb')); print(f'  {time.time() - t:.1f}s', flush=True)
    parts = read(OUT) if want and os.path.exists(OUT) else {}
    for n in jobs:
        if os.path.exists(f'{TMP}/{n}.pkl'): parts.update(pickle.load(open(f'{TMP}/{n}.pkl', 'rb')))
    os.makedirs(os.path.dirname(OUT), exist_ok=True); print(len(parts), 'parts', write(OUT, parts) // 1024, 'KB')
