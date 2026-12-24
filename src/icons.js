const S = (b) => `<svg viewBox="0 0 64 64" aria-hidden="true">${b}</svg>`, o = 'stroke="#0d2f38" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const at = (f, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${f}</g>`;
const can = `<path d="M18 14h28l3 6v28l-3 6H18l-3-6V20z" fill="#e8322c" ${o}/><path d="M15 24h34v18H15z" fill="#fff3d6"/><path d="M34 22l-9 12h6l-2 10 10-13h-6l3-9z" fill="#f5a81f"/><path d="M19 9h26l1 5H18z" fill="#d9dee6" ${o}/><path d="M30 9l6-5" ${o}/>`;
const nana = `<path d="M46 8c4 20-6 42-34 46-4 0-5-5-1-6C28 42 36 28 38 10z" fill="#ffd92e" ${o}/><path d="M37 11l1-6 7-1 2 6z" fill="#7a5a1a" ${o}/><path d="M42 20c0 12-8 24-22 30" fill="none" stroke="#e0a81a" stroke-width="3" stroke-linecap="round"/>`;
const rkt = `<path d="M52 8c2 14-4 26-18 36l-12-12C32 18 40 9 52 8z" fill="#f7f2e6" ${o}/><path d="M52 8c1 6 0 11-2 16L38 12c4-3 9-4 14-4z" fill="#e8322c" ${o}/><path d="M24 30l-12 4 8 6zM34 42l-4 12-6-8z" fill="#e8322c" ${o}/><path d="M18 42c-6 2-8 8-9 14 6-1 12-3 14-9z" fill="#ffb52e" ${o}/>`;
export const ICON = {
  soda: S(can), soda3: S(at(can, -4, 0, 0.62) + at(can, 28, 0, 0.62) + at(can, 11, 20, 0.68)),
  banana: S(nana), banana3: S(at(nana, -4, -2, 0.66) + at(nana, 24, 2, 0.66) + at(nana, 8, 20, 0.7)),
  sling: S(`<path d="M32 60V38M32 40C18 36 14 24 14 10M32 40c14-4 18-16 18-30" fill="none" stroke="#0d2f38" stroke-width="13" stroke-linecap="round"/><path d="M32 60V38M32 40C18 36 14 24 14 10M32 40c14-4 18-16 18-30" fill="none" stroke="#a8683a" stroke-width="7" stroke-linecap="round"/><path d="M14 14q18 14 36 0" fill="none" stroke="#e8322c" stroke-width="4"/><circle cx="32" cy="20" r="7" fill="#b9c2cd" ${o}/>`),
  missile: S(rkt), missile3: S(at(rkt, -5, 14, 0.64) + at(rkt, 24, 22, 0.64) + at(rkt, 14, -4, 0.68)),
  boom: S(`<rect x="7" y="18" width="50" height="34" rx="6" fill="#2b3440" ${o}/><path d="M18 18v-7h28v7" fill="none" ${o}/><circle cx="20" cy="37" r="9" fill="#ff4fc3" ${o}/><circle cx="44" cy="37" r="9" fill="#3fd0ff" ${o}/><circle cx="20" cy="37" r="3" fill="#fff"/><circle cx="44" cy="37" r="3" fill="#fff"/><path d="M28 24h8" stroke="#ffd21f" stroke-width="4" stroke-linecap="round"/>`),
  snow: S(`<circle cx="32" cy="34" r="22" fill="#fff" ${o}/><path d="M18 40a18 18 0 0 0 26 8" fill="none" stroke="#a8cfe6" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="27" r="4" fill="#dceefa"/>`),
  hen: S(`<path d="M12 36c0-10 9-14 18-13 2-9 14-11 18-3 3 6-1 9-1 14 0 12-9 18-19 18S12 46 12 36z" fill="#fffaf0" ${o}/><path d="M34 13c1-6 5-5 6-1 3-4 7-1 5 3" fill="#e8432e" ${o}/><path d="M50 25l9 3-9 4z" fill="#f5b81f" ${o}/><circle cx="43" cy="24" r="3" fill="#0d2f38"/><path d="M20 36c4 8 12 8 15 1" fill="none" ${o}/><path d="M6 32l6 3M4 42l8-1" ${o}/>`),
  bubble: S(`<circle cx="32" cy="32" r="23" fill="#9fe8ff" fill-opacity=".75" ${o}/><path d="M19 28c2-7 7-10 12-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
  roar: S(`<path d="M12 28C10 12 54 12 52 28c4 18-6 28-20 28S8 46 12 28z" fill="#eef6ff" ${o}/><path d="M19 30c2-8 24-8 26 0 2 14-4 20-13 20s-15-6-13-20z" fill="#7fb4e6"/><circle cx="26" cy="30" r="3" fill="#0d2f38"/><circle cx="38" cy="30" r="3" fill="#0d2f38"/><path d="M24 38h16c0 10-16 10-16 0z" fill="#8a2430" ${o}/><path d="M27 38l2 4 2-4M34 38l2 4 2-4" fill="#fff"/>`),
  comet: S(`<path d="M4 50L34 22M8 58l28-28M4 40l24-20" stroke="#ff4fc3" stroke-width="5" stroke-linecap="round"/><path d="M42 8l5 11 12 1-9 8 3 12-11-6-10 6 2-12-9-8 12-1z" fill="#ffd21f" ${o}/>`),
  coin: S(`<circle cx="32" cy="32" r="23" fill="#ffc91f" ${o}/><path d="M32 20v24" stroke="#c98210" stroke-width="7" stroke-linecap="round"/>`),
  cup: S(`<path d="M18 10h28v16c0 10-6 15-14 15s-14-5-14-15z" fill="#f5b81f" ${o}/><path d="M18 14H9c0 10 4 14 10 14M46 14h9c0 10-4 14-10 14" fill="none" ${o}/><path d="M28 41h8v8h-8zM21 49h22v7H21z" fill="#c98210" ${o}/>`),
};
export const btn = (b) => `<b class="btn b-${b.toLowerCase()}">${b}</b>`;
