# GHL Quiz Spec — The Revenue Leak Audit

Build this survey in GoHighLevel. Each question below shows: the question text, the custom field name (CRITICAL — must match exactly or the webhook breaks), the input type, and the answer options with their stored values.

**Field name rule:** in GHL, every answer must be stored to a custom field with the exact name shown. Go to Settings → Custom Fields → Add field for each. Use "Dropdown" or "Single Options" type for single selects.

**Value rule:** GHL lets you set the "Label" (what users see) separately from the "Value" (what gets stored). Set the values exactly as shown in the right column — the webhook code expects these strings precisely.

---

## Quiz-level settings

- **Quiz name:** Revenue Leak Audit
- **Description (shown at top):** *3 minutes. No call required. Your personalised audit arrives in your inbox.*
- **Submit button:** `Generate my audit →`

---

## Question 1 — Business type

**Question:** What type of business do you run?
**Field name:** `business_type`
**Type:** Single select

| Label shown | Value stored |
|---|---|
| Online business | `online` |
| Brick & mortar / local service | `local` |
| Professional services | `professional` |
| Agency or service business | `agency` |
| Other | `other` |

---

## Question 2 — Business description

**Question:** In under 10 words, what does your business do?
**Field name:** `business_description`
**Type:** Short text
**Required:** Yes
**Placeholder:** `e.g. I coach consultants to scale past $50k/mo`

---

## Question 3 — Monthly revenue

**Question:** What's your current monthly revenue?
**Helper text:** *This stays private — it calibrates the recommendations.*
**Field name:** `monthly_revenue`
**Type:** Single select

| Label | Value |
|---|---|
| Under $10k | `under_10k` |
| $10k – $30k | `10k_30k` |
| $30k – $100k | `30k_100k` |
| $100k – $500k | `100k_500k` |
| $500k+ | `500k_plus` |

---

## Question 4 — Main constraint

**Question:** What's your current main constraint?
**Field name:** `main_constraint`
**Type:** Single select

| Label | Value |
|---|---|
| Not enough new leads coming in | `lead_volume` |
| Plenty of leads but they're not converting | `conversion` |
| Leads converting but I can't handle the volume | `capacity` |
| Revenue is fine but I'm trapped in the business | `time_trap` |
| Something else | `other` |

---

## Question 5 — Lead source

**Question:** How are you mainly getting leads right now?
**Field name:** `lead_source`
**Type:** Single select

| Label | Value |
|---|---|
| Cold outreach | `cold_outreach` |
| Content | `content` |
| Paid ads | `paid_ads` |
| Referrals | `referrals` |

---

## Question 6 — Manual work

**Question:** What repetitive work is your team (or you) still doing manually that AI should be handling?
**Helper text:** *Be specific — this shapes the exact installs we recommend.*
**Field name:** `manual_work`
**Type:** Long text / textarea
**Required:** Yes

---

## Question 7 — AI priorities

**Question:** Where do you most want AI to take work off your plate?
**Helper text:** *Select up to 3.*
**Field name:** `ai_priorities`
**Type:** Multi-select (max 3)

| Label | Value |
|---|---|
| Marketing & content | `marketing` |
| Sales conversations | `sales` |
| Lead follow-up | `follow_up` |
| Customer support | `support` |
| Client onboarding | `onboarding` |
| Admin & operations | `admin` |

⚠️ GHL stores multi-select as a comma-separated string by default (e.g. `marketing,sales,follow_up`). The webhook code parses this correctly.

---

## Question 8 — Contact details

Two standard GHL contact fields — should already exist in your CRM:

- `first_name` (short text, required)
- `email` (email, required)

---

## Optional bonus field — real reason

If you want to add a final optional "why did you take this audit" question (recommended — it produces richer reports):

**Question:** What's the real reason you're taking this audit today?
**Helper text:** *One honest sentence. Optional.*
**Field name:** `real_reason`
**Type:** Long text
**Required:** No

The webhook already handles this field — if you add it, reports get noticeably more personalised. If you skip it, reports still work fine.

---

## Testing the values

After building the quiz, run a test submission. Then in GHL, view that contact and verify:

- Each custom field has the stored value (e.g. `under_10k`), not the label (e.g. `Under $10k`)
- If you see labels being stored instead of values, you've configured GHL to store the display text. Change each field to store the "Value" not the "Label".

This matters because the webhook expects the short values to look up readable labels.
