# Testing Guide

This document provides comprehensive information about testing in the SubGuard application.

## Testing Infrastructure

### Test Stack
- **Unit/Integration Tests**: Jest + React Testing Library
- **E2E Tests**: Playwright
- **Coverage**: Jest coverage reports
- **Type Safety**: TypeScript

### Test Utilities
Located in `src/test/test-utils.tsx`, this file provides:
- Custom render function with all providers
- Mock Supabase client
- Mock user and subscription data
- Helper functions for testing

## Running Tests

### Unit and Integration Tests
```bash
# Run all unit/integration tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- button.test
```

### E2E Tests
```bash
# Run all E2E tests
npm run test:e2e

# Run E2E tests in headed mode (see browser)
npm run test:e2e -- --headed

# Run specific E2E test file
npm run test:e2e -- onboarding.spec.ts

# Run E2E tests on specific browser
npm run test:e2e -- --project=chromium
npm run test:e2e -- --project=firefox
npm run test:e2e -- --project=webkit
```

## Test Structure

### Unit Tests
Unit tests should be colocated with the component/function they test:
```
src/
  components/
    ui/
      button.tsx
      __tests__/
        button.test.tsx
  hooks/
    use-mobile.tsx
    __tests__/
      use-mobile.test.tsx
  lib/
    utils.ts
    __tests__/
      utils.test.ts
```

### E2E Tests
E2E tests are located in the `tests/e2e/` directory:
```
tests/
  e2e/
    onboarding.spec.ts
    mobile-responsiveness.spec.ts
    performance.spec.ts
```

## Writing Tests

### Unit Test Example
```typescript
import { render, screen, fireEvent } from '@/test/test-utils';
import { Button } from '../button';

describe('Button Component', () => {
  it('renders button with children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### E2E Test Example
```typescript
import { test, expect } from '@playwright/test';

test('completes user flow', async ({ page }) => {
  await page.goto('/');
  
  await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();
  
  await page.click('text=Get Started');
  await expect(page).toHaveURL(/\/signup$/);
});
```

## Test Coverage

### Coverage Thresholds
Configured in `jest.config.js`:
- Branches: 80%
- Functions: 80%
- Lines: 80%
- Statements: 80%

### Viewing Coverage
```bash
npm test -- --coverage
```

Coverage reports are generated in the `coverage/` directory. Open `coverage/lcov-report/index.html` in a browser to view detailed coverage.

## Mobile Testing

### Testing Mobile Responsiveness
The project includes comprehensive mobile responsiveness tests in `tests/e2e/mobile-responsiveness.spec.ts`.

Tested viewports:
- iPhone SE (375x667)
- iPhone 12 Pro (390x844)
- Pixel 5 (393x851)
- iPad Pro (1024x1366)

Run mobile tests:
```bash
npm run test:e2e -- mobile-responsiveness.spec.ts
```

### Testing Touch Interactions
Mobile tests verify:
- Touch target sizes (minimum 40x40px)
- Dialog/modal responsiveness
- Navigation menu accessibility
- Form input sizes (16px+ to prevent iOS zoom)
- No horizontal scrolling

## Performance Testing

### Core Web Vitals
Performance tests measure:
- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1
- **TTFB** (Time to First Byte): monitored
- **FCP** (First Contentful Paint): monitored

Run performance tests:
```bash
npm run test:e2e -- performance.spec.ts
```

### Performance Monitoring
The app automatically tracks Core Web Vitals in production via:
- PostHog analytics
- Sentry performance monitoring

## Mocking

### Mocking Supabase
Use the provided mock Supabase client from test utils:
```typescript
import { mockSupabaseClient } from '@/test/test-utils';

jest.mock('@/integrations/supabase/client', () => ({
  supabase: mockSupabaseClient,
}));
```

### Mocking Hooks
```typescript
import { mockNavigate } from '@/test/test-utils';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));
```

## Best Practices

### Do's ✅
- Write tests for critical user flows
- Test accessibility (ARIA attributes, keyboard navigation)
- Test error states and edge cases
- Use semantic queries (getByRole, getByLabelText)
- Keep tests focused and independent
- Mock external dependencies
- Test mobile-specific behavior

### Don'ts ❌
- Don't test implementation details
- Don't use query selectors unless necessary
- Don't write flaky tests with hardcoded waits
- Don't test third-party library internals
- Don't skip accessibility testing

## CI/CD Integration

Tests run automatically on:
- Pull requests (GitHub Actions)
- Pre-commit hooks (optional)
- Deployment pipeline

### GitHub Actions
See `.github/workflows/ci.yml` for CI configuration.

## Debugging Tests

### Debug Unit Tests
```bash
# Run with Node debugger
node --inspect-brk node_modules/.bin/jest --runInBand

# Use VS Code debugger
# Add breakpoint and use "Jest: Debug" configuration
```

### Debug E2E Tests
```bash
# Run in headed mode with slow motion
npm run test:e2e -- --headed --slow-mo=1000

# Open Playwright Inspector
npm run test:e2e -- --debug

# Generate trace for failed tests
npm run test:e2e -- --trace on
```

## Continuous Improvement

### Adding New Tests
When adding new features:
1. Write unit tests for new components/functions
2. Add integration tests for complex interactions
3. Update E2E tests for critical user flows
4. Ensure coverage thresholds are maintained

### Test Maintenance
- Review and update tests when refactoring
- Remove obsolete tests
- Keep test data current
- Update snapshots when intentional changes occur

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## Getting Help

If tests are failing:
1. Check error messages carefully
2. Review recent code changes
3. Verify test data and mocks are up to date
4. Check for timing issues in async tests
5. Consult team members or documentation

For questions about testing strategy or implementation, reach out to the development team.
