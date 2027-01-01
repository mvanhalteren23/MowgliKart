// Puts everything that changed since a released version into one file for the game's "mods" folder, so new courses do not need a new install.
//   node native/tools/pack.mjs <commit of the installed version> [out/mowgli.pack]
// Only files from native/assets go in. If native/src changed too, the game itself is different and it needs a proper install: this stops and says so.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), A = path.join(ROOT, 'native/assets');
/** @param {[string, Buffer][]} files */
export function pack(files, engine) { const seen = new Set(); for (const [n] of files) { if (!/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(n) || n.includes('..') || n.length >= 80) throw new Error('that name cannot go in a pack: ' + n); if (seen.has(n)) throw new Error('twice in the pack: ' + n); seen.add(n); } return Buffer.concat([Buffer.from(`MOWGLI-PACK 1 ${engine}\n${files.map(([n, b]) => `${b.length} ${n}\n`).join('')}\n`), ...files.map(([, b]) => b)]); }
export const engine = () => +/ENGINE = (\d+)/.exec(fs.readFileSync(path.join(ROOT, 'native/src/core/mods.h'), 'utf8'))[1];
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [since, out = 'mowgli.pack'] = process.argv.slice(2); if (!since) { console.log('Which version is on the Xbox? Give its commit.'); process.exit(1); }
  const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8' }).split('\n').filter(Boolean), changed = (p) => [...new Set([...git('diff', '--name-only', since, '--', p), ...git('ls-files', '--others', '--exclude-standard', '--', p)])];
  const core = changed('native/src').filter((f) => !f.startsWith('native/src/test/')), shaders = changed('native/assets/shaders'); if (core.length || shaders.length) { console.log('These need a proper install, a pack is not enough:\n  ' + [...core, ...shaders].join('\n  ')); process.exit(1); }
  const files = changed('native/assets').filter((f) => fs.existsSync(path.join(ROOT, f))).map((f) => [path.basename(f), fs.readFileSync(path.join(ROOT, f))]); if (!files.some(([n]) => n === 'game.js')) files.push(['game.js', fs.readFileSync(path.join(A, 'game.js'))]);
  const b = pack(files, engine()); fs.writeFileSync(out, b); console.log(`${out}: ${files.length} files, ${(b.length / 1048576).toFixed(1)} MB`);
}
