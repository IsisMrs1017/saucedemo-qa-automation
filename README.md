# Sauce Demo — QA Automation

Suite de automatización end-to-end para [Sauce Demo](https://www.saucedemo.com/), construida con **Playwright** (motor de navegador) y **Cucumber** (BDD/Gherkin), siguiendo el patrón **Page Object Model (POM)**.

## Stack técnico

| Herramienta | Uso |
|---|---|
| TypeScript | Lenguaje del proyecto |
| `@playwright/test` | Automatización de navegador (Chromium/Firefox/WebKit) |
| `@cucumber/cucumber` | Framework BDD, ejecuta los `.feature` en Gherkin |
| Page Object Model | Encapsula locators y acciones por página |
| `multiple-cucumber-html-reporter` | Reporte HTML de la ejecución |
| ESLint + Prettier | Linter y formateador de código |
| `dotenv` | Variables de entorno (URL base, credenciales) |

## Estructura del proyecto

```
saucedemo-qa-automation/
├── features/                  # Escenarios Gherkin en español
│   ├── login.feature
│   ├── cart.feature
│   └── checkout.feature
├── src/
│   ├── pages/                 # Page Objects (locators + acciones de negocio)
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   ├── CartPage.ts
│   │   └── CheckoutPage.ts
│   ├── steps/                 # Step definitions (orquestan Page Objects)
│   │   ├── login.steps.ts
│   │   ├── cart.steps.ts
│   │   └── checkout.steps.ts
│   └── support/
│       ├── world.ts           # Custom World (browser/context/page)
│       ├── hooks.ts           # Before/After: lanzar/cerrar browser, screenshots en fallos
│       ├── testData.ts        # Usuarios, mensajes y datos de prueba
│       └── generateReport.js  # Genera el reporte HTML tras la corrida
├── cucumber.js                # Configuración de Cucumber
├── playwright.config.ts       # Configuración compartida de Playwright
├── tsconfig.json
├── package.json
├── .env.example
└── docs/
    └── informe-estrategia.md
```

## Requisitos previos

- Node.js 18 o superior
- npm

## Instalación

```bash
npm install
npx playwright install chromium   # o: npm run install:browsers
```

## Configuración

Copia `.env.example` a `.env` y ajusta los valores si es necesario (ya viene con las credenciales públicas de prueba de Sauce Demo):

```bash
cp .env.example .env
```

Variables disponibles:

| Variable | Descripción | Default |
|---|---|---|
| `BASE_URL` | URL base de la aplicación | `https://www.saucedemo.com` |
| `STANDARD_USER` / `STANDARD_PASSWORD` | Usuario válido | `standard_user` / `secret_sauce` |
| `LOCKED_OUT_USER` / `LOCKED_OUT_PASSWORD` | Usuario bloqueado | `locked_out_user` / `secret_sauce` |
| `HEADLESS` | Ejecutar sin interfaz gráfica | `true` |
| `BROWSER` | `chromium` \| `firefox` \| `webkit` | `chromium` |
| `DEFAULT_TIMEOUT` | Timeout por defecto de Playwright (ms) | `10000` |

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm test` | Corre toda la suite y genera el reporte HTML al finalizar |
| `npm run test:smoke` | Corre solo los escenarios `@smoke` |
| `npm run test:login` | Corre solo los escenarios `@login` |
| `npm run test:cart` | Corre solo los escenarios `@cart` |
| `npm run test:checkout` | Corre solo los escenarios `@checkout` |
| `npm run test:negative` | Corre solo los escenarios `@negative` |
| `npm run report` | Genera/regenera el reporte HTML a partir del último `reports/cucumber_report.json` |
| `npm run lint` / `npm run lint:fix` | Linter ESLint |
| `npm run format` | Formatea el código con Prettier |

## Ejecutar la suite

```bash
npm test
```

Al finalizar, el reporte HTML queda en `reports/html-report/index.html`. Ábrelo directamente en el navegador.

## Tags disponibles

- `@login`, `@cart`, `@checkout` — por módulo funcional
- `@smoke` — escenarios críticos (golden path de cada módulo)
- `@negative` — escenarios de error esperado (credenciales inválidas, usuario bloqueado)

## Diseño y buenas prácticas aplicadas

- **Locators robustos**: todos los selectores usan atributos `data-test` de Sauce Demo, nunca texto visible o clases CSS genéricas.
- **Esperas explícitas**: se usa `expect(...)` de Playwright (auto-retrying), no hay `waitForTimeout` ni `sleep` fijos en ningún step o Page Object.
- **Page Objects con intención de negocio**: cada método expresa una acción de negocio (`login`, `addProductToCart`, `goToCart`, `finishOrder`...); los locators son privados y nunca se exponen fuera de la clase.
- **Steps sin lógica de Playwright**: los step definitions solo instancian Page Objects y llaman a sus métodos.
- **Sin credenciales ni URLs hardcodeadas**: viven en `.env` / `src/support/testData.ts`; los `.feature` referencian tipos de usuario (`"estandar"`, `"bloqueado"`, `"invalido"`) que se resuelven en los steps contra `testData.ts`.
- **Aislamiento por escenario**: cada escenario corre en su propio `BrowserContext`/`Page` (creados en `Before`, cerrados en `After`), sobre un único `Browser` compartido por toda la corrida.
- **Screenshots automáticos en fallos**: el hook `After` adjunta una captura al reporte cuando un escenario falla.

## Documentación adicional

Ver [`docs/informe-estrategia.md`](docs/informe-estrategia.md) para la estrategia de pruebas, el análisis de riesgos y la trazabilidad de criterios de aceptación.
