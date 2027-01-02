"""Cuts the drivers' faces out of pictures taken against a plain sky (see `shoot`), and lays each on a card of its own colour. Used by thumbs.py pack.
  python3 native/tools/faces.py shoot <karttest> <outdir>"""
import sys, os, json, subprocess
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def drivers(): return json.loads(subprocess.run(['node', '-e', "import('%s/src/sim/roster.js').then((a)=>console.log(JSON.stringify(a.DRIVERS.map((d)=>[d.id,d.helmet]))))" % ROOT], capture_output=True, text=True).stdout)
CARD = dict(mowgli='#1f9a8c', mads='#3d8fd8', luna='#e05a4a', robot='#f0a030', trex='#e8c040', chicken='#e8553a', nick='#4a6fb0', patrick='#e0a838', adam='#5a8fd0', bluejay='#f2c14a', bear='#6fb45a', sarah='#5ac0c8', naomi='#8fc83a', horse='#d8b04a', grandpa='#9a6ad0', matt='#ff9a3a', iver='#4a9a5a', elias='#f0b83a', olive='#f0c850', emerson='#5fb0e8', pearson='#e8405a', tyler='#c8965a', serge='#f08a3a', dave='#4ab8c0')
BIG = dict(dave=1.14, tyler=1.24, elias=1.12, naomi=1.22, iver=1.12, grandpa=1.14, olive=1.1, patrick=1.1, nick=1.08, robot=1.3, luna=1.08, adam=1.08, bluejay=1.1) # how much wider to look, for hats and the like
def shoot(exe, out, *only):
    os.makedirs(out, exist_ok=True); o = ['size 1280 720', 'pad 0', 'run 0.05', 'js T.G.bare=1;T.quick("arenaB",{mode:"battle",bot:1,time:"day",sky:"clear"});T.skip(5);T.still.pose={ry:0,L:[.36,.1,.1],R:[-.36,.1,.1],hy:.3,hz:.05,hx:-.03,F:[[.15,0,.02],[-.15,0,.02]]};T.view.film=true;T.view.eye=[0,60,0,0.01,70,0];T.view.stage.length=0;T.G.paused=true', 'run 0.06', 'shot bg0']
    for n in [d for d, _ in drivers() if not only or d in only]: o += [f'js T.G.paused=false;T.view.stage.length=0;T.view.setStage(0,T.KARTS[0],T.DR.find(d=>d.id==="{n}"),[420,0,1080,1080],"none",{{}},true);T.view.stage[0].t=0;T.view.stage[0].m.rig.blink=9;T.skip(0.9);T.G.paused=true;T.view.stage[0].m.root.rotation.y=0.1', 'run 0.06', f'shot {n}_0']
    open(out + '/script.txt', 'w').write('\n'.join(o) + '\n'); return subprocess.run([exe, ROOT + '/native/assets/', out + '/', out + '/script.txt']).returncode
def cut(out, n, S):
    a = np.asarray(Image.open(f'{out}/{n}_0.png').convert('RGB'), float) / 255; b = np.asarray(Image.open(out + '/bg0.png').convert('RGB'), float) / 255; d = np.abs(a - b).max(2); R, G, B = a[..., 0], a[..., 1], a[..., 2]; hue = (G - R) / np.maximum(B - R, .02); sky = np.clip(((B - R) / np.maximum(B, .01) - .18) / .16, 0, 1) * (hue > .42) * (hue < .9) * (B > .55); k_ = (1 - sky) * np.clip((d - .05) / .08, 0, 1); core = nd.binary_fill_holes(nd.binary_opening(k_ > .5, iterations=1)); core = nd.binary_fill_holes(d > .12) if n == 'bluejay' else core; lab, k = nd.label(core) # the glow round bright things is as blue as the sky, so blueness tells them apart
    if k > 1: big = max(range(1, k + 1), key=lambda i: (lab == i).sum()); near = nd.binary_dilation(lab == big, iterations=9); core = np.isin(lab, [i for i in range(1, k + 1) if (near & (lab == i)).any()])
    al = k_ * nd.binary_dilation(core, iterations=1); al[nd.binary_erosion(core, iterations=1)] = 1; al = nd.gaussian_filter(al, .5)
    if n == 'bluejay': al[:] = 1 # his bowl is clear: the sky stays
    ys, xs = np.where(core); top, bot = ys.min(), ys.max(); w = 226 * BIG.get(n, 1); head = core[top:top + int(w * .8)]; hx = np.where(head.any(0))[0]; cx = (hx.min() + hx.max()) / 2; x0, y0 = int(cx - w / 2), int(top - w * .045)
    c = np.array([int(CARD[n][i:i + 2], 16) for i in (1, 3, 5)]) / 255; H, W = d.shape; Y, X = np.mgrid[0:H, 0:W]; r = np.hypot(X - cx, Y - y0 - w * .4) / w; bg = c[None, None] * (1.25 - .62 * np.clip(r, 0, 1))[..., None]; im = np.clip(a * al[..., None] + bg * (1 - al[..., None]), 0, 1); im = Image.fromarray((im * 255).astype(np.uint8)).crop((x0, y0, x0 + int(w), y0 + int(w))).resize((S, S), Image.LANCZOS); return im
if __name__ == '__main__' and sys.argv[1] == 'shoot': sys.exit(shoot(*sys.argv[2:]))
