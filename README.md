# SetterFlow AI Audit Service (v2.1 — v4 Design)

AI-generated audit hosting service. GHL sends quiz submissions via webhook, Claude Sonnet 4.5 generates a comprehensive 8-agent audit, Upstash stores it, user receives a hosted report URL via email.

---

## Architecture

```
GHL quiz submission
    ↓ webhook
/api/webhook → generates audit via Claude, stores in Upstash Redis
    ↓ returns reportUrl
GHL saves URL to contact, sends email with button
    ↓ lead clicks
/report/[id] → loads audit from Redis, renders v4 design
```

---

## Deployment steps

### 1. Push to GitHub
```bash
cd ~/Downloads/setterflow-audit
git add -A
git commit -m "v2.1 v4 design ported"
git push
```

### 2. Add Upstash Redis

Vercel project → **Storage** → **Create Database** → **Browse Marketplace** → **Upstash Redis** → Free tier → Connect to project. Env vars auto-populate.

### 3. Environment variables

Vercel → **Settings** → **Environment Variables**:

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | Your key from console.anthropic.com |
| `WEBHOOK_SECRET` | Any random string — reuse in GHL webhook headers |
| `NEXT_PUBLIC_BASE_URL` | Your full URL, e.g. `https://audit.setterflow.ai` (optional) |

Apply to Production, Preview, Development.

### 4. Update Calendly + guarantee before going live

Search `app/report/[id]/report-view.tsx` for these constants and replace:
```ts
const CALENDLY_URL = 'https://calendly.com/YOUR-CALENDLY-LINK';
const GUARANTEE_TEXT = '[Your guarantee line goes here]';
```

### 5. Redeploy

Deployments tab → three-dot → Redeploy.

---

## GHL setup

See `GHL_QUIZ_SPEC.md` for the 8-question survey spec and `GHL_EMAIL_TEMPLATE.md` for the delivery email.

### Workflow structure
1. **Trigger:** Survey Submitted → select your audit survey
2. **Wait:** 2 seconds
3. **Webhook POST** to `https://YOUR-VERCEL-URL.vercel.app/api/webhook`
   - Header: `Content-Type: application/json`
   - Header: `X-Webhook-Secret: YOUR_WEBHOOK_SECRET`
   - Body:
     ```json
     {
       "contact_id": "{{contact.id}}",
       "first_name": "{{contact.first_name}}",
       "email": "{{contact.email}}",
       "business_type": "{{contact.business_type}}",
       "business_description": "{{contact.business_description}}",
       "monthly_revenue": "{{contact.monthly_revenue}}",
       "main_constraint": "{{contact.main_constraint}}",
       "lead_source": "{{contact.lead_source}}",
       "manual_work": "{{contact.manual_work}}",
       "ai_priorities": "{{contact.ai_priorities}}",
       "real_reason": "{{contact.real_reason}}"
     }
     ```
   - Response mapping: `reportUrl` → contact field `audit_report_url`
4. **Wait:** 30 seconds (buffer for audit generation)
5. **Send Email:** use template from `GHL_EMAIL_TEMPLATE.md`, button links to `{{contact.audit_report_url}}`

---

## Testing the webhook locally

```bash
npm install
cp .env.example .env.local
# Add your API keys to .env.local
npm run dev

# In another terminal:
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "email": "test@example.com",
    "business_type": "online",
    "business_description": "Coach consultants scaling past $50k/mo",
    "monthly_revenue": "30k_100k",
    "main_constraint": "conversion",
    "lead_source": "content",
    "manual_work": "Manually following up with old leads, reviewing sales calls, answering the same client questions every week",
    "ai_priorities": "marketing,sales,follow_up",
    "real_reason": "I know there is money hiding in my database but I cannot bring myself to manually work it"
  }'
```

Response returns `{ "ok": true, "id": "abc123", "reportUrl": "..." }`. Open the URL to see the v4-designed audit.

---

## Cost per audit

- Claude Sonnet 4.5: ~$0.04-0.07 per report (larger output schema than v2.0)
- Upstash Redis free tier: covers 250k+ reports/month
- Vercel Hobby: free

~**$0.05 per audit** total.

---

## File structure

```
setterflow-audit/
├── app/
│   ├── api/
│   │   ├── webhook/route.ts      # GHL hits this → returns reportUrl
│   │   └── status/[id]/route.ts  # Poll endpoint for pending reports
│   ├── report/[id]/
│   │   ├── page.tsx               # Server component, loads from Redis
│   │   └── report-view.tsx        # Client component, v4 design
│   ├── globals.css                # v4 design system
│   ├── layout.tsx
│   ├── page.tsx
│   └── not-found.tsx
├── lib/
│   ├── diagnostic.ts              # Tier derivation + leak score
│   ├── generate.ts                # Claude prompt + v4 schema
│   └── storage.ts                 # Upstash Redis
├── GHL_QUIZ_SPEC.md
├── GHL_EMAIL_TEMPLATE.md
└── README.md
```

---

## Tuning the audit content

The prompt lives in `lib/generate.ts` in `buildPrompt()`. If reports read generic, too salesy, or wrong after your first 10 submissions:

- **Too generic?** Add more instructions about voice/style in the "Style notes" section
- **Numbers feel off?** Adjust the "Financial math guidelines" percentages
- **Wrong agents recommended?** Edit the agent list in the prompt
- **Wrong leaks flagged?** The model derives leaks from their inputs; adjust prompt emphasis

Each change pushed to GitHub triggers auto-redeploy.
