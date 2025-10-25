# Rollback Procedures

## When to Rollback

Initiate rollback if any of these conditions occur:

### Critical (Immediate Rollback)
- Application completely down or unreachable
- Authentication system failure
- Data corruption or loss
- Security breach detected
- Error rate > 10%
- Payment processing failure

### High Priority (Rollback within 15 minutes)
- Core features broken for all users
- Database connection failures
- Error rate > 5%
- Performance degradation > 300%
- Critical integrations failing (Stripe, Gmail)

### Medium Priority (Evaluate and Decide)
- Non-critical features broken
- Error rate 2-5%
- Performance degradation 100-300%
- Affecting < 25% of users

---

## Rollback Decision Matrix

| Impact | Affected Users | Time to Fix | Decision |
|--------|---------------|-------------|----------|
| Critical | Any | > 30 min | ROLLBACK |
| High | > 50% | > 15 min | ROLLBACK |
| High | < 50% | < 15 min | FIX FORWARD |
| Medium | > 75% | > 1 hour | ROLLBACK |
| Medium | < 75% | < 30 min | FIX FORWARD |
| Low | Any | Any | FIX FORWARD |

---

## Rollback Types

### 1. Frontend Rollback (5 minutes)

**When:** UI issues, frontend errors, build problems

**Steps:**
1. Open Lovable project interface
2. Navigate to version history
3. Find last known good version
4. Click "Revert to this version"
5. Wait for automatic redeployment
6. Verify frontend loads correctly

**Verification:**
```bash
# Check application loads
curl -I https://subguard.lovable.app

# Check for console errors
# Open browser DevTools > Console
```

---

### 2. Edge Function Rollback (10 minutes)

**When:** Backend logic errors, edge function failures

**Option A: Revert Specific Function**
```bash
# 1. List function versions
supabase functions list --project-ref aqbzfbxzgaeielhmegau

# 2. Revert to previous version
supabase functions deploy <function-name> \
  --project-ref aqbzfbxzgaeielhmegau \
  --version <previous-version>
```

**Option B: Disable Problematic Function**
1. Go to Supabase Dashboard > Edge Functions
2. Select function
3. Click "Disable"
4. Users will see graceful error messages

**Verification:**
```bash
# Test function endpoint
curl -X POST \
  https://aqbzfbxzgaeielhmegau.supabase.co/functions/v1/<function-name> \
  -H "Authorization: Bearer $TOKEN"
```

---

### 3. Database Rollback (30-60 minutes)

**When:** Schema changes causing issues, data integrity problems

⚠️ **WARNING:** Database rollbacks are complex and risky. Consider alternatives first.

#### Option A: Point-in-Time Recovery (Recommended)
1. Go to Supabase Dashboard > Database > Backups
2. Select backup from before deployment
3. Click "Restore"
4. Choose "Create new project" or "Restore to current"
5. Wait for restoration (15-30 minutes)
6. Update connection strings if new project created
7. Verify data integrity

#### Option B: Reverse Migration
```sql
-- Create reverse migration
-- Example: If you added a column, drop it

BEGIN;

-- Your reverse migration SQL here
-- DROP COLUMN, DROP TABLE, etc.

-- Verify changes
SELECT * FROM information_schema.tables 
WHERE table_schema = 'public';

COMMIT; -- Only if everything looks correct
-- Or ROLLBACK; if issues detected
```

**Verification:**
```sql
-- Check table structure
\d+ public.table_name

-- Check RLS policies
SELECT * FROM pg_policies WHERE schemaname = 'public';

-- Check data integrity
SELECT COUNT(*) FROM critical_tables;
```

---

### 4. Full System Rollback (45-90 minutes)

**When:** Multiple components affected, complex deployment

**Steps:**

1. **Declare Incident** (2 minutes)
   - Post in incident channel
   - Notify on-call team
   - Update status page

2. **Stop Incoming Changes** (3 minutes)
   - Pause any ongoing deployments
   - Lock production branch
   - Disable CI/CD pipelines

3. **Database Rollback** (30-60 minutes)
   - Follow Database Rollback procedures above
   - Create full backup before rollback
   - Document all changes

4. **Edge Functions Rollback** (10 minutes)
   - Revert all deployed functions
   - Or disable problematic functions

5. **Frontend Rollback** (5 minutes)
   - Revert to last known good version in Lovable

6. **Verification** (15-20 minutes)
   - Run full health check suite
   - Test critical user flows
   - Verify integrations working

7. **Communication** (5 minutes)
   - Notify users of restoration
   - Update status page
   - Post in team channels

---

## Rollback Checklist

### Pre-Rollback
- [ ] Incident declared in team channel
- [ ] Decision maker identified
- [ ] Backup of current state created
- [ ] Rollback plan reviewed
- [ ] Team members notified

