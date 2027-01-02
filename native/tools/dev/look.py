"""Pictures of a course from places along the road:  python3 native/tools/dev/look.py <karttest> <outdir> <course> "s,lat,up>s2,lat2,up2" ...
s is metres from the line (or a fraction of the lap below 1 with a dot), lat metres right of the middle, up metres above the road. After > is where to look."""
import sys, os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); exe, out, course, *spots = sys.argv[1:]; os.makedirs(out, exist_ok=True); extra = os.environ.get('OPT', '')
o = ['size %s' % os.environ.get('SIZE', '960 540'), 'pad 0', 'js globalThis.LOOK=(a,b)=>{const T=T0().track??T0().T,f=([s,l,u])=>{if(s<1&&s>0)s*=T.length;const p=T.point(T.wrap(s),0),c=Math.cos(p.a),n=Math.sin(p.a);return [p.x-c*l,p.y+u,p.z+n*l]};T1().film=true;T1().eye=[...f(a),...f(b)];};globalThis.T0=()=>globalThis.T.view.race;globalThis.T1=()=>globalThis.T.view', f'js T.G.bare=1;T.quick("{course}",{{bot:1,time:"{os.environ.get("TIME", "day")}",sky:"clear"{"," + extra if extra else ""}}});T.skip({os.environ.get("SKIP", "9")})']
for i, sp in enumerate(spots): a, b = sp.split('>'); o += [f'js LOOK([{a}],[{b}]);T.skip(0.4);LOOK([{a}],[{b}])', 'run 0.03', f'shot {course}_{i}']
open(out + '/look.txt', 'w').write('\n'.join(o) + '\n'); r = subprocess.run([exe, ROOT + '/native/assets/', out + '/', out + '/look.txt'], capture_output=True, text=True).stdout; print('\n'.join(l for l in r.split('\n') if 'SCRIPT' in l or l.strip().startswith('at ')) or 'fine')
from PIL import Image
I = [Image.open(f'{out}/{course}_{i}.png').convert('RGB') for i in range(len(spots))]; w, h = I[0].size; c = 2; S = Image.new('RGB', (w * c, h * ((len(I) + c - 1) // c)))
for i, m in enumerate(I): S.paste(m, (i % c * w, i // c * h))
S.save(f'{out}/{course}.jpg', quality=86)
