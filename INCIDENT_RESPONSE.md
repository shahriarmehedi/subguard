# Incident Response Plan

## Incident Severity Levels

### SEV-1: Critical
**Impact:** Complete service outage or security breach
**Response Time:** Immediate (< 5 minutes)
**Examples:**
- Application completely down
- Authentication system failure
- Data breach or leak
- Payment processing down
- Database corruption

### SEV-2: High
**Impact:** Major feature broken, significant user impact
**Response Time:** < 15 minutes
**Examples:**
- Core feature unavailable
- Performance degradation > 300%
- Error rate > 5%
- Critical integration failure

### SEV-3: Medium
**Impact:** Minor feature broken, limited user impact
**Response Time:** < 1 hour
**Examples:**
- Non-critical feature broken
- Performance degradation 100-300%
- Error rate 2-5%
- Affecting < 25% of users

### SEV-4: Low
**Impact:** Minimal user impact
**Response Time:** Next business day
**Examples:**
- UI glitches
- Non-critical bugs
- Performance degradation < 100%
- Documentation issues

---

## Incident Response Team

### Roles

**Incident Commander (IC)**
- Owns the incident
- Makes decisions
- Coordinates response
- Updates stakeholders

**Technical Lead**
- Diagnoses technical issues
- Implements fixes
- Coordinates with engineers

**Communications Lead**
- Updates status page
- Notifies users
- Handles external communications
- Documents timeline

**Support Lead**
- Monitors user reports
- Provides user updates
- Escalates critical issues

---

## Response Procedures

### Step 1: Detection (0-2 minutes)

**Automated Detection:**
- Sentry error alerts
- Uptime monitoring alerts
- Performance degradation alerts
- User report system

**Manual Detection:**
- Support ticket spike
- Social media mentions
- Internal testing

**Actions:**
1. Acknowledge alert
2. Verify issue is real
3. Check scope of impact
4. Determine severity level

---

### Step 2: Declaration (2-5 minutes)

**Declare Incident if:**
- Meets severity criteria (SEV-1 to SEV-3)
- Impact unclear but potentially serious
- Multiple systems affected

**Declaration Process:**
1. Post in #incidents channel:
   ```
   🚨 INCIDENT DECLARED
   Severity: [SEV-X]
   Summary: [Brief description]
   IC: [Your name]
   Link: [Incident doc]
   ```

2. Create incident document from template
3. Assign roles (IC, Tech Lead, Comms)
4. Start incident log

---

### Step 3: Assessment (5-15 minutes)

**Information Gathering:**
- Check monitoring dashboards
  - Sentry: Error rates and types
  - PostHog: User behavior changes
  - Supabase: Database metrics
  - Edge Functions: Response times

- Review recent changes
  - Last deployment time
  - Recent migrations
  - Configuration changes

- Check dependencies
  - Supabase status
  - Stripe status
  - Third-party services

**Key Questions:**
1. What is broken?
2. How many users affected?
3. When did it start?
4. What changed recently?
5. Is data at risk?

---

### Step 4: Response (15 minutes - 4 hours)

**SEV-1 Response:**
1. Page on-call team immediately
2. Consider rollback (see ROLLBACK_PROCEDURES.md)
3. Update status page to "Major Outage"
4. Post user notification
5. All hands on deck

**SEV-2 Response:**
1. Notify on-call engineer
2. Evaluate fix vs rollback
3. Update status page to "Partial Outage"
4. Monitor error rates
5. Implement fix or rollback

**SEV-3 Response:**
1. Assign to available engineer
2. Schedule fix within SLA
3. Update status page if user-facing
4. Monitor for escalation

**Decision Points:**
- Rollback if fix > 30 minutes (SEV-1)
- Rollback if fix > 1 hour (SEV-2)
- Fix forward if isolated issue
- Disable feature if affecting core

---

### Step 5: Communication

**Internal Communication:**
Update every 15 minutes in #incidents:
```
⏱️ [Timestamp]
Status: [Investigating/Identified/Monitoring/Resolved]
Update: [Brief status update]
Next update: [Time]
```

