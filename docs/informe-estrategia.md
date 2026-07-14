# Informe de Estrategia de Pruebas — Sauce Demo

## 1. Objetivo

Automatizar el flujo crítico de negocio de Sauce Demo — inicio de sesión, gestión del carrito y proceso de compra — con una suite E2E mantenible, legible por perfiles no técnicos (Gherkin) y basada en buenas prácticas de la industria (POM, esperas explícitas, datos externalizados).

> Historia de usuario: *Como cliente de Sauce Demo, quiero iniciar sesión, agregar productos al carrito y completar una compra, para poder adquirir los productos que necesito.*

## 2. Por qué Playwright + Cucumber

| Decisión | Razón |
|---|---|
| **Playwright** como motor de automatización | Auto-waiting nativo (elimina la necesidad de `sleep`/`waitForTimeout`), API moderna basada en promesas con TypeScript de primera clase, aislamiento fuerte por `BrowserContext` (equivalente a una sesión de navegador independiente, ideal para tests paralelos sin estado compartido), y soporte multi-browser (Chromium/Firefox/WebKit) con una sola API. |
| **Cucumber (Gherkin)** como capa BDD | Los criterios de aceptación del negocio se traducen 1:1 a escenarios `Dado/Cuando/Entonces` legibles por perfiles no técnicos (Producto, QA manual, stakeholders), sirviendo como documentación viva del comportamiento esperado. Además permite tags (`@smoke`, `@negative`) para ejecutar subconjuntos sin tocar código. |
| **Combinación Playwright + Cucumber** (en vez de `@playwright/test` puro) | Se prioriza la legibilidad de negocio y la trazabilidad criterio→escenario por sobre las utilidades propias del test-runner de `@playwright/test` (como el paralelismo por *sharding* o el reporter nativo), que en este proyecto se resuelven manualmente vía el `Browser`/`BrowserContext` compartido en `hooks.ts` y el reporter HTML de Cucumber. |

## 3. Patrón de diseño: Page Object Model

**Problema que resuelve:** sin POM, los selectores y las interacciones con la UI quedarían dispersos dentro de cada step definition. Un cambio en el DOM de Sauce Demo (por ejemplo, un `data-test` renombrado) obligaría a tocar múltiples steps repartidos en distintos archivos, con alto riesgo de duplicación y de dejar selectores desactualizados en algún lugar.

**Cómo se aplicó:**
- Una clase por página/componente: `LoginPage`, `InventoryPage`, `CartPage`, `CheckoutPage` (`src/pages/`).
- Los **locators son privados** (`private readonly`) — nunca se exponen fuera de la clase.
- Cada Page Object expone únicamente **métodos con intención de negocio** (`login(user, pass)`, `addProductToCart(name)`, `goToCart()`, `finishOrder()`, `expectOrderConfirmation(msg)`), nunca locators sueltos ni métodos genéricos tipo `click(selector)`.
- Los **step definitions** (`src/steps/`) solo instancian una Page Object sobre `this.page` (el `Page` de Playwright del escenario actual, vía el Custom World) y llaman a sus métodos — cero lógica de Playwright suelta en los steps.
- Resultado: si Sauce Demo cambia un selector, el fix se aplica en un único lugar (la Page Object correspondiente) sin tocar ningún `.feature` ni step.

## 4. Organización de escenarios y manejo de datos de prueba

- **Un `.feature` por módulo funcional** (`login.feature`, `cart.feature`, `checkout.feature`), cada uno con su tag de módulo (`@login`, `@cart`, `@checkout`) y tags transversales (`@smoke`, `@negative`) para ejecución selectiva.
- **`Esquema del escenario` (Scenario Outline)** en `login.feature` para cubrir los dos casos negativos (usuario bloqueado, credenciales inválidas) reutilizando los mismos steps con una tabla de `Ejemplos`, evitando duplicar escenarios casi idénticos.
- **Datos de prueba centralizados** en `src/support/testData.ts` (usuarios, mensajes de error esperados, datos de checkout) y `.env` (URL base, credenciales, configuración de ejecución). Los `.feature` **nunca** contienen credenciales ni URLs literales: referencian *tipos* de negocio (`"estandar"`, `"bloqueado"`, `"invalido"`) que los steps resuelven contra `testData.ts` mediante mapas (`userTypeMap`, `errorTypeMap`). Esto evita repetir literales en múltiples steps y centraliza cualquier cambio de credenciales en un único archivo.
- **Custom World + Hooks** (`src/support/world.ts`, `src/support/hooks.ts`): un único `Browser` se lanza una vez por corrida (`BeforeAll`/`AfterAll`); cada escenario recibe su propio `BrowserContext` y `Page` (`Before`/`After`), garantizando aislamiento total entre escenarios sin importar el orden de ejecución.

## 5. Cobertura de escenarios positivos y negativos

