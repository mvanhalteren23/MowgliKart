"""Photos of every course for the menus. Two steps:
  python3 native/tools/thumbs.py shoot <karttest> <outdir>     five frames out of each course's fly-over
  python3 native/tools/faces.py shoot <karttest> <facedir>     every driver against the sky
  python3 native/tools/thumbs.py pack <outdir> <facedir>       one frame each (thumbs.json here says which, or the first) and the faces, into native/assets/thumbs.jpg + thumbs.json
They are loaded underneath the icons, in the same texture, so the sheet has to be exactly as wide as icons.png."""
import sys, os, json, subprocess, glob
from PIL import Image, ImageEnhance
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W, H = 400, 225
PICK = json.load(open(ROOT + '/native/tools/thumbs.json')) if os.path.exists(ROOT + '/native/tools/thumbs.json') else {}
def ids(): return subprocess.run(['node', '-e', "Promise.all(['tracks','tracks2','tracks-test','tracks-home','pages','modes'].map((f)=>import('%s/src/sim/'+f+'.js'))).then(([a,b,c,d,e,m])=>console.log([...a.TRACKS,...b.WILDSIDE,...c.TESTS,...d.HOME,...e.PAGES].map((t)=>t.id).join(' ')+' '+m.ARENAS.map((t)=>'!'+t.id).join(' ')))" % ROOT], capture_output=True, text=True).stdout.split()
if sys.argv[1] == 'shoot':
    exe, out = sys.argv[2:4]; os.makedirs(out, exist_ok=True); only = sys.argv[4:]; l = ['size 800 450', 'pad 0', 'run 0.05', 'js T.G.bare=1']
    for n in ids():
        c = n.strip('!')
        if only and c not in only: continue
        l += [f'js T.quick("{c}",{{bot:1,time:"day",sky:"clear",film:1{",mode:" + chr(34) + "battle" + chr(34) if n[0] == "!" else ""}}});T.skip(0.1)', 'run 0.05']
        for i in range(5): l += [f'js T.skip({1.5 if i == 0 else 3.2})', 'run 0.05', f'shot {c}_{i}']
    open(out + '/script.txt', 'w').write('\n'.join(l) + '\n'); sys.exit(subprocess.run([exe, ROOT + '/native/assets/', out + '/', out + '/script.txt']).returncode)
out = sys.argv[2]; L = [n.strip('!') for n in ids()]; cols = 2048 // W; w0 = 2048 // cols; rows = (len(L) + cols - 1) // cols; import faces as F; D = [d for d, _ in F.drivers()]; FS = 200; sheet = Image.new('RGB', (2048, rows * H + (len(D) + 9) // 10 * FS)); at = {}; y0 = Image.open(ROOT + '/native/assets/icons.png').size[1]
for i, n in enumerate(L):
    f = f'{out}/{n}_{PICK.get(n, 0)}.png'
    if not os.path.exists(f): print('missing', n); continue
    im = Image.open(f).convert('RGB'); k = 50 / 450; im = im.crop((0, int(im.height * k), im.width, int(im.height * (1 - k)))) if False else im; im = ImageEnhance.Color(im.resize((W, H), Image.LANCZOS)).enhance(1.12); x, y = (i % cols) * W, i // cols * H; sheet.paste(im, (x, y)); at[n] = [x + 1, y0 + y + 1, W - 2, H - 2]
for i, n in enumerate(D): x, y = i % 10 * FS, rows * H + i // 10 * FS; sheet.paste(F.cut(sys.argv[3], n, FS), (x, y)); at['face_' + n] = [x + 1, y0 + y + 1, FS - 2, FS - 2]
sheet.save(ROOT + '/native/assets/thumbs.jpg', quality=84); json.dump(at, open(ROOT + '/native/assets/thumbs.json', 'w')); print(len(at), 'pictures', os.path.getsize(ROOT + '/native/assets/thumbs.jpg') // 1024, 'KB', sheet.size)
