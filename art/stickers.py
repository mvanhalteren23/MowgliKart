"""python3 art/stickers.py : photographs the game's own models with Cycles, cuts them out with a white border and adds them to the native icon sheet."""
import bpy, sys, os, json, struct, gzip, math, numpy as np
from PIL import Image, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'native', 'assets'); lib = {}
for f in ('models.bin', 'extras.bin', 'scenery.bin'):
    b = open(f'{R}/{f}', 'rb').read(); n = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + n])
    for k, v in h.items(): lib[k] = (b, 4 + n + v[0], *v[1:])
pad = lambda v: (v + 3) & ~3
def load(name, tint=None):
    b, o, n, ni, lo, sz = lib[name]; q = np.frombuffer(b, '<u2', n * 3, o).reshape(-1, 3) / 65535 * np.array(sz) + np.array(lo); e = o + pad(n * 6) + n * 4; tone = np.frombuffer(b, 'u1', n * 4, e).reshape(-1, 4) / 255; fin = np.frombuffer(b, 'u1', n * 4, e + n * 4).reshape(-1, 4) / 255; ix = np.frombuffer(b, '<u2', ni, e + n * 8).reshape(-1, 3)
    c = tone[:, :3] ** 2 * (.55 + .45 * fin[:, 2:3]); c = np.where(fin[:, 3:4] > .5, np.array(tint or (1, 1, 1)), c); return q, ix, c, fin[:, 1]
mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; gl = nt.nodes.new('ShaderNodeVertexColor'); gl.layer_name = 'g'; bs.inputs['Roughness'].default_value = .45; nt.links.new(at.outputs[0], bs.inputs['Base Color']); nt.links.new(at.outputs[0], bs.inputs['Emission Color']); nt.links.new(gl.outputs[0], bs.inputs['Emission Strength']); nt.links.new(bs.outputs[0], out.inputs[0])
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 440; sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.85, .93, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
s = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); s.data.energy = 3.2; s.data.angle = .3; s.rotation_euler = (.7, .35, .4); sc.collection.objects.link(s)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; sc.collection.objects.link(cam); sc.camera = cam
def shoot(parts, turn=.5, tilt=.12):
    obs = []; allv = []; cy, sy, ct, st = math.cos(turn), math.sin(turn), math.cos(tilt), math.sin(tilt)
    for name, pos, rx, k, tint in parts:
        v, f, c, g = load(name, tint); v = v * k; a, b = math.cos(rx), math.sin(rx); v = np.column_stack([v[:, 0], v[:, 1] * a - v[:, 2] * b, v[:, 1] * b + v[:, 2] * a]) + np.array(pos); v = np.column_stack([v[:, 0] * cy + v[:, 2] * sy, v[:, 1], -v[:, 0] * sy + v[:, 2] * cy]); v = np.column_stack([v[:, 0], v[:, 1] * ct - v[:, 2] * st, v[:, 1] * st + v[:, 2] * ct]); w3 = np.column_stack([v[:, 0], -v[:, 2], v[:, 1]])
        m = bpy.data.meshes.new(name); m.from_pydata([tuple(p) for p in w3], [], [tuple(map(int, t)) for t in f]); m.shade_smooth(); m.set_sharp_from_angle(angle=.9)
        for nm, dat in (('c', np.column_stack([c, np.ones(len(c))])), ('g', np.column_stack([g * 1.2] * 3 + [np.ones(len(g))]))): l = m.color_attributes.new(nm, 'FLOAT_COLOR', 'POINT'); l.data.foreach_set('color', dat.astype('f4').ravel())
        m.materials.append(mat); ob = bpy.data.objects.new(name, m); sc.collection.objects.link(ob); obs.append(ob); allv.append(w3)
    V = np.vstack(allv); lo, hi = V.min(0), V.max(0); mid = (lo + hi) / 2; cam.location = (mid[0], lo[1] - 10, mid[2]); cam.rotation_euler = (math.pi / 2, 0, 0); cam.data.ortho_scale = max(hi[0] - lo[0], hi[2] - lo[2]) * 1.16; sc.render.filepath = '/tmp/st.png'; bpy.ops.render.render(write_still=True)
    for ob in obs: me = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    im = Image.open('/tmp/st.png').convert('RGBA'); al = im.getchannel('A').point(lambda v: 255 if v > 90 else 0); fat = al.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(2.4)).point(lambda v: min(255, max(0, (v - 90) * 4))); b = Image.new('RGBA', im.size, (255, 253, 246, 255)); b.putalpha(fat); b.alpha_composite(im); return b.resize((244, 244), Image.LANCZOS)
