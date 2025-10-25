# Performance Baseline & Monitoring

## Performance Targets

### Core Web Vitals

| Metric | Target (Good) | Warning | Poor | Current Status |
|--------|---------------|---------|------|----------------|
| LCP (Largest Contentful Paint) | < 2.5s | 2.5-4.0s | > 4.0s | ✅ Monitoring |
| FID (First Input Delay) | < 100ms | 100-300ms | > 300ms | ✅ Monitoring |
| CLS (Cumulative Layout Shift) | < 0.1 | 0.1-0.25 | > 0.25 | ✅ Monitoring |
| TTFB (Time to First Byte) | < 800ms | 800-1800ms | > 1800ms | ✅ Monitoring |
| FCP (First Contentful Paint) | < 1.8s | 1.8-3.0s | > 3.0s | ✅ Monitoring |

### Application Performance

| Metric | Target | Current |
|--------|--------|---------|
| Page Load Time | < 3s | 📊 TBD |
| Time to Interactive | < 3.5s | 📊 TBD |
| Bundle Size (JS) | < 1MB | 📊 TBD |
| API Response Time (p50) | < 200ms | 📊 TBD |
| API Response Time (p95) | < 500ms | 📊 TBD |
| Database Query Time (p50) | < 50ms | 📊 TBD |
| Database Query Time (p95) | < 200ms | 📊 TBD |

### Availability

| Metric | Target | Measurement |
|--------|--------|-------------|
| Uptime | 99.9% | Monthly |
| Error Rate | < 1% | Real-time |
| Success Rate (API) | > 99% | Real-time |

---

## Performance Monitoring

### Automated Monitoring

**Core Web Vitals (Implemented)**
- Real-time tracking in production
- Automatic reporting to PostHog
- Alerting on degradation
- Location: `src/lib/monitoring.ts`

**E2E Performance Tests (Implemented)**
- Automated Playwright tests
- Run on every deployment
- Tracks key metrics
- Location: `tests/e2e/performance.spec.ts`

---

## Monitoring Tools

### 1. PostHog Analytics
**Purpose:** User behavior and performance metrics

**Tracked Events:**
- Page views and load times
- Core Web Vitals
- User interactions
- Feature usage
- Error occurrences

**Access:** https://app.posthog.com/project/[project-id]

**Key Dashboards:**
- Performance Overview
- User Journey Funnel
- Error Tracking
- Feature Adoption

---

### 2. Sentry Error Tracking
**Purpose:** Error monitoring and debugging

**Tracked Data:**
- JavaScript errors
- Unhandled exceptions
- Failed API calls
- Performance issues
- Session replay (optional)

**Access:** https://sentry.io/organizations/[org]/issues/

**Configuration:**
```typescript
// src/lib/monitoring.ts
Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production",
  tracesSampleRate: 0.1, // 10% of transactions
  beforeSend(event) {
    // Filter sensitive data
    return event;
  }
});
```

---

### 3. Supabase Monitoring
**Purpose:** Database and edge function performance

**Metrics Available:**
- Database queries per second
- Average query duration
- Connection pool usage
- Edge function invocations
- Edge function duration
- Storage usage

**Access:** https://supabase.com/dashboard/project/aqbzfbxzgaeielhmegau/reports

---

### 4. Browser DevTools
**Purpose:** Local performance profiling

**Key Tools:**
- Performance tab: Flame graphs, FPS
- Network tab: Request timing, payload sizes
- Lighthouse: Automated audits
- Memory tab: Memory leaks

---

## Performance Testing

### Load Testing (To Implement)

**Tool Recommendation:** k6 or Artillery

**Test Scenarios:**
1. **Baseline Load**
   - 10 concurrent users
   - 5-minute duration
   - All major endpoints

2. **Peak Load**
   - 100 concurrent users
   - 15-minute duration
   - Simulate real usage patterns

3. **Stress Test**
   - Increase load until failure
   - Identify breaking point
   - Test recovery

**Example k6 Script:**
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 10 }, // Ramp up
    { duration: '5m', target: 10 }, // Stay at 10
    { duration: '2m', target: 50 }, // Ramp to 50
    { duration: '5m', target: 50 }, // Stay at 50
    { duration: '2m', target: 0 },  // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% under 500ms
    http_req_failed: ['rate<0.01'],   // Less than 1% errors
  },
};

