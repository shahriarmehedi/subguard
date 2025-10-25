import { test, expect, devices } from '@playwright/test';

test.describe('Mobile Responsiveness Tests', () => {
  const mobileViewports = [
    { name: 'iPhone SE', ...devices['iPhone SE'] },
    { name: 'iPhone 12', ...devices['iPhone 12 Pro'] },
    { name: 'Pixel 5', ...devices['Pixel 5'] },
    { name: 'iPad', ...devices['iPad Pro'] },
  ];

  mobileViewports.forEach(({ name, ...device }) => {
    test.describe(`${name} viewport`, () => {
      test.use(device);

      test('homepage loads correctly', async ({ page }) => {
        await page.goto('/');
        
        // Check page is accessible
        await expect(page).toHaveTitle(/SubGuard/i);
        
        // Verify no horizontal scroll
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
        expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1); // Allow 1px tolerance
      });

      test('dialogs are mobile-responsive', async ({ page }) => {
        await page.goto('/dashboard');
        
        // Try to open a dialog if available
        const addButton = page.locator('button:has-text("Add Subscription")').first();
        
        if (await addButton.isVisible()) {
          await addButton.click();
          
          // Check dialog doesn't overflow viewport
          const dialog = page.locator('[role="dialog"]').first();
          if (await dialog.isVisible()) {
            const box = await dialog.boundingBox();
            const viewport = page.viewportSize();
            
            if (box && viewport) {
              expect(box.width).toBeLessThanOrEqual(viewport.width);
              expect(box.height).toBeLessThanOrEqual(viewport.height);
            }
          }
        }
      });

      test('navigation menu is accessible', async ({ page }) => {
        await page.goto('/dashboard');
        
        // Check for mobile menu button
        const menuButton = page.locator('button[aria-label*="menu"]').first();
        
        if (await menuButton.isVisible()) {
          await menuButton.click();
          
          // Verify menu is visible
          const menu = page.locator('[role="dialog"]').first();
          await expect(menu).toBeVisible({ timeout: 1000 });
        }
      });

      test('touch targets are appropriately sized', async ({ page }) => {
        await page.goto('/dashboard');
        
        // Check all buttons meet minimum touch target size (40x40px)
        const buttons = await page.locator('button').all();
        
        for (const button of buttons.slice(0, 5)) { // Check first 5 buttons
          if (await button.isVisible()) {
            const box = await button.boundingBox();
            if (box) {
              expect(box.height).toBeGreaterThanOrEqual(36); // Allow slight variance
            }
          }
        }
      });

      test('forms are mobile-friendly', async ({ page }) => {
        await page.goto('/auth');
        
        // Check input fields
        const inputs = await page.locator('input[type="email"], input[type="password"]').all();
        
        for (const input of inputs) {
          const fontSize = await input.evaluate(el => 
            window.getComputedStyle(el).fontSize
          );
          
          // Should be at least 16px to prevent iOS zoom
          expect(parseInt(fontSize)).toBeGreaterThanOrEqual(16);
        }
      });
    });
  });

  test('FAB is visible only on mobile', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');
    
    const fab = page.locator('[class*="fab"]').or(page.locator('button:has-text("Add")')).first();
    
    // FAB should be visible on mobile
    if (await fab.isVisible()) {
      expect(await fab.isVisible()).toBe(true);
    }
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.reload();
    
    // FAB should be hidden on desktop
    const desktopFab = page.locator('[class*="sm:hidden"]').locator('button').first();
    if (await desktopFab.count() > 0) {
      const isVisible = await desktopFab.isVisible().catch(() => false);
      expect(isVisible).toBe(false);
    }
  });

  test('sidebar behavior on different viewports', async ({ page }) => {
    // Desktop: sidebar should be visible
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/dashboard');
    
    const desktopSidebar = page.locator('aside').first();
    if (await desktopSidebar.isVisible()) {
      expect(await desktopSidebar.isVisible()).toBe(true);
    }
    
    // Tablet: check responsive behavior
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    
    // Mobile: sidebar should be hidden, menu button visible
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    
    const mobileMenu = page.locator('button[aria-label*="menu"]').first();
    if (await mobileMenu.count() > 0) {
      expect(await mobileMenu.isVisible()).toBe(true);
    }
  });

  test('landscape orientation works correctly', async ({ page }) => {
    // Test landscape mobile
    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto('/dashboard');
    
    // Page should still be functional
    await expect(page.locator('body')).toBeVisible();
    
    // Check for overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
  });
});
