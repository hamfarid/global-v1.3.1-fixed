const { expect } = require('@playwright/test');

class HomePage {
  constructor(page) {
    this.page = page;
    
    // Selectors
    this.selectors = {
      header: 'header',
      logo: '[data-testid="logo"]',
      navigation: 'nav',
      loginButton: '[data-testid="login-button"]',
      signupButton: '[data-testid="signup-button"]',
      searchInput: '[data-testid="search-input"]',
      searchButton: '[data-testid="search-button"]',
      mainContent: 'main',
      footer: 'footer',
    };
  }
  
  /**
   * Navigate to home page
   */
  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }
  
  /**
   * Check if page is loaded
   */
  async isLoaded() {
    await expect(this.page.locator(this.selectors.header)).toBeVisible();
    await expect(this.page.locator(this.selectors.mainContent)).toBeVisible();
    await expect(this.page.locator(this.selectors.footer)).toBeVisible();
  }
  
  /**
   * Click login button
   */
  async clickLogin() {
    await this.page.locator(this.selectors.loginButton).click();
  }
  
  /**
   * Click signup button
   */
  async clickSignup() {
    await this.page.locator(this.selectors.signupButton).click();
  }
  
  /**
   * Search for a term
   */
  async search(term) {
    await this.page.locator(this.selectors.searchInput).fill(term);
    await this.page.locator(this.selectors.searchButton).click();
    await this.page.waitForLoadState('networkidle');
  }
  
  /**
   * Get page title
   */
  async getTitle() {
    return await this.page.title();
  }
  
  /**
   * Check if element exists
   */
  async hasElement(selector) {
    return await this.page.locator(selector).count() > 0;
  }
  
  /**
   * Take screenshot
   */
  async screenshot(name) {
    await this.page.screenshot({ path: `reports/playwright/screenshots/${name}.png`, fullPage: true });
  }
}

module.exports = HomePage;

