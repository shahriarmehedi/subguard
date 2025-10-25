# Compliance & Data Protection

## GDPR Compliance

### Overview
SubGuard is fully GDPR-compliant, providing users with complete control over their personal data.

### Legal Basis for Processing
- **Consent:** Users explicitly consent during signup
- **Contract:** Processing necessary for service delivery
- **Legitimate Interest:** Security and fraud prevention

---

## User Rights (GDPR)

### 1. Right to Access
**Implementation:**
- Users can view all their data in Settings
- Export function provides complete data dump
- Edge Function: `export-user-data`

**Response Time:** Within 30 days (typically instant)

### 2. Right to Rectification
**Implementation:**
- Users can update profile information
- Edit subscription details
- Modify preferences in Settings

**Response Time:** Instant via UI

### 3. Right to Erasure ("Right to be Forgotten")
**Implementation:**
- Account deletion in Settings
- Complete data removal within 30 days
- Edge Function: `delete-user-account`

**Data Retention After Deletion:**
- Backup retention: 90 days (for disaster recovery)
- Audit logs: 90 days (for security)
- All permanently deleted after retention period

### 4. Right to Data Portability
**Implementation:**
- Export data in machine-readable JSON format
- Includes all user data, subscriptions, usage analytics
- Edge Function: `export-user-data`

**Response Time:** Instant download

### 5. Right to Object
**Implementation:**
- Privacy settings for processing consent
- Marketing opt-out options
- Analytics opt-out available

### 6. Right to Restrict Processing
**Implementation:**
- Users can disable specific features
- Privacy settings control data usage
- Integration disconnection available

### 7. Right to Be Informed
**Implementation:**
- Clear privacy policy
- Transparent data collection notices
- Regular privacy updates

---

## Data We Collect

### Personal Data
- Email address (required)
- Full name (optional)
- Profile picture (optional)
- Password (hashed with bcrypt)

### Usage Data
- Subscription information
- Billing amounts and dates
- Usage analytics
- Feature interaction data

### Integration Data
- Gmail OAuth tokens (encrypted)
- Stripe customer IDs
- Plaid bank link tokens

### Technical Data
- IP addresses (for security)
- Browser information
- Device type
- Session data

---

## Data Storage

### Location
- **Primary:** Supabase (AWS US-East-1)
- **Backups:** AWS S3 (encrypted at rest)
- **Email Service:** Resend (EU region)

### Encryption
- **At Rest:** AES-256 encryption
- **In Transit:** TLS 1.3
- **Passwords:** bcrypt with salt rounds
- **OAuth Tokens:** Encrypted before storage

### Access Control
- Row Level Security (RLS) on all tables
- Users can only access their own data
- Admin access logged in audit trail
- Regular security audits

---

## Data Retention Policy

### Active Users
- Profile data: Retained while account active
- Subscriptions: Retained while account active
- Usage analytics: 2 years
- Audit logs: 90 days

### Deleted Accounts
- Soft delete: 30 days (recoverable)
- Hard delete: After 30 days
- Backups: Purged after 90 days
- Audit logs: 90 days from deletion

### Specific Data Types
| Data Type | Retention Period | Reason |
|-----------|-----------------|---------|
| User profile | Account lifetime | Service delivery |
| Subscriptions | Account lifetime | Service delivery |
| Usage analytics | 2 years | Analytics, improvement |
| Audit logs | 90 days | Security, compliance |
| Email logs | 30 days | Delivery verification |
| Error logs | 90 days | Debugging, monitoring |
| Backups | 90 days | Disaster recovery |

---

## Third-Party Data Processors

### Supabase (Database & Auth)
- **Purpose:** Application hosting, database, authentication
- **Data:** All user data
- **Location:** US-East-1 (AWS)
- **Agreement:** DPA signed
- **Compliance:** GDPR, SOC 2, ISO 27001

### Stripe
- **Purpose:** Payment processing
- **Data:** Email, customer ID, payment information
- **Location:** Global (PCI compliant)
- **Agreement:** DPA built into terms
- **Compliance:** PCI-DSS, GDPR

### Resend
- **Purpose:** Transactional emails
- **Data:** Email addresses, names
- **Location:** EU region available
- **Agreement:** DPA available
- **Compliance:** GDPR

### Google (Gmail Integration)
- **Purpose:** Subscription detection
- **Data:** OAuth tokens, email metadata
- **Location:** Global
- **Agreement:** Google Cloud Terms
- **Compliance:** GDPR

### Plaid (Banking)
- **Purpose:** Bank account linking
- **Data:** Bank credentials, transaction data
- **Location:** US
- **Agreement:** DPA signed
- **Compliance:** SOC 2, PCI-DSS

### PostHog (Analytics)
- **Purpose:** Product analytics
- **Data:** Usage data, events (anonymizable)
- **Location:** US or EU (configurable)
- **Agreement:** DPA available
- **Compliance:** GDPR

### Sentry (Error Tracking)
- **Purpose:** Error monitoring
- **Data:** Error logs, stack traces
- **Location:** US
- **Agreement:** DPA available
- **Compliance:** GDPR, SOC 2

---

## Privacy by Design

### Data Minimization
- Only collect necessary data
- No tracking of non-essential information
- Users can opt out of analytics

### Purpose Limitation
- Data used only for stated purposes
- No selling of user data
- No unauthorized sharing

### Storage Limitation
- Automatic deletion of old data
- Regular cleanup of unused data
- Clear retention policies

### Security Measures
- Encryption at rest and in transit
- Regular security audits
- Penetration testing
- Access logging

---

## Cookie Policy

### Essential Cookies
- **Session Cookie:** Authentication (required)
- **Consent Cookie:** Cookie preferences (required)

