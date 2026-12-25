"""Modelling toolkit for Mowgli Kart, run with Blender's Python module (pip install bpy).

Everything is authored in game space: +y up, +z forwards, +x the driver's left.
Blender does the work a primitive kit cannot: fused sculpted forms (voxel remesh), true bevels, booleans, text,
decimation for the far-away versions, and contact shading baked into every vertex.
"""
import bpy, bmesh, math, json, struct, gzip
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

H = math.pi / 2
# finish: roughness, metalness, glow
FIN = dict(plastic=(.36, 0, 0), paint=(.2, .05, 0), skin=(.58, 0, 0), cloth=(.88, 0, 0), leather=(.55, 0, 0), fur=(.95, 0, 0), hair=(.66, 0, 0),
           rubber=(.8, 0, 0), chrome=(.16, .9, 0), steel=(.36, .8, 0), brass=(.26, .85, 0), glass=(.06, .1, 0), wood=(.7, 0, 0), wet=(.12, 0, 0), glow=(.5, 0, 1), bread=(.72, 0, 0), card=(.92, 0, 0))

def lin(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def rot(r):
    x, y, z = r
    return Matrix.Rotation(x, 3, 'X') @ Matrix.Rotation(y, 3, 'Y') @ Matrix.Rotation(z, 3, 'Z')

class G:
    """A bare shape: points and faces."""
    def __init__(s, v, f, sharp=40): s.v = np.asarray(v, float).reshape(-1, 3); s.f = [tuple(q) for q in f]; s.sharp = sharp
    def at(s, pos=(0, 0, 0), r=(0, 0, 0), sc=1):
        sc = np.array([sc] * 3 if np.isscalar(sc) else sc, float); M = np.array(rot(r)); v = (s.v * sc) @ M.T + np.array(pos, float)
        f = s.f if np.prod(sc) > 0 else [q[::-1] for q in s.f]
        return G(v, f, s.sharp)
    def flip(s): return s.at(sc=(-1, 1, 1))
    def warp(s, fn): return G([fn(*p) for p in s.v], s.f, s.sharp)
    def __add__(s, o): n = len(s.v); return G(np.vstack([s.v, o.v]), s.f + [tuple(i + n for i in q) for q in o.f], min(s.sharp, o.sharp))

def mesh(g):
    m = bpy.data.meshes.new('m'); m.from_pydata([tuple(p) for p in g.v], [], g.f); m.update(); return m
def modded(g, *mods, tri=False):
    """Run a shape through Blender modifiers."""
    o = bpy.data.objects.new('o', mesh(g)); bpy.context.collection.objects.link(o); extra = []
    for kind, opt in mods:
        m = o.modifiers.new(kind, kind)
        for k, v in opt.items():
            if isinstance(v, G): q = bpy.data.objects.new('c', mesh(v)); bpy.context.collection.objects.link(q); extra.append(q); v = q
            setattr(m, k, v)
    bpy.context.view_layer.update(); d = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = d.to_mesh()
    v = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', v); f = [tuple(p.vertices) for p in m.polygons]; d.to_mesh_clear()
    for q in [o, *extra]: me = q.data; bpy.data.objects.remove(q); bpy.data.meshes.remove(me)
    return G(v, f, g.sharp)

# ---------- shapes
def ball(r=1, pos=(0, 0, 0), r3=(0, 0, 0), seg=18):
    r = (r, r, r) if np.isscalar(r) else r; n = max(5, round(seg * .6)); v = [(0, 1, 0)]; f = []
    for i in range(1, n):
        a = math.pi * i / n
        for j in range(seg): b = 2 * math.pi * j / seg; v.append((math.sin(a) * math.sin(b), math.cos(a), math.sin(a) * math.cos(b)))
    v.append((0, -1, 0)); L = len(v) - 1
    for j in range(seg):
        k = (j + 1) % seg; f.append((0, 1 + j, 1 + k)); q = 1 + (n - 2) * seg; f.append((L, q + k, q + j))
        for i in range(n - 2): a = 1 + i * seg; f.append((a + j, a + seg + j, a + seg + k, a + k))
    return G(v, f, 180).at(pos, r3, r)
def box(w, h, d, pos=(0, 0, 0), r=(0, 0, 0), b=.04, seg=2, taper=None):
    v = [(x * w / 2, y * h / 2, z * d / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    if taper: v = [(x * taper[0] if y > 0 else x, y, z * taper[1] if y > 0 else z) for x, y, z in v]
    g = G(v, f, 35); b = min(b, w / 2.1, h / 2.1, d / 2.1)
    if b > .004: g = modded(g, ('BEVEL', dict(width=b, segments=seg, limit_method='NONE', harden_normals=False)))
    g.sharp = 50; return g.at(pos, r)
def cyl(r1, r2, h, pos=(0, 0, 0), r=(0, 0, 0), seg=18, b=0):
    """Top radius r1, bottom radius r2, like three.js; b rounds the rims."""
    b = min(b, h / 2.2, *(q / 1.5 for q in (r1, r2) if q > .02)) if b else 0
    pr = [(0, -h / 2)] + ([(r2 - b, -h / 2), (r2 - b * .3, -h / 2 + b * .3), (r2, -h / 2 + b)] if b else [(r2, -h / 2)]) + ([(r1, h / 2 - b), (r1 - b * .3, h / 2 - b * .3), (r1 - b, h / 2)] if b else [(r1, h / 2)]) + [(0, h / 2)]
    return lathe(pr, pos, r, seg, sharp=50)
def lathe(pr, pos=(0, 0, 0), r=(0, 0, 0), seg=24, sharp=40):
    v = []; ring = []; f = []; n = len(pr); ar = sum(pr[i][0] * pr[(i + 1) % n][1] - pr[(i + 1) % n][0] * pr[i][1] for i in range(n))
    if ar < 0: pr = pr[::-1]  # keep the outside facing out
    for x, y in pr:
        if abs(x) < 1e-5: ring.append([len(v)] * seg); v.append((0, y, 0))
        else: ring.append(list(range(len(v), len(v) + seg))); v += [(x * math.sin(2 * math.pi * j / seg), y, x * math.cos(2 * math.pi * j / seg)) for j in range(seg)]
    for a, b in zip(ring, ring[1:]):
        for j in range(seg):
            q = [a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]]; u = list(dict.fromkeys(q))
            if len(u) > 2: f.append(tuple(u))
    return G(v, f, sharp).at(pos, r)
def torus(R, t, pos=(0, 0, 0), r=(0, 0, 0), arc=2 * math.pi, seg=28, m=9, sc=1):
    full = arc > 6.28; n = seg if full else max(4, round(seg * arc / 6.283)); v = []; f = []
    for i in range(n if full else n + 1):
        a = arc * i / n
        for j in range(m): b = 2 * math.pi * j / m; q = R + t * math.cos(b); v.append((q * math.cos(a), q * math.sin(a), t * math.sin(b)))
    for i in range(n):
        k = (i + 1) % n if full else i + 1
        for j in range(m): f.append((i * m + j, k * m + j, k * m + (j + 1) % m, i * m + (j + 1) % m))
    if not full: f += [tuple(range(m))[::-1], tuple(n * m + j for j in range(m))]
    return G(v, f, 60).at(pos, r, sc)
def spline(p, n):
    p = [np.array(q, float) for q in p]; p = [2 * p[0] - p[1], *p, 2 * p[-1] - p[-2]]; o = []; m = len(p) - 3
    for i in range(n + 1):
        u = i / n * m; k = min(m - 1, int(u)); t = u - k; a, b, c, d = p[k:k + 4]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o
def tube(pts, rad, seg=9, n=10, flat=1, tip=True):
    """Swept tube through points, radius list interpolated along it: straps, pipes, locks of hair, fingers."""
    c = spline(pts, n); rad = [rad] * 2 if np.isscalar(rad) else rad; R = np.interp(np.linspace(0, 1, n + 1), np.linspace(0, 1, len(rad)), rad); v = []; f = []
    up = np.array([0, 1, 0.]); t0 = c[1] - c[0]; t0 /= np.linalg.norm(t0) + 1e-9
    if abs(t0 @ up) > .92: up = np.array([0, 0, 1.])
    for i in range(n + 1):
        t = c[min(n, i + 1)] - c[max(0, i - 1)]; t /= np.linalg.norm(t) + 1e-9; s = np.cross(up, t); s /= np.linalg.norm(s) + 1e-9; up = np.cross(t, s)
        for j in range(seg): a = 2 * math.pi * j / seg; v.append(c[i] + (s * math.cos(a) + up * math.sin(a) * flat) * R[i])
    for i in range(n):
        for j in range(seg): k = (j + 1) % seg; f.append((i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j))
    for i, s, e in ((0, -1, 0), (n, 1, n)):
        t = c[min(n, i + 1)] - c[max(0, i - 1)]; t /= np.linalg.norm(t) + 1e-9; v.append(c[i] + t * s * R[i] * (.6 if tip else 0)); L = len(v) - 1; b = i * seg
        for j in range(seg): k = (j + 1) % seg; f.append((L, b + k, b + j) if s < 0 else (L, b + j, b + k))
    return G(v, f, 70)
def plate(out, d, pos=(0, 0, 0), r=(0, 0, 0), b=.015, seg=2):
    """Outline (x, y) extruded along z with bevelled edges."""
    n = len(out); a = sum(out[i][0] * out[(i + 1) % n][1] - out[(i + 1) % n][0] * out[i][1] for i in range(n)); out = out if a > 0 else out[::-1]
    v = [(x, y, -d / 2) for x, y in out] + [(x, y, d / 2) for x, y in out]; f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    g = G(v, f, 35)
    if b: g = modded(g, ('BEVEL', dict(width=min(b, d / 2.2), segments=seg, limit_method='ANGLE', angle_limit=.5)), ('TRIANGULATE', {}))
    g.sharp = 42; return g.at(pos, r)
def star(r, d, pos=(0, 0, 0), rr=(0, 0, 0), q=.48, n=5): return plate([(math.sin(math.pi * i / n) * r * (q if i % 2 else 1), math.cos(math.pi * i / n) * r * (q if i % 2 else 1)) for i in range(2 * n)], d, pos, rr, .008, 1)
def text(s, size, d, pos=(0, 0, 0), r=(0, 0, 0)):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.extrude = d / 2; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.resolution_u = 2; c.offset = size * .018
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh()
    g = G([tuple(v.co) for v in m.vertices], [tuple(p.vertices) for p in m.polygons], 30); e.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.curves.remove(c); return g.at(pos, r)
def both(fn): return [fn(1), fn(-1)]
def fuse(gs, tris=1200, vox=.022, smooth=6, k=.5, sharp=180):
    """Melt overlapping shapes into one skin."""
    g = sum_(gs); g = modded(g, ('REMESH', dict(mode='VOXEL', voxel_size=vox, adaptivity=0)), ('SMOOTH', dict(factor=k, iterations=smooth)))
    n = sum(len(f) - 2 for f in g.f)
    if n > tris: g = modded(g, ('DECIMATE', dict(ratio=tris / n, use_symmetry=False)))
    g.sharp = sharp; return g
def sum_(gs):
    o = gs[0]
    for q in gs[1:]: o = o + q
    return o
def cut(g, *cs):
    for c in cs: g = modded(g, ('BOOLEAN', dict(operation='DIFFERENCE', object=c, solver='EXACT')))
    g.sharp = 40; return g
def shell(g, t): g = modded(g, ('SOLIDIFY', dict(thickness=t, offset=-1))); return g
def lighten(g, tris):
    n = sum(len(f) - 2 for f in g.f)
    return modded(g, ('DECIMATE', dict(ratio=tris / n))) if n > tris else g

# ---------- a part: coloured shapes that end up in one draw call
class Part:
    def __init__(s): s.l = []
    def add(s, g, col, fin='plastic', tint=0, c2=None, ax=1):
        """c2 fades the colour towards the top (ax = axis), for fur, skin, fruit and paint that is not one flat tone."""
        for q in (g if isinstance(g, list) else [g]): s.l.append((q, lin(col), FIN[fin], tint, None if c2 is None else lin(c2), ax))
        return s
    def join(s, o, pos=(0, 0, 0), r=(0, 0, 0), sc=1):
        for g, *q in o.l: s.l.append((g.at(pos, r, sc), *q))
        return s
    def solid(s): return sum_([q[0] for q in s.l])

RAYS = None
def rays(n=40):
    global RAYS
    if RAYS is None:
        RAYS = []
        for i in range(n): u = (i + .5) / n; a = i * 2.39996; q = math.sqrt(u); RAYS.append((q * math.cos(a), q * math.sin(a), math.sqrt(1 - u)))
    return RAYS
def bvh(gs): g = sum_(gs) if isinstance(gs, list) else gs; return BVHTree.FromPolygons([tuple(p) for p in g.v], g.f)
def bake(part, occ, reach=.55, ground=None, tris=None, own=None):
    """Turn a part into export arrays: position, normal, colour, finish, contact shade, tint."""
    V, N, C, F, I = [], [], [], [], []; base = 0; tot = sum(sum(len(f) - 2 for f in q[0].f) for q in part.l); keep = min(1, tris / tot) if tris else 1
    for g, col, fin, tint, c2, ax in part.l:
        if keep < 1:
            n = sum(len(f) - 2 for f in g.f); size = np.ptp(g.v, axis=0).max()
            if n < 14 or size < .07: 
                if size < .07: continue
            else: g = modded(g, ('DECIMATE', dict(ratio=max(keep, 10 / n))))
            if not g.f: continue
        m = mesh(g); m.shade_smooth()
        if g.sharp < 179: m.set_sharp_from_angle(angle=math.radians(g.sharp))
        m.calc_loop_triangles(); cn = np.empty(len(m.loops) * 3); m.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3)
        lt = np.empty(len(m.loop_triangles) * 3, int); m.loop_triangles.foreach_get('loops', lt); li = np.empty(len(m.loops), int); m.loops.foreach_get('vertex_index', li)
        key = {}; idx = []
        for l in lt:
            k = (li[l], *np.round(cn[l], 2))
            if k not in key: key[k] = len(V); V.append(g.v[li[l]]); N.append(cn[l]); t = 0; w = col
            idx.append(key[k])
            if key[k] == len(V) - 1 and len(C) < len(V):
                if c2 is not None: lo, hi = g.v[:, ax].min(), g.v[:, ax].max(); t = (g.v[li[l]][ax] - lo) / (hi - lo + 1e-9); w = col * (1 - t) + c2 * t
                C.append(w); F.append((*fin, tint))
        I += idx; bpy.data.meshes.remove(m)
    V, N, C, F = map(np.array, (V, N, C, F)); A = np.ones(len(V)); R = rays()
    for i in range(len(V)):
        n = N[i] / (np.linalg.norm(N[i]) + 1e-9); a = np.array([0, 1, 0]) if abs(n[1]) < .9 else np.array([1, 0, 0]); t = np.cross(a, n); t /= np.linalg.norm(t); b = np.cross(n, t); p = V[i] + n * .012; hit = 0
        for x, y, z in R:
            d = t * x + b * y + n * z; h = occ.ray_cast(p, d, reach) if occ else (None,) * 4
            if h[0] is not None: hit += 1 - (h[3] / reach) ** 1.5 * .75
            elif ground is not None and d[1] < -.05: q = (p[1] - ground) / -d[1]; hit += max(0, .75 * (1 - q / 1.4))
        A[i] = 1 - hit / len(R)
    I = np.array(I).reshape(-1, 3)
    if own:  # drop faces buried inside the part itself: nobody can ever see them
        def buried(p, n):
            n = n / (np.linalg.norm(n) + 1e-9); a = np.array([0, 1, 0]) if abs(n[1]) < .9 else np.array([1, 0, 0]); t = np.cross(a, n); t /= np.linalg.norm(t); b = np.cross(n, t); p = p + n * .006
            return all(own.ray_cast(p, t * x + b * y + n * z, 9)[0] is not None for x, y, z in R)
        hid = np.array([A[i] < .45 and buried(V[i], N[i]) for i in range(len(V))]); keep = np.ones(len(I), bool)
        for k, (a, b, c) in enumerate(I):
            if hid[a] and hid[b] and hid[c]:
                n = N[a] + N[b] + N[c]; keep[k] = not all(buried(q, n) for q in ((V[a] + V[b] + V[c]) / 3, (V[a] + V[b]) / 2, (V[b] + V[c]) / 2, (V[a] + V[c]) / 2))
        I = I[keep]; used = np.unique(I); re = np.zeros(len(V), int); re[used] = np.arange(len(used)); V, N, C, F, A, I = V[used], N[used], C[used], F[used], A[used], re[I]
    return dict(p=V, n=N, c=C, f=F, a=np.clip(A, .08, 1), i=I.ravel())

def write(path, parts):
    """One gzipped binary file: json index, then position f32, normal i8x4, tone u8x4 (sqrt colour, roughness), finish u8x4 (metal, glow, shade, tint), u16 indices."""
    head = {}; blob = bytearray()
    for name, q in parts.items():
        n = len(q['p']); assert n < 65536, name; lo = q['p'].min(0); sz = np.maximum(np.ptp(q['p'], axis=0), 1e-6)
        pos = np.round((q['p'] - lo) / sz * 65535).astype('<u2'); nor = np.zeros((n, 4), 'i1'); nor[:, :3] = np.round(q['n'] / (np.linalg.norm(q['n'], axis=1, keepdims=True) + 1e-9) * 127)
        ton = np.round(np.clip(np.hstack([np.sqrt(q['c']), q['f'][:, :1]]), 0, 1) * 255).astype('u1'); fin = np.round(np.clip(np.column_stack([q['f'][:, 1], q['f'][:, 2], q['a'], q['f'][:, 3]]), 0, 1) * 255).astype('u1'); idx = q['i'].astype('<u2')
        off = len(blob)
        for a in (pos, nor, ton, fin, idx):
            blob += a.tobytes()
            while len(blob) % 4: blob += b'\0'
        head[name] = [off, n, len(idx), [round(float(x), 5) for x in lo], [round(float(x), 5) for x in sz]]
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    z = gzip.compress(struct.pack('<I', len(j)) + j + blob, 9, mtime=0); open(path, 'wb').write(z); return len(z)

def read(path):
    """The reverse of write(): so a few models can be rebuilt without redoing them all."""
    z = gzip.decompress(open(path, 'rb').read()); n, = struct.unpack('<I', z[:4]); head = json.loads(z[4:4 + n]); blob = z[4 + n:]; out = {}; pad = lambda v: (v + 3) & ~3
    for name, (off, c, ni, lo, sz) in head.items():
        pos = np.frombuffer(blob, '<u2', c * 3, off).reshape(-1, 3); o = off + pad(c * 6); nor = np.frombuffer(blob, 'i1', c * 4, o).reshape(-1, 4); ton = np.frombuffer(blob, 'u1', c * 4, o + c * 4).reshape(-1, 4) / 255; fin = np.frombuffer(blob, 'u1', c * 4, o + c * 8).reshape(-1, 4) / 255; idx = np.frombuffer(blob, '<u2', ni, o + c * 12)
        out[name] = dict(p=np.array(lo) + pos / 65535 * np.array(sz), n=nor[:, :3] / 127, c=ton[:, :3] ** 2, f=np.column_stack([ton[:, 3], fin[:, 0], fin[:, 1], fin[:, 3]]), a=fin[:, 2], i=idx)
    return out
