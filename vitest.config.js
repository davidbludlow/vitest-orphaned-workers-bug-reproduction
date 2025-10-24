import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.js'],

    // Default pool is 'forks' - this causes the bug when parent process receives SIGPIPE

    // WORKAROUND: Uncomment the line below to fix the issue
    // pool: 'threads',
  },
});
