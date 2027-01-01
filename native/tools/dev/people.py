"""Puts newly modelled drivers into the game without touching anybody else:
  python3 art/build.py iver olive        models them, into /tmp/mk-native
  python3 native/tools/dev/people.py iver olive
Never run `art/build.py native` for this: it writes the browser version's older people over the game's."""
import sys, os, gzip, tempfile
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); sys.path.insert(0, R + '/art')
from kit import read, write
who, N, S = set(sys.argv[1:]), R + '/native/assets/', '/tmp/mk-native/'
if not who: sys.exit(__doc__)
def parts(path):
    d = open(path, 'rb').read(); f = tempfile.mktemp(); open(f, 'wb').write(d if d[:2] == b'\x1f\x8b' else gzip.compress(d, 1)); q = read(f); os.remove(f); return q
for f in ('models.bin', 'stand.bin'):
    new, old = parts(S + f), parts(N + f); keep = {k: v for k, v in old.items() if k.split('.')[0] not in who}; keep.update({k: v for k, v in new.items() if k.split('.')[0] in who})
    t = tempfile.mktemp(); write(t, keep); open(N + f, 'wb').write(gzip.open(t).read()); os.remove(t); print(f, len(keep), 'parts')
