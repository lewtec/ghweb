import { defineConfig } from 'vitest/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      // Keep tests on the same limn-backed diff highlighter as the app.
      '@git-diff-view/lowlight': path.resolve(
        __dirname,
        'src/lib/limnHighlighter.ts',
      ),
    },
  },
  test: {
    environment: 'node',
  },
});