### During Rollback
- [ ] Changes being tracked in incident log
- [ ] Status page updated
- [ ] Users notified if user-facing
- [ ] Each step verified before proceeding

### Post-Rollback
- [ ] Full health check completed
- [ ] Critical paths tested
- [ ] Monitoring verified working
- [ ] Users notified of restoration
- [ ] Incident report created
- [ ] Post-mortem scheduled

---

## Emergency Contacts

### Immediate Response
- **On-Call Engineer:** [Phone/Slack]
- **Tech Lead:** [Phone/Slack]
- **CTO:** [Phone/Slack]

### External Support
- **Supabase:** support@supabase.io
- **Lovable:** Discord community
- **Stripe:** Contact through dashboard

---

## Rollback Testing

### Monthly Rollback Drill
Test rollback procedures monthly in staging:

```bash
# 1. Deploy a "broken" version
# 2. Practice rollback procedures
# 3. Time each step
# 4. Document issues
# 5. Update procedures
```

---

## Partial Rollback Strategies

### Feature Flag Rollback
If using feature flags:
```typescript
// Disable problematic feature
await supabase
  .from('feature_flags')
  .update({ enabled: false })
  .eq('name', 'problematic_feature');
```

### Traffic Routing
Route traffic away from problematic endpoints:
- Use Supabase edge function disable
- Update DNS (for critical issues)
- Implement maintenance mode

---

## Data Integrity Verification

After any rollback, verify:

```sql
-- Check user count unchanged
SELECT COUNT(*) FROM auth.users;

-- Check subscriptions intact
SELECT COUNT(*) FROM public.subscriptions;

-- Check profiles exist for all users
SELECT COUNT(*) FROM public.profiles;

-- Verify no orphaned records
SELECT u.id 
FROM auth.users u 
LEFT JOIN public.profiles p ON u.id = p.user_id 
WHERE p.user_id IS NULL;
```

---

## Communication Templates

### User Notification (Critical)
```
🚨 We're experiencing technical difficulties. 
Our team is working on a fix. 
Current impact: [Brief description]
Expected resolution: [Time estimate]
Status updates: [Status page URL]
```

### User Notification (Resolved)
```
✅ Issue resolved. All systems operational.
We apologize for the inconvenience.
What happened: [Brief explanation]
What we're doing: [Prevention measures]
```

### Team Notification
```
🔄 ROLLBACK IN PROGRESS
Reason: [Issue description]
Components: [Frontend/Backend/Database]
ETA: [Time estimate]
Lead: [Person name]
Tracking: [Incident URL]
```

---

## Post-Rollback Actions

### Immediate (Within 1 hour)
1. Verify all systems operational
2. Monitor error rates closely
3. Check user reports
4. Review logs for issues
5. Update status page to "operational"

### Short Term (Within 24 hours)
1. Create incident report
2. Identify root cause
3. Document lessons learned
4. Update rollback procedures
5. Plan fix for rolled-back deployment

### Long Term (Within 1 week)
1. Conduct post-mortem meeting
2. Implement preventive measures
3. Update testing procedures
4. Review monitoring/alerting
5. Share learnings with team

---

## Rollback Metrics

Track these metrics for each rollback:

- **Detection Time:** Time from deploy to issue detected
- **Decision Time:** Time from detection to rollback decision
- **Execution Time:** Time to complete rollback
- **Total Downtime:** Time from issue to resolution
- **Users Affected:** Number/percentage of users impacted
- **Data Loss:** Any data lost (should be ZERO)

### Target Times
- Frontend rollback: < 5 minutes
- Edge function rollback: < 10 minutes
- Database rollback: < 60 minutes
- Full system rollback: < 90 minutes

---

## Prevention

The best rollback is one you never need:

1. **Staging Environment**
   - Test all changes in staging first
   - Mirror production as closely as possible

2. **Gradual Rollouts**
   - Deploy to small percentage of users first
   - Monitor before full rollout

3. **Feature Flags**
   - Deploy code disabled by default
   - Enable features gradually

4. **Automated Testing**
   - Comprehensive E2E tests
   - Run before every deployment

5. **Monitoring**
   - Real-time error tracking
   - Performance monitoring
   - Automated alerts

---

## Rollback Authority

Who can authorize rollbacks:

- **Frontend Only:** Any engineer
- **Edge Functions:** Senior engineer or above
- **Database:** Tech lead approval required
- **Full System:** CTO approval required

In emergencies, anyone can initiate rollback and notify afterwards.

---

## Notes

- Document every rollback in incident log
- Learn from each rollback
- Update procedures based on experience
- Practice rollbacks regularly
- Keep contact list updated
- Maintain rollback tooling
