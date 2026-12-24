import { mergeGeometries as M } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const mergeGeometries = (l, g) => (l[0]?.gid !== undefined ? l[0] : M(l, g)); // renderer-side parts are never merged by scripts
