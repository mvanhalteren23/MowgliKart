const S = (b) => `<svg viewBox="0 0 64 64" aria-hidden="true">${b}</svg>`, o = 'stroke="#0d2f38" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const bottle = (x, s = 1) => `<g transform="translate(${x} ${32 - 32 * s}) scale(${s})"><path d="M22 22h20v30a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" fill="#e8432e" ${o}/><path d="M22 34h20v10H22z" fill="#fff3d6"/><path d="M27 12h10v10H27z" fill="#f5b81f" ${o}/><path d="M32 36l-5 6h4l-1 6 6-7h-4l2-5z" fill="#e8432e"/></g>`;
export const ICON = {
  juice: S(bottle(0)), juice3: S(bottle(-9, 0.8) + bottle(21, 0.8) + bottle(6, 0.9)),
  snow: S(`<circle cx="32" cy="34" r="22" fill="#fff" ${o}/><path d="M18 40a18 18 0 0 0 26 8" fill="none" stroke="#a8cfe6" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="27" r="4" fill="#dceefa"/>`),
  hen: S(`<path d="M12 36c0-10 9-14 18-13 2-9 14-11 18-3 3 6-1 9-1 14 0 12-9 18-19 18S12 46 12 36z" fill="#fffaf0" ${o}/><path d="M34 13c1-6 5-5 6-1 3-4 7-1 5 3" fill="#e8432e" ${o}/><path d="M50 25l9 3-9 4z" fill="#f5b81f" ${o}/><circle cx="43" cy="24" r="3" fill="#0d2f38"/><path d="M20 36c4 8 12 8 15 1" fill="none" ${o}/><path d="M6 32l6 3M4 42l8-1" ${o}/>`),
  goo: S(`<path d="M10 44c-4-8 6-8 7-14 1-7 10-8 14-3 4-6 14-4 13 4 8 0 14 7 9 13-4 7-38 8-43 0z" fill="#7fd03a" ${o}/><circle cx="25" cy="37" r="4" fill="#c9f58a"/><circle cx="40" cy="41" r="5" fill="#c9f58a"/>`),
  bubble: S(`<circle cx="32" cy="32" r="23" fill="#9fe8ff" fill-opacity=".75" ${o}/><path d="M19 28c2-7 7-10 12-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
  roar: S(`<path d="M12 28C10 12 54 12 52 28c4 18-6 28-20 28S8 46 12 28z" fill="#eef6ff" ${o}/><path d="M19 30c2-8 24-8 26 0 2 14-4 20-13 20s-15-6-13-20z" fill="#7fb4e6"/><circle cx="26" cy="30" r="3" fill="#0d2f38"/><circle cx="38" cy="30" r="3" fill="#0d2f38"/><path d="M24 38h16c0 10-16 10-16 0z" fill="#8a2430" ${o}/><path d="M27 38l2 4 2-4M34 38l2 4 2-4" fill="#fff"/>`),
  comet: S(`<path d="M4 50L34 22M8 58l28-28M4 40l24-20" stroke="#ff4fc3" stroke-width="5" stroke-linecap="round"/><path d="M42 8l5 11 12 1-9 8 3 12-11-6-10 6 2-12-9-8 12-1z" fill="#ffd21f" ${o}/>`),
  coin: S(`<circle cx="32" cy="32" r="23" fill="#ffc91f" ${o}/><path d="M32 20v24" stroke="#c98210" stroke-width="7" stroke-linecap="round"/>`),
  cup: S(`<path d="M18 10h28v16c0 10-6 15-14 15s-14-5-14-15z" fill="#f5b81f" ${o}/><path d="M18 14H9c0 10 4 14 10 14M46 14h9c0 10-4 14-10 14" fill="none" ${o}/><path d="M28 41h8v8h-8zM21 49h22v7H21z" fill="#c98210" ${o}/>`),
};
export const btn = (b) => `<b class="btn b-${b.toLowerCase()}">${b}</b>`;