P = lambda n, pos=(0, 0, 0), rx=0, k=1, t=None: (n, pos, rx, k, t)
def giant(n, sh, hd): return [P(f'{n}.body'), P(f'{n}.head', hd, -.1), P(f'{n}.jaw', hd, .5), P(f'{n}.arm', (sh[0], sh[1], 0), -2.5), P(f'{n}.arm', (-sh[0], sh[1], 0), -2.5)]
def head(n, ey, extra=()): return [P(f'{n}.head'), *([P(f'{n}.eyes', (0, ey, 0))] if f'{n}.eyes' in lib else []), *([P(f'{n}.open')] if f'{n}.open' in lib else []), *extra]
WANT = dict(
    s_yeti=(giant('yeti', (.44, 1.12), (0, 1.32, .08)), .35), s_gorilla=(giant('gorilla', (.56, 1.06), (0, 1.24, .14)), .35), s_octo=([P('octo.head')], .45), s_dragon=([P('dragon.head'), P('dragon.jaw', rx=.45)], .7), s_crane=([P('crane.magnet')], .3),
    s_star=([P('props.star')], .35), s_crate=([P('props.crate')], .6), s_tnt=([P('props.tnt')], .4), s_snowman=([P('props.snow1', (0, .6, 0)), P('props.snow2', (0, 1.45, 0)), P('props.snow3', (0, 2.05, 0))], .4), s_balloon=([P('props.balloon', t=(.9, .06, .03))], .3), s_pin=([P('props.pin')], .3), s_melon=([P('props.melon')], .5), s_lantern=([P('props.lantern')], .3), s_ball=([P('props.ball')], .6), s_blockM=([P('props.blockM')], .6), s_cone=([P('props.cone')], .4), s_pot=([P('props.pot')], .4),
    s_mowgli=(head('mowgli', .045), .35), s_mads=(head('mads', .045), -.35), s_trex=(head('trex', .3, [P('trex.jaw0', (0, 0, .02), .4)]), .6), s_bear=(head('bear', .12), .3), s_robot=(head('robot', .17), .3), s_luna=(head('luna', .15), .4), s_chicken=(head('chicken', .16), .5),
    s_volcano=([P('mark.lava.0~')], .3), s_cake=([P('mark.candy.0')], .3), s_rocket=([P('mark.moon.0')], .5), s_castle=([P('mark.witch.0')], .35), s_butte=([P('mark.canyon.0')], .3), s_train=([P('ft.train.0')], .7), s_ring=([P('ft.ring.0')], .45),
    p_crane=([P('pp.bird.0'), P('pp.wing.0'), P('pp.wing.1')], .75), p_boat=([P('pp.sail.0')], .5), p_plane=([P('pp.gate.1~')], .3), p_pencil=([P('pp.crate.0')], .4), s_pie=([P('pd.pie.0')], .5), s_podium=([P('pd.podium.0')], .35), s_line=([P('pd.gate.0')], .4), s_mine=([P('mine.body')], .6), s_ufo=([P('ufo.body')], .5), **{f'h_{n}': ([P(f'hats.{n}')], .4) for n in ('crown', 'party', 'cowboy', 'pirate', 'wizard', 'viking', 'chef', 'frog', 'halo')})
if __name__ == '__main__':
    at_ = json.load(open(f'{R}/icons.json')); at_ = {k: v for k, v in at_.items() if k[:2] not in ('s_', 'h_', 'p_')}; im = Image.open(f'{R}/icons.png').convert('RGBA'); n = len(at_); ROWS = 10; sheet = Image.new('RGBA', (2048, ROWS * 256)); sheet.paste(im, (0, 0)); used = {(v[0], v[1]) for v in at_.values()}; free = [(x * 256, y * 256) for y in range(ROWS) for x in range(8) if (x * 256, y * 256) not in used]; print(n, 'icons kept,', len(free), 'free,', len(WANT), 'stickers')
    for (k, (p, t)), (x, y) in zip(WANT.items(), free): sheet.paste(Image.new('RGBA', (256, 256)), (x, y)); sheet.paste(shoot(p, t), (x + 6, y + 6)); at_[k] = [x, y, 256, 256]
    sheet.save(f'{R}/icons.png', optimize=True); json.dump(at_, open(f'{R}/icons.json', 'w')); sheet.crop((0, 0, 2048, 2048)).resize((1024, 1024)).save('/tmp/ns/stick.png')
