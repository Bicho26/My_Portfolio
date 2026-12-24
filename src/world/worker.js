import { buildCoast } from './coast.js';

const slices = buildCoast();
postMessage(slices, slices.flatMap((s) => [s.position.buffer, s.tint.buffer, s.index.buffer, s.glow.buffer]));
