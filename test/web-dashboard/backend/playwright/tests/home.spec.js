const { test, expect } = require('@playwright/test');
const HomePage = require('../page-objects/HomePage');

test.describe('Home Page Tests', () => {
  let homePage;
  
  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.goto();
  });
  
  test('should load home page successfully', async ({ page }) => {
    await homePage.isLoaded();
    const title = await homePage.getTitle();
    expect(title).toBeTruthy();
  });
  
  test('should have correct page structure', async ({ page }) => {
    // Check header
    await expect(page.locator('header')).toBeVisible();
    
    // Check navigation
    await expect(page.locator('nav')).toBeVisible();
    
    // Check main content
    await expect(page.locator('main')).toBeVisible();
    
    // Check footer
    await expect(page.locator('footer')).toBeVisible();
  });
  
  test('should have all critical buttons', async ({ page }) => {
    // Check if login button exists
    const hasLogin = await homePage.hasElement(homePage.selectors.loginButton);
    
    // Check if signup button exists
    const hasSignup = await homePage.hasElement(homePage.selectors.signupButton);
    
    // At least one should exist
    expect(hasLogin || hasSignup).toBeTruthy();
  });
  
  test('should be responsive', async ({ page }) => {
    // Desktop
    await page.setViewportSize({ width: 1920, height: 1080 });
    await homePage.isLoaded();
    
    // Tablet
    await page.setViewportSize({ width: 768, height: 1024 });
    await homePage.isLoaded();
    
    // Mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await homePage.isLoaded();
  });
  
  test('should handle navigation', async ({ page }) => {
    // Get all navigation links
    const navLinks = await page.locator('nav a').all();
    
    expect(navLinks.length).toBeGreaterThan(0);
    
    // Check first link (if exists)
    if (navLinks.length > 0) {
      const firstLink = navLinks[0];
      const href = await firstLink.getAttribute('href');
      expect(href).toBeTruthy();
    }
  });
});

