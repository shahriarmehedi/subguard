# Deployment Runbook

## Pre-Deployment Checklist

### 1. Code Quality
- [ ] All tests passing (`npm run test:e2e`)
- [ ] No TypeScript errors (`npm run build`)
- [ ] No console errors in dev environment
- [ ] Code review completed
- [ ] Security scan completed (use security tool)

### 2. Database
- [ ] All migrations applied and tested
- [ ] RLS policies verified
- [ ] Backup created
- [ ] Indexes optimized

### 3. Environment
- [ ] All secrets configured in Supabase dashboard
- [ ] Environment variables reviewed
- [ ] API keys rotated if needed
- [ ] Rate limits configured

### 4. Monitoring
- [ ] Sentry error tracking configured
- [ ] PostHog analytics active
- [ ] Edge function logging enabled
- [ ] Uptime monitoring set up

### 5. Security
- [ ] Leaked password protection enabled
- [ ] CORS configured correctly
- [ ] JWT settings verified
- [ ] SSL certificates valid

---

## Deployment Process

### Step 1: Prepare Release

```bash
# 1. Create release branch
git checkout -b release/v1.x.x

# 2. Update version numbers
# Update package.json, CHANGELOG.md

# 3. Run full test suite
npm run test:e2e
npm run build

# 4. Tag release
git tag -a v1.x.x -m "Release version 1.x.x"
git push origin v1.x.x
```

### Step 2: Database Migrations

```bash
# 1. Review pending migrations
# Check supabase/migrations/ folder

# 2. Apply migrations to production
# Migrations are auto-applied through Lovable/Supabase

# 3. Verify migration success
# Check Supabase dashboard > SQL Editor > History
```

### Step 3: Deploy Edge Functions

Edge functions deploy automatically through Lovable. To verify:

1. Go to Supabase Dashboard > Edge Functions
2. Check deployment status
3. Review logs for any errors
4. Test critical endpoints

**Manual deployment (if needed):**
```bash
supabase functions deploy --project-ref aqbzfbxzgaeielhmegau
```

### Step 4: Deploy Frontend

Frontend deploys automatically through Lovable. To deploy manually:

1. Click "Publish" button in Lovable interface
2. Monitor build progress
3. Verify deployment at staging URL
4. Test critical user flows

### Step 5: Verify Deployment

#### Health Checks
- [ ] Application loads without errors
- [ ] Authentication working
- [ ] Database queries executing
- [ ] Edge functions responding
- [ ] Third-party integrations active

#### Critical Path Testing
1. **User Registration**
   - Sign up with new email
   - Verify email confirmation
   - Complete onboarding

2. **Core Functionality**
   - Add subscription
   - View dashboard
   - Generate AI insights
   - Receive notifications

3. **Integrations**
   - Gmail sync
   - Stripe checkout
   - Email notifications

### Step 6: Monitor

#### First Hour
- Watch error rates in Sentry
- Monitor response times
- Check database connections
- Review edge function logs

#### First 24 Hours
- Analyze user behavior in PostHog
- Check for new error patterns
- Monitor performance metrics
- Review support tickets

---

## Post-Deployment

### Immediate Actions
1. Announce deployment in relevant channels
2. Update status page
3. Monitor error rates (should be < 1%)
4. Watch for performance degradation

### Documentation
1. Update CHANGELOG.md
2. Document any configuration changes
3. Update API documentation if needed
4. Create release notes

### Cleanup
1. Delete old build artifacts
2. Archive old logs (> 90 days)
3. Review and remove unused secrets
4. Clean up test data

---

## Deployment Schedule

### Recommended Windows
- **Preferred:** Tuesday-Thursday, 10 AM - 2 PM UTC
- **Avoid:** Fridays, weekends, holidays
- **Emergency:** Any time with proper approval

### Maintenance Windows
- **Regular:** First Tuesday of month, 2 AM - 4 AM UTC
- **Emergency:** As needed with 1-hour notice

---

## Rollback Procedures

See ROLLBACK_PROCEDURES.md for detailed instructions.

### Quick Rollback
If critical issues detected within 30 minutes:

```bash
# 1. Revert to previous version in Lovable
# Click "Revert" on the previous working version

# 2. Rollback database (if needed)
# Use Supabase dashboard > Database > Backups

# 3. Notify team
# Post in incident channel
```

---

## Emergency Contacts

### On-Call Rotation
- **Primary:** [Team Lead]
- **Secondary:** [Senior Dev]
- **Escalation:** [Tech Lead]

### External Services
- **Supabase Support:** support@supabase.io
- **Stripe Support:** support@stripe.com
- **Resend Support:** support@resend.com

---

## Deployment Verification Script

```bash
#!/bin/bash
# deploy-verify.sh

echo "🔍 Verifying deployment..."

# Check frontend
curl -f https://subguard.lovable.app/health || exit 1

# Check edge functions
curl -f https://aqbzfbxzgaeielhmegau.supabase.co/functions/v1/subscriptions \
  -H "Authorization: Bearer $TEST_TOKEN" || exit 1

# Check database
psql $DATABASE_URL -c "SELECT 1" || exit 1

echo "✅ Deployment verified!"
```

---

## Monitoring URLs

- **Application:** https://subguard.lovable.app
- **Supabase Dashboard:** https://supabase.com/dashboard/project/aqbzfbxzgaeielhmegau
- **Sentry:** https://sentry.io/organizations/[org]/issues/
- **PostHog:** https://app.posthog.com/project/[project]

---

## Common Issues

### Issue: Build Fails
**Solution:**
1. Check TypeScript errors: `npm run build`
2. Clear cache: `rm -rf node_modules/.vite`
3. Reinstall dependencies: `npm install`

### Issue: Edge Functions Not Deploying
**Solution:**
1. Check function logs in Supabase dashboard
2. Verify secrets are configured
3. Check verify_jwt settings in config.toml

### Issue: Database Connection Errors
**Solution:**
1. Check connection pooling settings
2. Verify RLS policies
3. Review recent migrations

---

## Performance Targets

After deployment, verify these metrics:

- **Page Load Time:** < 3 seconds (95th percentile)
- **API Response Time:** < 500ms (median)
- **Error Rate:** < 1%
- **Uptime:** > 99.9%
- **Database Query Time:** < 100ms (median)

---

## Security Checklist

Post-deployment security verification:

- [ ] Run security scan tool
- [ ] Review authentication logs
- [ ] Check for exposed secrets
- [ ] Verify HTTPS everywhere
- [ ] Test rate limiting
- [ ] Review CORS settings
- [ ] Audit RLS policies

---

## Success Criteria

Deployment is successful when:

1. ✅ All health checks pass
2. ✅ No critical errors in logs
3. ✅ Performance metrics within targets
4. ✅ User authentication working
5. ✅ Core features functional
6. ✅ No increase in error rates
7. ✅ Monitoring and alerts active

---

## Notes

- Always communicate deployment status
- Keep deployment windows short (< 30 minutes)
- Have rollback plan ready
- Monitor closely for first 24 hours
- Document any issues encountered
