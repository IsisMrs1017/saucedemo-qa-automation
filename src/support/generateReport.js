const report = require('multiple-cucumber-html-reporter');
const path = require('path');
const os = require('os');

report.generate({
  jsonDir: path.join(__dirname, '..', '..', 'reports'),
  reportPath: path.join(__dirname, '..', '..', 'reports', 'html-report'),
  metadata: {
    browser: {
      name: process.env.BROWSER || 'chromium',
      version: 'latest',
    },
    device: os.hostname(),
    platform: {
      name: os.platform(),
      version: os.release(),
    },
  },
  customData: {
    title: 'Información de la ejecución',
    data: [
      { label: 'Proyecto', value: 'Sauce Demo - QA Automation' },
      { label: 'Ambiente', value: process.env.BASE_URL || 'https://www.saucedemo.com' },
    ],
  },
});
