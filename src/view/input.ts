/** Touch, keyboard + mouse and gamepad, merged into one sim Input. */
import type { Input } from '../sim/types';
type Btn = 'attack' | 'skill' | 'dash' | 'swap' | 'wake';
const keys = new Set<string>(), edge = new Set<Btn>(); let stick = { id: -1, x0: 0, y0: 0, x: 0, y: 0 }, held = new Set<Btn>(), mouse = { x: 0, y: 0, down: false, used: false }, pad: boolean[] = [];
export let mode: 'touch' | 'keys' | 'pad' = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
export let onPause: () => void = () => {}; export const setPause = (f: () => void) => { onPause = f; };
const MAP: Record<string, Btn> = { KeyJ: 'attack', KeyK: 'skill', KeyL: 'dash', Space: 'dash', ShiftLeft: 'dash', KeyQ: 'swap', Tab: 'swap', KeyE: 'wake', KeyR: 'skill' };
export function initInput(layer: HTMLElement, knob: HTMLElement, active: () => boolean): void {
  addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) onPause(); return; } if (!active()) return; mode = 'keys'; if (MAP[e.code] || e.code.startsWith('Arrow')) e.preventDefault(); if (!e.repeat) { keys.add(e.code); const b = MAP[e.code]; if (b) edge.add(b); } });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', reset);
  layer.addEventListener('contextmenu', (e) => e.preventDefault());
  layer.addEventListener('pointerdown', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-btn]')?.dataset.btn as Btn | undefined;
    if (b) { if (e.pointerType !== 'mouse') mode = 'touch'; edge.add(b); held.add(b); const el = (e.target as HTMLElement).closest<HTMLElement>('[data-btn]')!; el.classList.add('on'); const up = (q: PointerEvent) => { if (q.pointerId !== e.pointerId) return; held.delete(b); el.classList.remove('on'); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); return; }
    if (e.pointerType === 'mouse') { mode = 'keys'; mouse.used = true; mouse.x = e.clientX; mouse.y = e.clientY; if (e.button === 2) edge.add('skill'); else mouse.down = true; return; }
    mode = 'touch'; if (stick.id < 0) { stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; knob.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; (knob.firstElementChild as HTMLElement).style.transform = ''; }
  });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; if (e.movementX || e.movementY) mouse.used = true; } if (e.pointerId !== stick.id) return; const R = 46; let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const d = Math.hypot(dx, dy); if (d > R) { stick.x0 += dx * (1 - R / d); stick.y0 += dy * (1 - R / d); dx *= R / d; dy *= R / d; knob.style.left = stick.x0 + 'px'; knob.style.top = stick.y0 + 'px'; } stick.x = dx / R; stick.y = dy / R; (knob.firstElementChild as HTMLElement).style.transform = `translate(${dx}px,${dy}px)`; });
  const end = (e: PointerEvent) => { if (e.pointerType === 'mouse') mouse.down = false; if (e.pointerId === stick.id) { stick = { id: -1, x0: 0, y0: 0, x: 0, y: 0 }; knob.style.display = 'none'; } };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
}
export function reset(): void { keys.clear(); edge.clear(); held.clear(); mouse.down = false; }
/** Read once per frame; edge presses are handed to exactly one sim tick. */
export function readInput(toWorld: (x: number, y: number) => [number, number]): Input {
  const k = (...c: string[]) => c.some((x) => keys.has(x)); let mx = +k('KeyD', 'ArrowRight') - +k('KeyA', 'ArrowLeft') + stick.x, my = +k('KeyS', 'ArrowDown') - +k('KeyW', 'ArrowUp') + stick.y;
  const g = navigator.getGamepads?.()?.find((x) => x?.connected); let pa = false, ax: number | undefined, ay: number | undefined;
  if (g) { const dz = (v = 0) => (Math.abs(v) > 0.2 ? v : 0), now = g.buttons.map((b) => b.pressed), jp = (i: number) => now[i] && !pad[i]; mx += dz(g.axes[0]); my += dz(g.axes[1]); pa = !!(now[2] || now[7]); if (jp(0) || jp(5)) edge.add('dash'); if (jp(3) || jp(6)) edge.add('skill'); if (jp(1) || jp(4)) edge.add('swap'); if (jp(11) || jp(10)) edge.add('wake'); if (jp(9)) onPause(); if (now.some(Boolean)) mode = 'pad'; pad = now; }
  if (mode === 'keys' && mouse.used) [ax, ay] = toWorld(mouse.x, mouse.y);
  const o: Input = { mx, my, attack: held.has('attack') || k('KeyJ') || mouse.down || pa || edge.has('attack'), skill: edge.has('skill'), dash: edge.has('dash'), swap: edge.has('swap'), wake: edge.has('wake'), ax, ay }; edge.clear(); return o;
}
