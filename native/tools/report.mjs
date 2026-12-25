// Reads the game's performance log and says what it means. Give it any mix of: text copied from the code on the TV, photos of the code, log.json, code.txt.
//   node native/tools/report.mjs photo.jpg            node native/tools/report.mjs new.txt --before old.txt
import { readFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { decode, judge, MODES } from '../js/log.js';
const PY = `import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); out = []
def go(g):
    for d in (cv2.QRCodeDetectorAruco(), cv2.QRCodeDetector()):
        try:
            ok, t, *_ = d.detectAndDecodeMulti(g)
            for q in (t if ok else []):
                if q and q not in out: out.append(q)
        except cv2.error: pass
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); m = max(g.shape)
for s in (1, 1600 / m, 2400 / m, 3200 / m, 1100 / m):
    h = cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    for f in (h, cv2.GaussianBlur(h, (3, 3), 0), cv2.createCLAHE(2., (8, 8)).apply(h)): 
        go(f)
        if out: break
    if out: break
print('\\n'.join(out))`;
const read = (f) => { if (/\.(png|jpe?g|webp|heic)$/i.test(f)) { const t = execFileSync('python3', ['-c', PY, f]).toString(); if (!t.trim()) console.error(`No code could be read in ${f}`); return decode(t); } const t = readFileSync(f, 'utf8'); if (t.trim()[0] !== '{') return decode(t); const d = JSON.parse(t); return { dev: { ...d.dev, memory: Math.round(d.most ?? 0) + 'MB' }, runs: Object.fromEntries(Object.entries(d.runs).map(([k, q]) => [k, { ...q, back: q.ev?.back, stuck: q.ev?.stuck, worst: q.worst?.[0] ? q.worst[0].slice(1, 3).join('@') : '' }])), issues: Object.values(d.issues) }; };
const join = (l) => l.map(read).reduce((a, b) => ({ dev: b.dev ?? a.dev, parts: [...(a.parts ?? []), ...(b.parts ?? [])], runs: { ...a.runs, ...b.runs }, issues: [...a.issues, ...b.issues] }), { runs: {}, issues: [] });
const args = process.argv.slice(2), cut = args.indexOf('--before'), now = join(cut < 0 ? args : args.slice(0, cut)), old = cut < 0 ? null : join(args.slice(cut + 1)); if (!args.length) { console.log('Which file?'); process.exit(1); }
const way = Object.fromEntries(Object.entries({ R: 'single', G: 'cup', T: 'trial', B: 'battle', H: 'boss', W: 'watch' }).map(([k, v]) => [k, MODES[v]])), name = (k) => { const [c, m, x] = k.split('.'); return `${c}, ${way[m[0]] ?? m} x${m[1]}${m.endsWith('m') ? ' mirrored' : ''}${x ? ' ' + x : ''}`; }, pad = (s, n) => String(s).padEnd(n), num = (s, n = 8) => String(s).padStart(n);
const D = now.dev ?? {}; console.log(`Version ${D.version ?? '?'} on ${D.console ?? '?'}, ${D.hz ?? '?'} pictures a second, ${D.size ?? ''} ${D.memory && D.memory !== '0MB' ? 'may use ' + D.memory : ''}`); if (now.parts?.length) { const n = +now.parts[0].split('/')[1], got = new Set(now.parts); if (got.size < n) console.log(`Only ${got.size} of ${n} codes given`); }
const R = Object.entries(now.runs).map(([k, q]) => ({ k, ...q, ...judge(q) })).sort((a, b) => Math.max(b.chip, b.cpu) - Math.max(a.chip, a.cpu));
console.log('\n' + pad('course and mode', 34) + ['ms', 'slow5%', 'worst', 'chip%', 'cpu%', 'sharp%', 'stutter', 'draws', 'Mtris', 'MB', 'load'].map((t) => num(t)).join('') + '  heaviest  verdict'); for (const q of R) { const o = old?.runs[q.k], d = o ? judge(o) : null, diff = d && q.chip >= 0 && Math.abs(q.chip - d.chip) > 4 ? `  (${q.chip > d.chip ? 'up' : 'down'} from ${d.chip}%)` : ''; console.log(pad(name(q.k), 34) + [q.ms, q.p95, q.max, q.chip < 0 ? '?' : q.chip, q.cpu, q.res, q.hits, q.draws, q.tris, q.mem, q.load].map((t) => num(t)).join('') + `  ${num(q.heavy + '%', 4)}      ${q.word}${diff}${q.worst ? ' worst ' + q.worst : ''}${q.stuck ? ' STUCK ' + q.stuck[0] : ''}`); }
if (R.length) { const c = R.map((q) => q.chip).filter((v) => v >= 0), m = Math.max(...c), p = Math.max(...R.map((q) => q.cpu)); console.log(`\nBusiest: graphics chip ${c.length ? m + '%' : 'unknown'}, processor ${p}%. ${!c.length ? '' : m < 60 && p < 60 ? `Room for about ${(80 / Math.max(1, m)).toFixed(1)} times the graphics work everywhere.` : 'Look at the top of the list first.'}`); const back = R.filter((q) => q.back).sort((a, b) => b.back[0] - a.back[0]).slice(0, 5); if (back.length) console.log('Put back on the road most: ' + back.map((q) => `${name(q.k)} ${q.back[0]} times, mostly near ${Math.round((q.back[1] * 100) / 16)}%`).join('; ')); }
console.log(now.issues.length ? '\nProblems' : '\nNo problems'); for (const q of now.issues.sort((a, b) => b.n - a.n)) console.log(`  ${q.kind} x${q.n} at ${q.where}: ${q.text}${q.more ? '\n      ' + q.more : ''}`);
