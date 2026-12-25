import { defineConfig } from 'vitest/config';
// Relative base: the same build runs from any static host, a sub-folder, or an offline copy.
export default defineConfig({ base: './', build: { target: 'es2022' }, test: { environment: 'node', include: ['test/**/*.test.ts'], testTimeout: 60000 } });
