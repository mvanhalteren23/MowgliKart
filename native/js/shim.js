// The few browser things the shared game code expects.
const say = (...a) => N.log(a.map((v) => (v instanceof Error ? v.message + '\n' + v.stack : typeof v === 'object' ? JSON.stringify(v) : String(v))).join(' '));
globalThis.console = { log: say, warn: say, error: say, info: say, debug() {} };
globalThis.performance ??= { now: () => N.now() };
globalThis.self = globalThis;
globalThis.localStorage = { getItem: () => N.load() || null, setItem: (k, v) => N.save(v) };
const wait = []; globalThis.after = (ms, f) => { wait.push([N.now() + ms, f]); }; globalThis.setTimeout ??= (f, ms) => after(ms, f); globalThis.clearTimeout ??= () => {};
globalThis.timers = () => { const t = N.now(); for (let i = wait.length; i-- > 0; ) if (wait[i][0] <= t) { const [[, f]] = wait.splice(i, 1); f(); } };
