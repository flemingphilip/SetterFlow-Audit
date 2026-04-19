# GHL Email Template — Audit Delivery

Paste this into the Action 4 (Send Email) step of your GHL workflow. The subject line, preview text, and body are separate fields in GHL.

---

## Subject line

**Option A (recommended):**
> {{contact.first_name}}, your Revenue Leak Audit is ready

**Option B (curiosity-driven):**
> {{contact.first_name}} — we found the leak

**Option C (direct):**
> Your custom AI audit (inside)

---

## Preview text

> A 2-minute read. Specific to your business. No pitch attached.

---

## Email body (HTML)

Paste this into GHL's email builder as HTML. Uses system-safe fonts only so it renders identically across Gmail, Outlook, Apple Mail, and mobile clients. No custom CSS that email clients will strip.

```html
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F1EA;padding:40px 20px;">
  <tr>
    <td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#F4F1EA;">

        <!-- Label -->
        <tr>
          <td style="padding-bottom:32px;">
            <div style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#C8401A;">
              SetterFlow AI &middot; Audit Complete
            </div>
          </td>
        </tr>

        <!-- Hero -->
        <tr>
          <td style="padding-bottom:24px;">
            <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:36px;line-height:1.1;color:#0A0A0A;letter-spacing:-0.02em;">
              {{contact.first_name}}, your audit is ready.
            </h1>
          </td>
        </tr>

        <!-- Body copy -->
        <tr>
          <td style="padding-bottom:32px;">
            <p style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.5;color:#333;">
              We took what you shared and built a custom Revenue Leak Audit. Inside, you'll see:
            </p>
            <ul style="margin:0;padding-left:20px;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.6;color:#333;">
              <li>Your Leak Profile (which of four patterns your business fits)</li>
              <li>An estimated monthly revenue leak figure</li>
              <li>The three AI installs that would move the needle fastest for you</li>
              <li>A side-by-side of your current operation vs. with AI in place</li>
            </ul>
          </td>
        </tr>

        <!-- CTA Button -->
        <tr>
          <td align="center" style="padding:16px 0 40px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="background:#0A0A0A;border:1px solid #0A0A0A;">
                  <a href="{{contact.audit_report_url}}"
                     target="_blank"
                     style="display:inline-block;padding:18px 36px;font-family:'Courier New',monospace;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#F4F1EA;text-decoration:none;font-weight:500;">
                    Open my audit &rarr;
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Divider -->
        <tr>
          <td style="border-top:1px solid #0A0A0A;padding-top:32px;">
            <p style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.5;color:#666;">
              Reads in about 2 minutes. No call required to see any of it.
            </p>
            <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.5;color:#666;">
              If something in it makes you want to talk, there's a booking link at the bottom. If not, you walk away with a clearer picture of where your revenue is going. Fair deal either way.
            </p>
          </td>
        </tr>

        <!-- Signature -->
        <tr>
          <td style="padding-top:32px;">
            <p style="margin:0 0 4px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#0A0A0A;">
              — Philip
            </p>
            <p style="margin:0;font-family:'Courier New',monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#999;">
              SetterFlow AI &middot; Founder
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding-top:40px;border-top:1px solid #E5E1D8;margin-top:40px;">
            <p style="margin:16px 0 0;font-family:'Courier New',monospace;font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:#999;">
              This audit link expires in 90 days. Save a copy if you want to reference it later.
            </p>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
```

---

## What this email does well (and why it's short)

Short on purpose. Three reasons:

1. **The audit is the value.** The email is a bridge, not a reading experience. Long emails reduce click-through on the main CTA.
2. **Mobile open rates favour quick visual scan.** Most leads open on phone first. One clear button wins.
3. **Inbox algorithms reward engagement.** Short → read → click in 15 seconds = Gmail flags it as non-promotional. Long HTML emails tend to land in Promotions.

Don't add a second CTA. Don't add "and by the way here are our testimonials." The one link they should click is the report link.

---

## Plain-text alternative (fallback)

GHL should have a plain-text fallback field. Use this:

```
{{contact.first_name}}, your audit is ready.

We took what you shared and built a custom Revenue Leak Audit. Inside:

- Your Leak Profile
- An estimated monthly revenue leak figure
- The three AI installs that would move the needle fastest for you
- A side-by-side of your current operation vs. with AI in place

Open it here: {{contact.audit_report_url}}

Reads in about 2 minutes. No call required to see any of it.

— Philip
SetterFlow AI

This audit link expires in 90 days.
```