### Analytics Cookies (Optional)
- **PostHog:** Product analytics
- Users can opt out in privacy settings

### No Third-Party Tracking
- No Facebook Pixel
- No Google Analytics
- No advertising cookies

---

## User Consent Management

### Consent Collection
- Clear opt-in during signup
- Granular consent options
- Easy to withdraw consent

### Consent Records
```sql
-- Stored in profiles table
{
  "data_processing_consent": true,
  "marketing_consent": false,
  "analytics_consent": true,
  "consent_date": "2024-01-01T00:00:00Z"
}
```

### Consent Withdrawal
- Available in Privacy Settings
- Immediate effect
- Confirmation provided

---

## Data Breach Protocol

### Detection
- Automated monitoring via Sentry
- Manual security audits
- User reports

### Response (Within 72 hours)
1. **Immediate** (< 1 hour)
   - Contain breach
   - Assess scope
   - Secure systems

2. **Short-term** (< 24 hours)
   - Notify affected users
   - Document incident
   - Begin investigation

3. **Regulatory** (< 72 hours)
   - Notify supervisory authority if required
   - Provide breach details
   - Outline remediation steps

### User Notification
```
Subject: Important Security Notice

We are writing to inform you of a security incident 
that may have affected your SubGuard account.

What happened: [Details]
What data was affected: [Specific data]
What we're doing: [Response actions]
What you should do: [User actions]

We take your privacy seriously and apologize for this incident.
```

---

## International Data Transfers

### EU to US Transfers
- **Mechanism:** Standard Contractual Clauses (SCCs)
- **Safeguards:** Encryption, access controls
- **Alternative:** EU hosting available on request

### Data Localization
- Option to store data in EU region
- Contact support for migration
- No additional cost

---

## Children's Privacy (COPPA)

### Age Restriction
- Service requires users 16+ years old
- Age verification during signup
- Immediate account deletion if underage discovered

### No Collection from Children
- No intentional collection from children
- Parent/guardian consent required for 13-16 (if applicable)

---

## California Privacy Rights (CCPA)

### Rights for California Residents
1. Right to know what data is collected
2. Right to delete personal information
3. Right to opt-out of data sales (N/A - we don't sell)
4. Right to non-discrimination

### Implementation
- Same as GDPR rights above
- No sale of personal information
- Clear privacy policy
- Easy opt-out mechanisms

---

## Compliance Verification

### Regular Audits
- **Internal:** Quarterly security reviews
- **External:** Annual compliance audit
- **Automated:** Daily security scans

### Certifications (Roadmap)
- [ ] SOC 2 Type II
- [ ] ISO 27001
- [ ] GDPR Certification

---

## Privacy Policy

### Location
- Available at: `/privacy-policy`
- Last updated: [Date in app]
- Version controlled

### Updates
- Users notified of changes
- Continued use implies consent
- Material changes require re-consent

---

## Data Processing Agreement (DPA)

### For Enterprise Customers
- Available on request
- Covers all GDPR requirements
- Includes Standard Contractual Clauses
- Regular audits and reporting

### Contact
- Email: privacy@subguard.com
- Response time: Within 5 business days

---

## Privacy Settings Implementation

### User Controls
```typescript
// Edge Function: privacy-settings
{
  "data_processing_consent": boolean,
  "marketing_consent": boolean,
  "analytics_consent": boolean,
  "email_notifications": boolean,
  "data_sharing_consent": boolean
}
```

### Granular Control
- Analytics opt-out
- Marketing opt-out
- Email preferences
- Integration permissions

---

## Security Measures

### Technical Safeguards
- Encryption (AES-256)
- Secure authentication (JWT)
- Regular security patches
- Penetration testing

### Organizational Safeguards
- Security training for team
- Access control policies
- Incident response plan
- Regular security audits

### Physical Safeguards
- Cloud infrastructure security
- Multi-factor authentication
- Secure backup procedures

---

## Reporting & Transparency

### Annual Transparency Report
- Number of data requests
- Breaches (if any)
- Compliance updates
- Privacy improvements

### User Dashboard
- View all data collected
- Download data anytime
- Delete account anytime
- Privacy settings always accessible

---

## Contact Information

### Data Protection Officer (DPO)
- Email: dpo@subguard.com
- Response time: 5 business days

### Privacy Inquiries
- Email: privacy@subguard.com
- Response time: 5 business days

### Data Subject Requests
- Via app: Settings > Privacy > Data Export/Delete
- Via email: privacy@subguard.com
- Response time: 30 days (typically instant via app)

---

## Compliance Checklist

### GDPR
- [x] Legal basis for processing
- [x] User consent management
- [x] Data access (export)
- [x] Data deletion (right to be forgotten)
- [x] Data portability
- [x] Privacy by design
- [x] Data breach protocol
- [x] DPA with processors
- [x] Privacy policy
- [x] Cookie consent

### CCPA
- [x] Privacy policy disclosure
- [x] Do not sell my info (N/A)
- [x] Data deletion rights
- [x] Data access rights
- [x] Non-discrimination policy

### Security
- [x] Encryption at rest
- [x] Encryption in transit
- [x] Access controls (RLS)
- [x] Authentication security
- [x] Regular security audits
- [x] Incident response plan
- [x] Security monitoring

---

## Resources

- **GDPR Text:** https://gdpr.eu
- **CCPA Text:** https://oag.ca.gov/privacy/ccpa
- **Supabase Security:** https://supabase.com/security
- **Data Protection Guide:** https://ico.org.uk/for-organisations/guide-to-data-protection/

---

## Version History

- **v1.0** - Initial compliance framework
- **v1.1** - Added CCPA compliance
- **v1.2** - Enhanced data retention policies
