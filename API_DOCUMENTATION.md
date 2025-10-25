# API Documentation

## Overview

SubGuard API is built on Supabase Edge Functions, providing serverless backend functionality for subscription management, AI insights, and integrations.

---

## Authentication

All authenticated endpoints require a valid Supabase JWT token passed in the `Authorization` header:

```
Authorization: Bearer <JWT_TOKEN>
```

The token is automatically managed by the Supabase client when users are logged in.

---

## Edge Functions

### Subscriptions Management

#### `POST /functions/v1/subscriptions`
Create, update, or retrieve subscriptions.

**Authentication:** Required

**Request Body:**
```json
{
  "action": "create" | "update" | "list" | "delete",
  "data": {
    "name": "string",
    "cost": "number",
    "billing_cycle": "monthly" | "yearly",
    "renewal_date": "ISO 8601 date",
    "category": "string",
    "status": "active" | "cancelled"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {...}
}
```

---

### AI Insights

#### `POST /functions/v1/ai-insights`
Generate AI-powered insights and recommendations.

**Authentication:** Required

**Request Body:**
```json
{
  "type": "spending_analysis" | "optimization" | "forecast",
  "timeframe": "monthly" | "yearly"
}
```

**Response:**
```json
{
  "insights": [
    {
      "type": "string",
      "message": "string",
      "priority": "high" | "medium" | "low",
      "action": "string"
    }
  ],
  "summary": {
    "total_savings_potential": "number",
    "unused_subscriptions": "number"
  }
}
```

---

### Renewal Management

#### `POST /functions/v1/check-renewals`
Check for upcoming subscription renewals.

**Authentication:** Not required (runs as cron job)

**Triggered:** Daily at 9:00 AM UTC

**Functionality:**
- Checks subscriptions renewing in next 7 days
- Sends email notifications via Resend
- Creates in-app notifications

---

#### `POST /functions/v1/send-renewal-email`
Send renewal notification email.

**Authentication:** Required

**Request Body:**
```json
{
  "subscription_id": "uuid",
  "user_email": "string",
  "renewal_date": "ISO 8601 date"
}
```

---

### Usage Analytics

#### `POST /functions/v1/get-usage-analytics`
Retrieve usage analytics and metrics.

**Authentication:** Required

**Query Parameters:**
- `start_date`: ISO 8601 date
- `end_date`: ISO 8601 date
- `granularity`: "daily" | "weekly" | "monthly"

**Response:**
```json
{
  "total_spent": "number",
  "active_subscriptions": "number",
  "usage_by_category": {
    "category_name": "number"
  },
  "trends": [...]
}
```

---

### Gmail Integration

#### `GET /functions/v1/gmail-auth`
Initiate Gmail OAuth flow.

**Authentication:** Required

**Response:**
Redirects to Google OAuth consent screen.

---

#### `GET /functions/v1/gmail-callback`
Handle Gmail OAuth callback.

**Authentication:** Not required (OAuth callback)

**Query Parameters:**
- `code`: OAuth authorization code
- `state`: User ID for security

---

#### `POST /functions/v1/gmail-scan`
Scan Gmail inbox for subscription emails.

**Authentication:** Required

**Response:**
```json
{
  "found_subscriptions": [
    {
      "name": "string",
      "cost": "number",
      "detected_from": "string"
    }
  ],
  "scan_date": "ISO 8601 date"
}
```

---

### Stripe Integration

#### `POST /functions/v1/stripe-detect`
Detect subscriptions from Stripe.

**Authentication:** Required

**Request Body:**
```json
{
  "stripe_customer_id": "string"
}
```

---

#### `POST /functions/v1/create-checkout`
Create Stripe checkout session for premium features.

**Authentication:** Required

**Request Body:**
```json
{
  "price_id": "string",
  "success_url": "string",
  "cancel_url": "string"
}
```

---

#### `POST /functions/v1/customer-portal`
Create Stripe customer portal session.

