import { defineConfig } from 'vitest/config';

// Level lab: not part of the normal test run. See docs/levels.md.
export default defineConfig({
  test: { include: ['tools/**/*.lab.ts'], environment: 'node', testTimeout: 600_000 },
});