**External Communication:**

**Status Page Updates:**
1. Initial post (within 5 minutes):
   ```
   🔍 Investigating
   We're aware of an issue with [feature]. 
   Our team is investigating.
   ```

2. Progress updates (every 30 minutes):
   ```
   🔧 Identified
   We've identified the issue and are implementing a fix.
   Estimated resolution: [Time]
   ```

3. Resolution:
   ```
   ✅ Resolved
   The issue has been resolved. 
   All systems operational.
   ```

**User Notifications:**
- Email if affects > 50% of users
- In-app notification for all affected users
- Social media if major outage

---

### Step 6: Monitoring (Post-Fix)

**First Hour:**
- Watch error rates every 5 minutes
- Monitor user feedback
- Check related metrics
- Verify fix is stable

**First 24 Hours:**
- Review logs for patterns
- Monitor performance metrics
- Check for regression
- Analyze user behavior changes

**Criteria for Resolution:**
- Error rate back to baseline
- No new related errors
- Performance metrics normal
- No user complaints
- All health checks passing

---

## Incident Workflow

```mermaid
graph TD
    A[Detect Issue] --> B{Verify Real?}
    B -->|No| C[Close Alert]
    B -->|Yes| D[Determine Severity]
    D --> E{SEV-1?}
    E -->|Yes| F[Page On-Call]
    E -->|No| G[Assign Engineer]
    F --> H[Declare Incident]
    G --> H
    H --> I[Assess Impact]
    I --> J{Rollback?}
    J -->|Yes| K[Execute Rollback]
    J -->|No| L[Implement Fix]
    K --> M[Monitor]
    L --> M
    M --> N{Resolved?}
    N -->|No| I
    N -->|Yes| O[Update Status]
    O --> P[Post-Mortem]
```

---

## Investigation Tools

### 1. Sentry
```
URL: https://sentry.io/organizations/[org]/issues/
Quick filters:
- Last 1 hour
- Production environment
- Unresolved
- Sort by frequency
```

### 2. Edge Function Logs
```
URL: https://supabase.com/dashboard/project/aqbzfbxzgaeielhmegau/functions/[function]/logs
Look for:
- Error messages
- Slow queries
- Authentication failures
- Rate limit errors
```

### 3. Database
```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check slow queries
SELECT query, mean_exec_time 
FROM pg_stat_statements 
ORDER BY mean_exec_time DESC 
LIMIT 10;

-- Check table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### 4. Network Requests
Use browser DevTools > Network tab:
- Check for failed requests
- Verify response times
- Check for CORS errors
- Verify authentication headers

---

## Common Issues & Quick Fixes

### Issue: Edge Function Timeout
**Symptoms:** 504 errors, slow responses
**Quick Fix:**
```bash
# Check function logs
# Optimize query or increase timeout
# Add caching if appropriate
```

### Issue: Database Connection Pool Exhausted
**Symptoms:** "Too many connections" errors
**Quick Fix:**
```sql
-- Check connections
SELECT count(*) FROM pg_stat_activity;

-- Kill idle connections
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE state = 'idle' 
AND state_change < current_timestamp - INTERVAL '5 minutes';
```

### Issue: High Error Rate
**Symptoms:** Sentry alert, error spike
**Quick Fix:**
1. Check latest deployment
2. Review error details in Sentry
3. Rollback if deployment-related
4. Add error handling if code bug

### Issue: Authentication Failures
**Symptoms:** Users can't log in
**Quick Fix:**
1. Check Supabase Auth status
2. Verify JWT secret unchanged
3. Check email service (Resend)
4. Review RLS policies

---

## Escalation Paths

### Technical Escalation
1. On-Call Engineer (< 5 min)
2. Senior Engineer (< 15 min)
3. Tech Lead (< 30 min)
4. CTO (SEV-1 only)

### External Escalation
1. Check service status pages:
   - Supabase: https://status.supabase.com
   - Stripe: https://status.stripe.com
   - Resend: https://resend.com/status

2. Contact support:
   - Supabase: support@supabase.io
   - Stripe: Dashboard > Support
   - Resend: support@resend.com

---

## Incident Documentation

### Incident Log Template
```markdown
# Incident [ID]: [Brief Title]