| # | Tipo | Criterio de aceptación | Feature / Escenario | Tags |
|---|---|---|---|---|
| 1 | ✅ Positivo | Login exitoso con `standard_user` | `login.feature` → *Login exitoso con un usuario estándar* | `@login` `@smoke` |
| 2 | ❌ Negativo | Login fallido con `locked_out_user` (mensaje de bloqueo) | `login.feature` → *Login fallido según el tipo de usuario* (ejemplo `bloqueado`) | `@login` `@negative` |
| 3 | ❌ Negativo | Login fallido con credenciales inventadas | `login.feature` → *Login fallido según el tipo de usuario* (ejemplo `invalido`) | `@login` `@negative` |
| 4 | ✅ Positivo | Agregar uno o varios productos y verificar contador | `cart.feature` → *Agregar un producto al carrito* / *Agregar varios productos al carrito* | `@cart` `@smoke` |
| 5 | ✅ Positivo | Verificar productos en la página del carrito (nombre, precio, cantidad) | `cart.feature` → *Verificar los productos agregados en la página del carrito* | `@cart` |
| 6 | ✅ Positivo (extra) | Remover producto y verificar que el contador se actualiza | `cart.feature` → *Remover un producto del carrito* | `@cart` |
| 7 | ✅ Positivo | Flujo completo de compra hasta confirmación | `checkout.feature` → *Compra exitosa de un producto* | `@checkout` `@smoke` |

Los escenarios negativos **pasan en verde verificando que ocurre el error esperado** (mensaje exacto de Sauce Demo), no simplemente que el login falla — esto evita falsos positivos ante un error distinto al esperado (por ejemplo, un timeout silencioso).

**Fuera de alcance en esta iteración:** validaciones de formulario de checkout (campos vacíos/formato), ordenamiento/filtrado del catálogo, accesibilidad y performance.

## 6. Análisis de riesgos

| Riesgo | Impacto | Mitigación aplicada |
|---|---|---|
| Selectores frágiles (texto/CSS) que rompen con cambios visuales | Alto — falsos negativos en CI | Uso exclusivo de atributos `data-test`, estables por diseño en Sauce Demo |
| Flakiness por timing (elementos aún no renderizados) | Alto — tests intermitentes | `expect(...)` de Playwright con auto-retry; sin `waitForTimeout` fijos |
| Credenciales/URLs hardcodeadas dificultando cambios de ambiente | Medio — mantenimiento costoso | Centralizadas en `.env` / `testData.ts` |
| Estado compartido entre escenarios (orden de ejecución importa) | Alto — tests no reproducibles | Contexto de navegador nuevo por escenario (`Before`/`After`) |
| Falta de evidencia ante un fallo | Medio — diagnóstico lento | Screenshot automático adjunto al reporte en cada fallo (`After` hook) |
| Dependencia de un entorno público de terceros (saucedemo.com) | Medio — indisponibilidad externa afecta la suite | Fuera del control del proyecto; mitigado con timeout configurable (20s) y `BASE_URL` parametrizable |

## 7. Cómo se ejecutó y validó esta suite

1. Instalación de dependencias (`npm install`) y navegador Chromium (`npx playwright install chromium`).
2. Ejecución completa: `npm test` → **3 features / 8 escenarios / 33 steps, 100% en verde**, incluyendo los negativos verificando el mensaje de error exacto.
3. Verificación de subconjuntos por tag (`@smoke`, `@login`, `@cart`, `@checkout`, `@negative`) para validar cada módulo de forma aislada.
4. Lint (`npm run lint`) sin errores ni warnings, y formateo (`prettier --check`) consistente.
5. Reporte HTML generado en `reports/html-report/index.html` tras cada corrida, sin errores de generación.

## 8. Posibles mejoras futuras

- **Paralelización**: Cucumber soporta `--parallel <n>` workers; requeriría mover el `Browser` compartido de `BeforeAll` a un lanzamiento por worker (o un `Browser` por escenario) para evitar contención sobre el mismo proceso de Chromium.
- **CI/CD con GitHub Actions**: workflow que en cada PR corra `npm ci`, `npx playwright install --with-deps chromium`, `npm test`, y publique `reports/html-report/` como artefacto (o vía GitHub Pages) para revisión sin necesidad de clonar el repo.
- **Cross-browser**: correr la misma suite contra Firefox y WebKit como jobs paralelos de CI, variando solo `BROWSER` en el entorno — la suite ya está preparada para esto sin cambios de código.
- **Validaciones adicionales**: formularios de checkout con campos vacíos/formato inválido, ordenamiento del catálogo, y aserciones de totales/impuestos en el resumen de compra.
- **Datos de prueba dinámicos**: generación de datos de checkout con una librería tipo `@faker-js/faker` en vez de valores fijos, si se necesitara evitar colisiones en un backend con estado real (Sauce Demo no persiste órdenes, por lo que no aplica hoy).
