import { Given, When, Then } from '@cucumber/cucumber';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CustomWorld } from '../support/world';

Given(
  'que el usuario agrega el producto {string} al carrito',
  async function (this: CustomWorld, productName: string) {
    const inventoryPage = new InventoryPage(this.page);
    await inventoryPage.addProductToCart(productName);
  },
);

When(
  'el usuario agrega el producto {string} al carrito',
  async function (this: CustomWorld, productName: string) {
    const inventoryPage = new InventoryPage(this.page);
    await inventoryPage.addProductToCart(productName);
  },
);

When(
  'el usuario remueve el producto {string} del carrito',
  async function (this: CustomWorld, productName: string) {
    const inventoryPage = new InventoryPage(this.page);
    await inventoryPage.removeProductFromCart(productName);
  },
);

Then(
  'el contador del carrito debería mostrar {string}',
  async function (this: CustomWorld, expectedCount: string) {
    const inventoryPage = new InventoryPage(this.page);
    await inventoryPage.expectCartCount(Number(expectedCount));
  },
);

When('el usuario va a la página del carrito', async function (this: CustomWorld) {
  const inventoryPage = new InventoryPage(this.page);
  await inventoryPage.goToCart();
});

Then(
  'el producto {string} debería aparecer en el carrito con precio {string} y cantidad {string}',
  async function (this: CustomWorld, productName: string, price: string, quantity: string) {
    const cartPage = new CartPage(this.page);
    await cartPage.expectProductInCart(productName, price, quantity);
  },
);