**Authentication:** Required

**Response:**
```json
{
  "url": "string"
}
```

---

### Support System

#### `POST /functions/v1/support-tickets`
Create or manage support tickets.

**Authentication:** Required

**Request Body:**
```json
{
  "action": "create" | "list" | "update",
  "data": {
    "subject": "string",
    "description": "string",
    "priority": "low" | "medium" | "high"
  }
}
```

---

#### `POST /functions/v1/send-contact-email`
Send contact form email.

**Authentication:** Required

**Request Body:**
```json
{
  "subject": "string",
  "message": "string",
  "user_email": "string"
}
```

---

### Privacy & Data Management

#### `POST /functions/v1/export-user-data`
Export all user data (GDPR compliance).

**Authentication:** Required

**Response:**
Returns ZIP file with all user data in JSON format.

---

#### `POST /functions/v1/privacy-settings`
Update user privacy settings.

**Authentication:** Required

**Request Body:**
```json
{
  "data_processing_consent": "boolean",
  "marketing_consent": "boolean",
  "analytics_consent": "boolean"
}
```

---

#### `POST /functions/v1/delete-user-account`
Permanently delete user account and all data.

**Authentication:** Required

**Request Body:**
```json
{
  "confirmation": "DELETE_MY_ACCOUNT"
}
```

**Warning:** This action is irreversible.

---

### Notification Settings

#### `GET /functions/v1/get-notification-settings`
Retrieve user notification preferences.

**Authentication:** Required

---

#### `POST /functions/v1/update-notification-settings`
Update notification preferences.

**Authentication:** Required

**Request Body:**
```json
{
  "email_notifications": "boolean",
  "push_notifications": "boolean",
  "renewal_alerts": "boolean",
  "spending_alerts": "boolean"
}
```

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": {
    "message": "string",
    "code": "string",
    "status": 400 | 401 | 403 | 404 | 500
  }
}
```

### Common Error Codes

- `401` - Unauthorized: Missing or invalid authentication token
- `403` - Forbidden: Insufficient permissions
- `404` - Not Found: Resource doesn't exist
- `422` - Validation Error: Invalid request data
- `429` - Rate Limit Exceeded
- `500` - Internal Server Error

---

## Rate Limiting

### Default Limits
- **Authenticated requests:** 100 requests per minute per user
- **AI Insights:** 10 requests per hour per user
- **Gmail Scan:** 5 requests per hour per user
- **Email sending:** 20 emails per hour per user

### Headers
Rate limit information is returned in response headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1234567890
```

---

## Webhooks

### Stripe Webhooks
Endpoint: `/functions/v1/stripe-webhook`

**Events Handled:**
- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

---

## Database Direct Access

### Using Supabase Client

```typescript
import { supabase } from '@/integrations/supabase/client';

// Query subscriptions
const { data, error } = await supabase
  .from('subscriptions')
  .select('*')
  .eq('user_id', userId);
```

### RLS Policies
All tables use Row Level Security (RLS). Users can only access their own data unless explicitly granted permission.

---

## Testing

### Test Environment
- URL: `https://aqbzfbxzgaeielhmegau.supabase.co`
- Test with Supabase local development:
  ```bash
  supabase start
  supabase functions serve
  ```

### Example API Call
```bash
curl -X POST \
  https://aqbzfbxzgaeielhmegau.supabase.co/functions/v1/subscriptions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action": "list"}'
```

---

## Support

- Technical Documentation: See KNOWLEDGE.md
- Edge Function Logs: https://supabase.com/dashboard/project/aqbzfbxzgaeielhmegau/functions
- Database Issues: Check RLS policies and migrations
- Rate Limiting: Contact support for limit increases

---

## Changelog

### v1.0.0 (Current)
- Initial API release
- Core subscription management
- AI insights integration
- Gmail and Stripe integrations
- GDPR compliance endpoints
