import { defineConfig } from 'vitest/config';

// The tests came from the Expo app, written for Jest; vitest's API is the same.
export default defineConfig({
	resolve: { alias: { '@jest/globals': 'vitest' } },
	test: { include: ['src/**/__tests__/**/*.test.ts'] },
});