export default function () {
  const res = http.get('https://subguard.lovable.app');
  check(res, {
    'status is 200': (r) => r.status === 200,
    'load time < 3s': (r) => r.timings.duration < 3000,
  });
  sleep(1);
}
```

---

## Performance Optimization

### Frontend Optimizations

**Implemented:**
- ✅ Code splitting with React lazy loading
- ✅ Image lazy loading
- ✅ Minification and tree-shaking (Vite)
- ✅ Gzip compression

**To Implement:**
- [ ] Service Worker for offline support
- [ ] Prefetching critical resources
- [ ] Image optimization (WebP, AVIF)
- [ ] Font optimization (preload, swap)
- [ ] CSS critical path optimization

**Bundle Size Monitoring:**
```bash
# Analyze bundle
npm run build -- --analyze

# Target: < 1MB total JS
# Current: Run command to check
```

---

### Backend Optimizations

**Implemented:**
- ✅ Database indexes on frequently queried columns
- ✅ Row Level Security (efficient policies)
- ✅ Connection pooling

**To Implement:**
- [ ] Query result caching
- [ ] API response caching
- [ ] Database query optimization
- [ ] Edge function cold start reduction

**Database Performance:**
```sql
-- Check slow queries
SELECT 
  query,
  calls,
  mean_exec_time,
  max_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Check missing indexes
SELECT schemaname, tablename, attname
FROM pg_stats
WHERE schemaname = 'public'
AND n_distinct < 0.01
AND null_frac < 0.01
ORDER BY tablename;
```

---

## Rate Limiting

### Current Configuration

**Global Rate Limits:**
```typescript
// To be implemented in edge functions
const rateLimits = {
  authenticated: {
    requests: 100,
    window: '1m'
  },
  unauthenticated: {
    requests: 20,
    window: '1m'
  }
};
```

**Endpoint-Specific Limits:**
| Endpoint | Limit | Window | Reason |
|----------|-------|--------|--------|
| `/subscriptions` | 100 req | 1 min | Standard CRUD |
| `/ai-insights` | 10 req | 1 hour | Resource intensive |
| `/gmail-scan` | 5 req | 1 hour | External API limit |
| `/export-user-data` | 3 req | 1 hour | Large payload |
| `/send-contact-email` | 5 req | 1 hour | Prevent spam |
| Auth endpoints | 5 req | 15 min | Brute force protection |

### Implementation

**Using Supabase Edge Functions:**
```typescript
// Example rate limiter
import { createClient } from '@supabase/supabase-js';

const rateLimitKey = `ratelimit:${userId}:${endpoint}`;

