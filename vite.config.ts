import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths: the build is served by the WPE launcher from nana://game/
  base: './',
  build: { target: 'es2022', outDir: 'dist', assetsInlineLimit: 0 },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
