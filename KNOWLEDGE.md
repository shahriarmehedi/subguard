# Subguard - Product Knowledge Base

## Product Overview
Subguard is a SaaS web application designed for freelancers and small business owners to automatically track, optimize, and manage software subscriptions. Unlike enterprise spend management platforms or generic personal finance apps, Subguard focuses on simplicity, affordability, and AI-driven insights tailored to non-technical users.

**Goal**: Help users save money, reduce stress, and stay in control of their recurring SaaS costs.

## Business Objectives & Success Criteria

### Business Objectives
- Build a recession-proof SaaS that saves users money and prevents waste
- Capture at least 1,000 paying users within 6 months post-launch
- Achieve $20,000+ MRR in the first year

### Success Metrics
- **Adoption**: 500 beta signups pre-launch, 10% conversion to paid
- **Engagement**: >70% of users check dashboard or receive alerts weekly
- **Retention**: <5% monthly churn
- **Savings Impact**: Average $50+/month saved per user

## Target Users & Personas

### Primary Personas

#### 1. Daniel Ruiz (Freelancer, 34, USA)
- **Wants**: Simplicity and automation
- **Pain points**: Forgotten renewals, free trial traps
- **Needs**: Plug-and-play onboarding, cost-saving alerts, monthly savings reports

#### 2. Aisha Mbaye (Small Business Owner, 41, Kenya)
- **Wants**: Visibility into team subscriptions
- **Pain points**: Duplicate payments, no clarity on who owns which subscription
- **Needs**: Team dashboard, exportable reports, smart duplicate alerts

## Problem Statement
Freelancers and small business owners waste hundreds annually on unused or forgotten subscriptions due to:
- Lack of visibility into recurring charges
- No centralized tool for managing SaaS subscriptions
- Overly complex or expensive alternatives (Rocket Money → personal finance; Cledara/Sastrify/Zylo → enterprise focus)

## Core Product Features

### Phase 1 (MVP – 6 weeks)

#### 1. Automated Subscription Detection
- **Gmail integration**: Parse invoices & renewal emails
- **Stripe integration**: Detect active recurring charges
- **Store subscription data** in Supabase

#### 2. Unified Dashboard
- List view with subscription name, vendor, cost, renewal date
- Filters: cost, renewal date, category
- Export CSV for accounting

#### 3. Renewal Alerts
- Automated email & in-app reminders (via Resend)
- Configurable: 7 days, 24 hours before renewal

#### 4. Trust-First Onboarding
- **Step 1**: Sign up (Google auth)
- **Step 2**: Connect Gmail (optional)
- **Step 3**: See demo dashboard with sample data before financial access

#### 5. AI Insights (OpenAI Integration)
- "You're paying $30 for X; Y offers similar features for $15"
- Monthly "Money Saved" report with AI-suggested optimizations

### Phase 2 (3–6 months)

#### 1. One-Click Cancellation
- Pre-drafted cancellation/negotiation emails
- Direct vendor links for unsubscribing

#### 2. Team Dashboards
- Invite up to 5 users
- Track subscriptions by employee
- Flag duplicates (same tool subscribed by different people)

#### 3. Savings Gamification
- Monthly subscription "health score"
- "You saved $X this quarter compared to last"

#### 4. Tax & Accounting Reports
- Export by business vs. personal category
- Integration with QuickBooks/Xero

#### 5. Affiliate Partnerships
- Offer discounted alternatives through SaaS partnerships
- Generate revenue via affiliate links

## Technical Stack (Lovable.dev)

### Frontend
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: React Query + useState/useContext
- **Routing**: React Router DOM
- **Mobile-first**: Responsive design with Tailwind CSS

### Backend & Database
- **Database**: Supabase (PostgreSQL with real-time capabilities)
- **Authentication**: Supabase Auth with Google OAuth
- **File Storage**: Supabase Storage (if needed)
- **Real-time**: Supabase real-time subscriptions

### Integrations
- **Gmail API**: Subscription detection from emails
- **Stripe API**: Payment tracking and subscriptions
- **Resend**: Email notifications and alerts
- **OpenAI**: AI-driven cost optimization suggestions

### Security & Compliance
- Token best practices with Supabase
- Encryption at rest
- GDPR/CCPA compliance considerations
- Row Level Security (RLS) for data isolation

## Database Schema

### Core Tables

