import nextJest from 'next/jest.js';

// Prices and times follow the browser's time zone: the same for every machine, and CI's (UTC).
process.env.TZ = 'UTC';

const createJestConfig = nextJest({ dir: './' });

/** @type {import('jest').Config} */
const config = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  testPathIgnorePatterns: ['<rootDir>/e2e/', '<rootDir>/.next/'],
  // Routes and the feature index files that only re-export for them are covered by the e2e
  // tests, not Jest.
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/app/**',
    '!src/env.ts',
    '!src/features/*/index.ts',
  ],
  coverageThreshold: { global: { branches: 80, functions: 80, lines: 80, statements: 80 } },
};

export default createJestConfig(config);
