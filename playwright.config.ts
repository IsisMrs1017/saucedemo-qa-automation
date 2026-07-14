import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Configuración compartida de Playwright para la suite BDD (Cucumber).
 * No se usa el test-runner de @playwright/test: Cucumber orquesta los escenarios
 * y este objeto centraliza las opciones de lanzamiento de navegador/contexto
 * consumidas por src/support/world.ts.
 */
export const playwrightConfig = {
  baseURL: process.env.BASE_URL || 'https://www.saucedemo.com',
  headless: process.env.HEADLESS !== 'false',
  browserName: (process.env.BROWSER || 'chromium') as 'chromium' | 'firefox' | 'webkit',
  defaultTimeout: Number(process.env.DEFAULT_TIMEOUT) || 10000,
  viewport: { width: 1366, height: 768 },
  screenshotsDir: 'reports/screenshots',
};

export default playwrightConfig;
