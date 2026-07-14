import { When, Then } from '@cucumber/cucumber';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { checkoutInfo } from '../support/testData';
import { CustomWorld } from '../support/world';

When('el usuario procede al checkout', async function (this: CustomWorld) {
  const cartPage = new CartPage(this.page);
  await cartPage.checkout();
});

When('el usuario completa los datos de envío', async function (this: CustomWorld) {
  const checkoutPage = new CheckoutPage(this.page);
  await checkoutPage.fillShippingInfo(
    checkoutInfo.firstName,
    checkoutInfo.lastName,
    checkoutInfo.postalCode,
  );
});

When('el usuario continúa a la página de resumen de la compra', async function (this: CustomWorld) {
  const checkoutPage = new CheckoutPage(this.page);
  await checkoutPage.continueToOverview();
  await checkoutPage.expectOverviewPageVisible();
});

When('el usuario finaliza la compra', async function (this: CustomWorld) {
  const checkoutPage = new CheckoutPage(this.page);
  await checkoutPage.finishOrder();
});

Then(
  'el usuario debería ver el mensaje de confirmación {string}',
  async function (this: CustomWorld, expectedMessage: string) {
    const checkoutPage = new CheckoutPage(this.page);
    await checkoutPage.expectOrderConfirmation(expectedMessage);
  },
);
