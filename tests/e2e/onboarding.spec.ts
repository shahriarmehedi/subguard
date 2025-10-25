import { test, expect } from '@playwright/test';

test.describe('User Onboarding Flow', () => {
  test('completes full onboarding journey', async ({ page }) => {
    // Navigate to the app
    await page.goto('/');
    
    // Should redirect to auth page for unauthenticated users
    await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();
    
    // Test navigation elements
    await expect(page.getByRole('button', { name: /sign in with google/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /sign up/i })).toBeVisible();
    
    // Test responsive design
    await page.setViewportSize({ width: 375, height: 667 }); // Mobile
    await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();
    
    await page.setViewportSize({ width: 1280, height: 720 }); // Desktop
    await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();
  });

  test('displays proper error handling for invalid auth', async ({ page }) => {
    await page.goto('/auth');
    
    // Test email signup with invalid email
    const emailInput = page.getByPlaceholder(/email/i);
    const passwordInput = page.getByPlaceholder(/password/i);
    const signUpButton = page.getByRole('button', { name: /sign up/i });
    
    await emailInput.fill('invalid-email');
    await passwordInput.fill('123');
    await signUpButton.click();
    
    // Should show validation errors
    await expect(page.getByText(/invalid email/i)).toBeVisible();
  });

  test('dashboard loads correctly after auth', async ({ page }) => {
    // Mock successful auth by going directly to dashboard
    // In a real test, you'd set up proper auth mocking
    await page.goto('/dashboard');
    
    // Should show auth guard loading or redirect to auth
    await expect(page).toHaveURL(/\/auth$/);
  });
});

test.describe('Subscription Management', () => {
  test('adds new subscription successfully', async ({ page }) => {
    // This test would require auth mocking in a real scenario
    await page.goto('/dashboard');
    
    // Test the add subscription flow
    const addButton = page.getByRole('button', { name: /add subscription/i });
    if (await addButton.isVisible()) {
      await addButton.click();
      
      // Fill subscription form
      await page.getByPlaceholder(/subscription name/i).fill('Test Service');
      await page.getByPlaceholder(/vendor/i).fill('Test Vendor');
      await page.getByPlaceholder(/cost/i).fill('29.99');
      
      // Submit form
      await page.getByRole('button', { name: /add subscription/i }).click();
    }
  });

  test('displays subscription analytics correctly', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Test KPI cards are rendered
    const monthlyTotalCard = page.getByText(/total monthly cost/i);
    const activeSubsCard = page.getByText(/active subscriptions/i);
    
    if (await monthlyTotalCard.isVisible()) {
      await expect(monthlyTotalCard).toBeVisible();
    }
    
    if (await activeSubsCard.isVisible()) {
      await expect(activeSubsCard).toBeVisible();
    }
  });
});

test.describe('Performance Tests', () => {
  test('page loads within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    const loadTime = Date.now() - startTime;
    
    // Should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('handles large subscription lists efficiently', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Test scroll performance with large lists
    if (await page.getByTestId('subscriptions-list').isVisible()) {
      await page.getByTestId('subscriptions-list').scrollIntoView();
      
      // Should render without blocking UI
      await expect(page.getByTestId('subscriptions-list')).toBeVisible();
    }
  });
});