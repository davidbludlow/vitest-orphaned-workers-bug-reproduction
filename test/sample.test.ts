import { describe, it, expect } from 'vitest';

// Simple test that runs multiple times to generate output
describe('sample tests', () => {
  for (let i = 0; i < 100; i++) {
    it(`test ${i}`, () => {
      expect(1 + 1).toBe(2);
    });
  }
});
