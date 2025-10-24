import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // This combination causes the bug:
    // - Default pool is 'forks'
    // - isolate: false
    // - jsdom environment (heavier, takes longer)
    isolate: false,
    environment: 'jsdom',
    include: ['test/**/*.test.js'],
    
    // WORKAROUND: Uncomment the line below to fix the issue
    // pool: 'threads',
  },
});
