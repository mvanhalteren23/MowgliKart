// A few courses as somebody might draw them with the stick, for the tests that go round everything.
import { course, doodle, dress } from '../src/sim/draw.js';
let made; export const drawn = () => (made ??= [course(doodle(3)), course(dress(doodle(11), 2, [{ kind: 'hill', at: 0.3 }, { kind: 'ramp', at: 0.7 }])), course(dress(doodle(23), 6, [{ kind: 'ramp', at: 0.2 }, { kind: 'ramp', at: 0.6 }]))].map((d, i) => ({ ...(d.def ?? d), id: 'drawn' + i })));
