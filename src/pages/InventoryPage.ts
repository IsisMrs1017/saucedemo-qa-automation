import { Page, Locator, expect } from '@playwright/test';

export class InventoryPage {
  private readonly page: Page;
  private readonly inventoryItems: Locator;
  private readonly cartBadge: Locator;
  private readonly cartLink: Locator;
  private readonly inventoryContainer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.inventoryContainer = page.locator('[data-test="inventory-list"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  private getItemByName(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.page.locator('[data-test="inventory-item-name"]', { hasText: productName }),
    });
  }

  async expectInventoryPageVisible(): Promise<void> {
    await expect(this.inventoryContainer).toBeVisible();
  }

  async addProductToCart(productName: string): Promise<void> {
    const item = this.getItemByName(productName);
    await item.locator('[data-test^="add-to-cart"]').click();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    const item = this.getItemByName(productName);
    await item.locator('[data-test^="remove"]').click();
  }

  async getCartCount(): Promise<number> {
    if (!(await this.cartBadge.isVisible())) {
      return 0;
    }
    const text = await this.cartBadge.textContent();
    return Number(text ?? '0');
  }

  async expectCartCount(expectedCount: number): Promise<void> {
    if (expectedCount === 0) {
      await expect(this.cartBadge).toHaveCount(0);
      return;
    }
    await expect(this.cartBadge).toHaveText(String(expectedCount));
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }
}
