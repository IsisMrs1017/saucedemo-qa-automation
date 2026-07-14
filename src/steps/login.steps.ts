import { Given, When, Then } from '@cucumber/cucumber';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { users, userTypeMap, errorMessages, errorTypeMap } from '../support/testData';
import { CustomWorld } from '../support/world';

Given(
  'que el usuario está en la página de login de Sauce Demo',
  async function (this: CustomWorld) {
    const loginPage = new LoginPage(this.page);
    await loginPage.goto();
  },
);

Given(
  'que el usuario inicia sesión con el usuario {string}',
  async function (this: CustomWorld, userType: string) {
    const loginPage = new LoginPage(this.page);
    const credentials = users[userTypeMap[userType]];
    await loginPage.goto();
    await loginPage.login(credentials.username, credentials.password);
  },
);

When(
  'el usuario inicia sesión con el usuario {string}',
  async function (this: CustomWorld, userType: string) {
    const loginPage = new LoginPage(this.page);
    const credentials = users[userTypeMap[userType]];
    await loginPage.login(credentials.username, credentials.password);
  },
);

Then('el usuario debería ver la página de productos', async function (this: CustomWorld) {
  const inventoryPage = new InventoryPage(this.page);
  await inventoryPage.expectInventoryPageVisible();
});

Then(
  'el sistema debería mostrar el mensaje de error de tipo {string}',
  async function (this: CustomWorld, errorType: string) {
    const loginPage = new LoginPage(this.page);
    const expectedMessage = errorMessages[errorTypeMap[errorType]];
    await loginPage.expectErrorMessage(expectedMessage);
  },
);