#### `profiles`
```sql
- id: UUID (PK, references auth.users)
- email: TEXT
- full_name: TEXT
- avatar_url: TEXT
- onboarding_completed: BOOLEAN
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

#### `subscriptions`
```sql
- id: UUID (PK)
- user_id: UUID (FK to profiles)
- name: TEXT (e.g., "Figma Pro")
- vendor: TEXT (e.g., "Figma")
- cost: DECIMAL (monthly cost)
- currency: TEXT (default: USD)
- renewal_date: DATE
- category: TEXT (e.g., "Design", "Development")
- status: TEXT (active, cancelled, paused)
- payment_method: TEXT
- description: TEXT
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

## Business Model

### Pricing Strategy
- **Freelancer Plan**: $15/month
  - Up to 50 subscriptions
  - Basic AI insights
  - Email alerts
  - CSV export

- **Team Plan**: $30/month (up to 5 users)
  - Unlimited subscriptions
  - Advanced AI insights
  - Team dashboard
  - Duplicate detection
  - Priority support

- **Free Trial**: 14 days full access

### Revenue Targets
- **Year 1**: 1,000 freelancers + 250 team plans → $22.5k MRR
- **Year 2**: 5,000 users → $75k+ MRR
- **Additional Revenue**: Affiliate deals from SaaS vendors

## Competitive Advantage
- **Freelancer-first**: Not bloated with enterprise features
- **AI-driven**: Smart cost-saving recommendations, not just tracking
- **Affordable**: $15–$30/month vs. $1,000+ for enterprise tools
- **Trust-first design**: Users see value before sharing financial access

## Go-To-Market Strategy

### Pre-launch Validation
- Landing page (waitlist target: 500 signups)
- Beta testing with 50 freelancers/small business owners from Reddit & LinkedIn

### Launch
- Product Hunt, IndieHackers, r/SaaS
- X (build in public updates)

### Growth
- Content marketing: SEO blogs ("How I saved $500/year on SaaS")
- Referral program: 1 free month per referral
- Partnerships with freelancer communities

## Development Roadmap

### Phase 1: MVP Foundation (Weeks 1-6)
- [x] Project setup and design system
- [ ] Authentication system (Google OAuth)
- [ ] Database schema and migrations
- [ ] Trust-first onboarding flow
- [ ] Basic dashboard with demo data
- [ ] Gmail integration for subscription detection
- [ ] Renewal alert system

### Phase 2: Core Features (Weeks 7-12)
- [ ] AI insights integration (OpenAI)
- [ ] Stripe integration for payment tracking
- [ ] Advanced filtering and search
- [ ] CSV export functionality
- [ ] Mobile optimization

### Phase 3: Growth Features (Months 4-6)
- [ ] Team dashboards
- [ ] One-click cancellation workflows
- [ ] Savings gamification
- [ ] Affiliate partnerships
- [ ] Advanced reporting

## Risk Mitigation

### Trust Barrier (Access to Gmail/Stripe)
- **Solution**: Demo dashboard with sample data before permissions
- Show value first, ask for access second

### Integration Complexity
- **Solution**: Start with Gmail-only → Stripe optional
- Gradual integration rollout

### User Churn (Low Stickiness)
- **Solution**: Monthly savings reports + gamified health score
- Regular value demonstration

### Competition (New Lightweight Tools)
- **Solution**: Build strong community & AI differentiation early
- Focus on user experience and cost savings

## Design Guidelines

### UI/UX Principles
- **Mobile-first**: All interfaces must work perfectly on mobile
- **Trust-first**: Show value before asking for permissions
- **Simplicity**: Clean, uncluttered interface
- **Accessibility**: WCAG 2.1 compliance
- **Performance**: Fast loading times, optimized images

### Design System
- **Color Palette**: Indigo/violet primary with zinc neutrals
- **Typography**: Inter font family
- **Components**: shadcn/ui for consistency
- **Responsive**: Tailwind CSS breakpoints
- **Theme**: Light/dark mode support

### User Flow Principles
1. **Show, don't tell**: Demonstrate value with demo data
2. **Progressive disclosure**: Reveal features as needed
3. **Quick wins**: Users should see value in first 30 seconds
4. **Trust building**: Transparent about data usage
5. **Mobile optimization**: Touch-friendly interfaces

---

*This knowledge base will be updated as features are developed and user feedback is incorporated.*