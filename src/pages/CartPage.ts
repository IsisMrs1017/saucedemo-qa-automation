import { Page, Locator, expect } from '@playwright/test';

export interface CartItem {
  name: string;
  price: string;
  quantity: string;
}

export class CartPage {
  private readonly page: Page;
  private readonly cartItems: Locator;
  private readonly checkoutButton: Locator;
  private readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  async expectCartPageVisible(): Promise<void> {
    await expect(this.page).toHaveURL(/.*cart\.html/);
  }

  private getItemByName(productName: string): Locator {
    return this.cartItems.filter({
      has: this.page.locator('[data-test="inventory-item-name"]', { hasText: productName }),
    });
  }

  async getCartItems(): Promise<CartItem[]> {
    const count = await this.cartItems.count();
    const items: CartItem[] = [];

    for (let i = 0; i < count; i++) {
      const item = this.cartItems.nth(i);
      const name = await item.locator('[data-test="inventory-item-name"]').textContent();
      const price = await item.locator('[data-test="inventory-item-price"]').textContent();
      const quantity = await item.locator('[data-test="item-quantity"]').textContent();

      items.push({
        name: name ?? '',
        price: price ?? '',
        quantity: quantity ?? '',
      });
    }

    return items;
  }

  async expectProductInCart(productName: string, price?: string, quantity?: string): Promise<void> {
    const item = this.getItemByName(productName);
    await expect(item).toHaveCount(1);

    if (price) {
      await expect(item.locator('[data-test="inventory-item-price"]')).toHaveText(price);
    }

    if (quantity) {
      await expect(item.locator('[data-test="item-quantity"]')).toHaveText(quantity);
    }
  }

  async getItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async removeProduct(productName: string): Promise<void> {
    const item = this.getItemByName(productName);
    await item.locator('[data-test^="remove"]').click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }
}
