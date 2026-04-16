// Run only smoke tests when JEST_GROUP_SMOKE=true, otherwise run all tests
export const isSmoke = process.env.JEST_GROUP_SMOKE === 'true';
export const smokeTest = test;
export const fullTest = isSmoke ? test.skip : test;
