const common = [
  'features/**/*.feature',
  '--require-module ts-node/register',
  '--require src/support/**/*.ts',
  '--require src/steps/**/*.ts',
  '--format progress-bar',
  '--format json:reports/cucumber_report.json',
  '--format-options \'{"snippetInterface": "async-await"}\'',
].join(' ');

module.exports = {
  default: common,
};
