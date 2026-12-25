/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/tests'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.test.json' }],
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@shared/(.*)$': '<rootDir>/../shared/$1',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  collectCoverageFrom: [
    'src/hooks/{useRemoteData,useSelectedDatabase,useSortedRows}.ts',
    'src/utils/helpers.ts',
    'src/components/{auth,detail,mongo,mysql,queries,storage,ui}/**/*.tsx',
    'src/context/AuthContext.tsx',
    'src/pages/{MongoPage,MySQLPage,SlowQueriesPage,StoragePage}.tsx',
  ],
  coverageThreshold: {
    global: { statements: 85, branches: 70, functions: 85, lines: 85 },
  },
}
