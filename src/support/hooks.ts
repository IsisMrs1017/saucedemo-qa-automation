import { Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { Browser, chromium, firefox, webkit } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { playwrightConfig } from '../../playwright.config';
import { CustomWorld } from './world';

setDefaultTimeout(20000);

let browser: Browser;

const browserTypes = { chromium, firefox, webkit };

BeforeAll(async function () {
  const launcher = browserTypes[playwrightConfig.browserName] || chromium;
  browser = await launcher.launch({ headless: playwrightConfig.headless });
});

AfterAll(async function () {
  await browser.close();
});

Before(async function (this: CustomWorld) {
  this.browser = browser;
  this.context = await browser.newContext({
    baseURL: playwrightConfig.baseURL,
    viewport: playwrightConfig.viewport,
  });
  this.context.setDefaultTimeout(playwrightConfig.defaultTimeout);
  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld, { result, pickle }) {
  if (result?.status === Status.FAILED) {
    const screenshotsDir = path.resolve(playwrightConfig.screenshotsDir);
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }

    const safeName = pickle.name.replace(/[^a-zA-Z0-9-_]/g, '_');
    const filePath = path.join(screenshotsDir, `${safeName}_${Date.now()}.png`);

    const screenshot = await this.page.screenshot({ path: filePath });
    await this.attach(screenshot, 'image/png');
  }

  await this.page.close();
  await this.context.close();
});
