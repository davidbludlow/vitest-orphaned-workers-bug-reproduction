import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // This combination causes the bug:
    // - Default pool is 'forks'
    // - isolate: false
    isolate: false,
    
    // WORKAROUND: Uncomment the line below to fix the issue
    // pool: 'threads',
  },
});
