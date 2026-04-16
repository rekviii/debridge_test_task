/** @type {import('jest').Config} */
module.exports = {
  preset:          'ts-jest',
  testEnvironment: 'node',
  testMatch:       ['**/tests/**/*.test.ts'],
  testTimeout:     120_000,
  verbose:         true,
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath:        './reports',
        filename:          'report.html',
        openReport:        false,
        includeConsoleLog: true,
        pageTitle:         'deBridge Orders API — Test Report',
      },
    ],
  ],
};