async function checkRateLimit(userId: string, endpoint: string) {
  const key = `ratelimit:${userId}:${endpoint}`;
  
  // Check Redis or use Supabase function
  const count = await incrementCounter(key, 60); // 60 second window
  
  if (count > LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: Date.now() + 60000
    };
  }
  
  return {
    allowed: true,
    remaining: LIMIT - count,
    resetAt: Date.now() + 60000
  };
}
```

---

## Uptime Monitoring

### Recommended Tools

**1. UptimeRobot (Free Tier)**
- Check every 5 minutes
- Email/SMS alerts
- Status page
- Setup: https://uptimerobot.com

**2. Better Stack (Formerly Uptime.com)**
- More advanced monitoring
- Multi-location checks
- Detailed analytics

**3. Supabase Built-in**
- Edge function monitoring
- Database uptime
- API endpoint checks

### Monitoring Endpoints

**Critical Endpoints:**
```
https://subguard.lovable.app/
https://subguard.lovable.app/auth
https://aqbzfbxzgaeielhmegau.supabase.co/functions/v1/subscriptions
https://aqbzfbxzgaeielhmegau.supabase.co/functions/v1/ai-insights
```

**Health Check Endpoint:**
```typescript
// To implement: /api/health
export function healthCheck() {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      database: await checkDatabase(),
      auth: await checkAuth(),
      storage: await checkStorage()
    }
  };
}
```

---

## Alert Configuration

### Critical Alerts (Immediate)
- **Application Down:** Uptime check fails
- **Error Rate > 10%:** Sentry threshold
- **Database Connection Pool Exhausted**
- **Edge Function Failures > 50%**
- **API Response Time > 5s (p95)**

### Warning Alerts (15 minutes)
- **Error Rate > 5%**
- **API Response Time > 2s (p95)**
- **Database Query Time > 500ms (p95)**
- **Memory Usage > 80%**

### Info Alerts (1 hour)
- **Error Rate > 1%**
- **Deployment completed**
- **Unusual traffic patterns**

### Alert Channels
1. **Slack:** #alerts channel
2. **Email:** On-call engineer
3. **SMS:** Critical only
4. **PagerDuty:** For rotation management

---

## Performance Budgets

### Bundle Size Budget
```json
{
  "main.js": "500kb",
  "vendor.js": "400kb",
  "css": "100kb",
  "total": "1MB"
}
```

**Enforcement:**
- CI/CD checks bundle size
- Fails build if exceeded
- Requires approval to increase

### Performance Budget
```json
{
  "LCP": "2500ms",
  "FID": "100ms",
  "CLS": "0.1",
  "TTI": "3500ms"
}
```

**Enforcement:**
- Lighthouse CI in pipeline
- Blocks merge if regression
- Weekly performance reports

---

## Baseline Establishment Process

### 1. Data Collection (Week 1)
- Deploy monitoring
- Collect baseline metrics
- Document current performance

### 2. Analysis (Week 2)
- Analyze patterns
- Identify bottlenecks
- Set realistic targets

### 3. Optimization (Weeks 3-4)
- Address low-hanging fruit
- Implement critical fixes
- Re-measure performance

### 4. Documentation (Week 5)
- Document baselines
- Create dashboards
- Set up alerts

---

## Performance Dashboard

### Key Metrics to Display

**Real-Time:**
- Current error rate
- Active users
- API response times
- Database connection count

**Hourly:**
- Request volume
- Error types
- Slowest endpoints
- Cache hit rate

**Daily:**
- Core Web Vitals trends
- User session duration
- Feature usage
- Conversion rates

**Weekly:**
- Performance trends
- Capacity planning metrics
- Cost analysis
- User growth

---

## Capacity Planning

### Current Limits

**Supabase Free Tier:**
- Database: 500 MB
- Storage: 1 GB
- Bandwidth: 2 GB
- Edge Functions: 500K requests/month

**Scaling Triggers:**
- Database > 80% capacity
- Storage > 80% capacity
- Consistent throttling
- Projected growth > 90 days

### Scaling Plan

**Phase 1: Optimization** (0-100 users)
- Current free tier sufficient
- Focus on code optimization

**Phase 2: Paid Tier** (100-1000 users)
- Upgrade to Supabase Pro
- More database capacity
- Better support

**Phase 3: Enterprise** (1000+ users)
- Dedicated resources
- Advanced features
- SLA guarantees

---

## Regular Reviews

### Daily
- Check error rates
- Review alerts
- Monitor deployments

### Weekly
- Performance dashboard review
- Trend analysis
- Capacity check

### Monthly
- Performance report
- Optimization review
- Budget analysis
- Capacity planning

### Quarterly
- Comprehensive audit
- Set new targets
- Tool evaluation
- Team training

---

## Performance Checklist

### Pre-Launch
- [ ] Core Web Vitals tracking enabled
- [ ] Error tracking configured
- [ ] Uptime monitoring active
- [ ] Rate limiting implemented
- [ ] Performance budgets set
- [ ] Alert thresholds configured
- [ ] Baseline metrics documented

### Post-Launch
- [ ] Monitor first 24 hours closely
- [ ] Establish baseline from real data
- [ ] Adjust alert thresholds if needed
- [ ] Document performance report
- [ ] Plan first optimizations

---

## Resources

- **Web.dev Performance:** https://web.dev/performance/
- **Core Web Vitals:** https://web.dev/vitals/
- **Lighthouse:** https://developers.google.com/web/tools/lighthouse
- **Supabase Performance:** https://supabase.com/docs/guides/platform/performance
- **k6 Load Testing:** https://k6.io/docs/

---

## Next Steps

1. **Immediate:**
   - Enable uptime monitoring
   - Set up alert channels
   - Document baseline metrics

2. **Short-term (1 month):**
   - Implement rate limiting
   - Add performance budgets to CI
   - Create performance dashboard

3. **Long-term (3 months):**
   - Implement load testing
   - Advanced caching strategies
   - Performance optimization sprint
