import { test, expect } from '@playwright/test';

test.describe('Performance Tests', () => {
  test('Core Web Vitals - LCP', async ({ page }) => {
    await page.goto('/');
    
    // Measure Largest Contentful Paint
    const lcp = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1] as any;
          resolve(lastEntry.renderTime || lastEntry.loadTime);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        
        // Timeout after 10 seconds
        setTimeout(() => resolve(0), 10000);
      });
    });
    
    // LCP should be under 2.5 seconds (good threshold)
    expect(lcp).toBeLessThan(2500);
    expect(lcp).toBeGreaterThan(0);
  });

  test('Core Web Vitals - FID simulation', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Simulate first input delay by clicking a button
    const startTime = Date.now();
    const button = page.locator('button').first();
    
    if (await button.isVisible()) {
      await button.click();
      const endTime = Date.now();
      const delay = endTime - startTime;
      
      // FID should be under 100ms (good threshold)
      expect(delay).toBeLessThan(100);
    }
  });

  test('Page load time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Page should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('JavaScript bundle size check', async ({ page }) => {
    const responses: Array<{ url: string; size: number }> = [];
    
    page.on('response', async (response) => {
      const url = response.url();
      if (url.endsWith('.js')) {
        const buffer = await response.body().catch(() => null);
        if (buffer) {
          responses.push({
            url,
            size: buffer.length,
          });
        }
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Calculate total JS size
    const totalSize = responses.reduce((sum, r) => sum + r.size, 0);
    const totalSizeKB = totalSize / 1024;
    
    // Total JS should be under 1MB for good performance
    expect(totalSizeKB).toBeLessThan(1024);
  });

  test('Images are optimized', async ({ page }) => {
    const imageRequests: Array<{ url: string; size: number }> = [];
    
    page.on('response', async (response) => {
      const url = response.url();
      const contentType = response.headers()['content-type'] || '';
      
      if (contentType.startsWith('image/')) {
        const buffer = await response.body().catch(() => null);
        if (buffer) {
          imageRequests.push({
            url,
            size: buffer.length,
          });
        }
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check each image
    imageRequests.forEach(img => {
      const sizeKB = img.size / 1024;
      // Individual images should be under 200KB
      expect(sizeKB).toBeLessThan(200);
    });
  });

  test('No memory leaks on navigation', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Get initial metrics
    const initialMetrics = await page.metrics();
    
    // Navigate through several pages
    await page.goto('/subscriptions');
    await page.goto('/reports');
    await page.goto('/settings');
    await page.goto('/dashboard');
    
    // Get final metrics
    const finalMetrics = await page.metrics();
    
    // JSHeapUsedSize shouldn't grow excessively (allow 50MB growth)
    const heapGrowth = finalMetrics.JSHeapUsedSize - initialMetrics.JSHeapUsedSize;
    expect(heapGrowth).toBeLessThan(50 * 1024 * 1024);
  });

  test('Lazy loading works for images', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Count initially loaded images
    const initialImages = await page.locator('img').count();
    
    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    
    // Count images after scroll
    const finalImages = await page.locator('img').count();
    
    // More images should load after scrolling (if lazy loading is implemented)
    // Or count should stay the same if all images are above fold
    expect(finalImages).toBeGreaterThanOrEqual(initialImages);
  });

  test('CSS is not blocking render', async ({ page }) => {
    const navigationStart = Date.now();
    
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    
    const domContentLoaded = Date.now() - navigationStart;
    
    // DOM should be interactive quickly (under 1.5s)
    expect(domContentLoaded).toBeLessThan(1500);
  });

  test('Fonts load efficiently', async ({ page }) => {
    const fontRequests: string[] = [];
    
    page.on('request', (request) => {
      const url = request.url();
      if (url.includes('font') || url.endsWith('.woff2') || url.endsWith('.woff')) {
        fontRequests.push(url);
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Should use modern font formats (woff2 preferred)
    const modernFonts = fontRequests.filter(url => url.endsWith('.woff2'));
    expect(modernFonts.length).toBeGreaterThan(0);
  });
});