**Severity:** SEV-X
**Status:** [Open/Resolved]
**Started:** [Timestamp]
**Resolved:** [Timestamp]
**Duration:** [Time]

## Impact
- Users affected: [Number/Percentage]
- Services impacted: [List]
- Data loss: [Yes/No - Details]

## Timeline
- [HH:MM] - Issue detected
- [HH:MM] - Incident declared
- [HH:MM] - Root cause identified
- [HH:MM] - Fix implemented
- [HH:MM] - Monitoring
- [HH:MM] - Resolved

## Root Cause
[Detailed explanation]

## Resolution
[What was done to fix]

## Action Items
- [ ] [Action 1] - Owner: [Name] - Due: [Date]
- [ ] [Action 2] - Owner: [Name] - Due: [Date]
```

---

## Post-Incident Review

### Within 24 Hours
1. Create initial incident report
2. Document timeline
3. Identify immediate action items

### Within 1 Week
1. Conduct post-mortem meeting (blameless)
2. Analyze root cause
3. Identify prevention measures
4. Update runbooks/procedures
5. Share learnings with team

### Post-Mortem Questions
1. What happened?
2. Why did it happen?
3. How did we respond?
4. What went well?
5. What could improve?
6. How do we prevent recurrence?

---

## Incident Metrics

Track and review monthly:
- **MTTD** (Mean Time To Detect): Target < 5 min
- **MTTA** (Mean Time To Acknowledge): Target < 5 min
- **MTTR** (Mean Time To Resolve): 
  - SEV-1: < 1 hour
  - SEV-2: < 4 hours
  - SEV-3: < 24 hours
- **Incident Frequency:** Trend over time
- **Repeat Incidents:** Should decrease over time

---

## On-Call Expectations

### Responsibilities
- Respond to pages within 5 minutes
- Available for duration of shift
- Escalate if unable to resolve
- Document all incidents
- Conduct post-mortems

### On-Call Rotation
- Duration: 1 week
- Handoff: Monday 9 AM UTC
- Backup: Always assigned

### On-Call Tools
- Phone with alerts enabled
- Laptop with VPN access
- Access to all monitoring tools
- Emergency contact list

---

## Training & Drills

### Monthly Drills
- Practice incident response
- Test rollback procedures
- Review runbooks
- Update contact lists

### Quarterly Reviews
- Review all incidents
- Update procedures
- Team training sessions
- Tool evaluations

---

## Contact Information

### Internal
- **On-Call Primary:** [Phone/Slack]
- **On-Call Backup:** [Phone/Slack]
- **Tech Lead:** [Phone/Slack]
- **CTO:** [Phone/Slack]

### External
- **Supabase Support:** support@supabase.io
- **Stripe Support:** Dashboard > Help
- **Resend Support:** support@resend.com

### Status Pages
- **Our Status:** [URL]
- **Supabase:** https://status.supabase.com
- **Stripe:** https://status.stripe.com

---

## Appendix: Incident Templates

### Slack Incident Declaration
```
🚨 INCIDENT: [Brief Title]
Severity: SEV-X
IC: @[name]
Status: Investigating
Impact: [Brief description]
Doc: [Link]
Channel: #incident-[id]
```

### Status Page Update
```
[Timestamp] - [Status]
[Detailed update about current situation]
[What we're doing]
[Expected resolution time]
```

### User Email Template
```
Subject: Service Update - [Brief Description]

Hello,

We want to inform you about a recent issue with SubGuard.

What happened: [Brief explanation]
Impact: [What users experienced]
Resolution: [What we did]
Prevention: [What we're doing to prevent recurrence]

We apologize for any inconvenience.

The SubGuard Team
```
