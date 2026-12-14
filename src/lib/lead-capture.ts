import { createServerFn } from "@tanstack/react-start";
import { AckThrottle, ackEmail, replyByDate, routeTag, wantsAck, type LeadKind } from "./lead-inbound";
import { trackLead } from "./analytics";
import { leadSourceFromWindow } from "./lead-source";

/**
 * Lead capture for /request-demo, /audit-scan, /company/contact and the resource signup.
 *
 * Both forms previously validated input, showed a success message, and threw
 * the submission away — no fetch, no backend. Every lead since launch was lost.
 *
 * Design, in priority order:
 *
 *  1. **S3 is the source of truth.** Each lead is written to
 *     s3://onam-platform-588989875114/leads/<form>/<date>/<id>.json before any
 *     email is attempted. If SES is misconfigured, unverified, throttled or
 *     down, the lead still exists.
 *  2. **Email is a best-effort notification.** A failure is logged and
 *     swallowed — it must never turn a captured lead into an error for the
 *     visitor.
 *  3. **The visitor only sees success if the lead was actually persisted.**
 *     Silent data loss is what we are fixing; we do not reintroduce it.
 *
 * Credentials come from IRSA (service account `cspm-docs-website-sa` →
 * role `onam-website-lead-capture`), which grants exactly ses:SendEmail on the
 * onamsecurity.com identity and s3:PutObject under leads/ — nothing else.
 * No keys are stored anywhere.
 */

const REGION = "ap-south-1";
const BUCKET = "onam-platform-588989875114";

/**
 * Both must be SES-verified identities, and while the account is in the SES
 * sandbox the RECIPIENT must be verified too — not just the sender.
 *
 * Defaults target onamsecurity.com, which is the intended long-term address.
 * Until its DKIM records finish verifying, the deployment overrides these with
 * LEAD_FROM / LEAD_TO pointing at an already-verified identity so notifications
 * work now. Once `aws sesv2 get-email-identity --email-identity
 * onamsecurity.com` reports SUCCESS, drop the env vars and the defaults apply.
 */
const FROM = process.env.LEAD_FROM || "sales@onamsecurity.com";
const TO = process.env.LEAD_TO || "sales@onamsecurity.com";
/** Every lead is also copied to the founder (owner request, 13 Nov 2026), so none waits in a shared inbox. */
const CC = (process.env.LEAD_CC || "anup.yadav@onamsecurity.com")
  .split(",")
  .map((s) => s.trim())
  .filter((s) => s && s !== TO);

/**
 * Visitor acknowledgement (owner, 15 Nov 2026): after a demo, audit or contact
 * lead is stored, the visitor gets one short plain email from FROM. The booking
 * line appears only when LEAD_BOOKING_URL is set on the deployment.
 * LEAD_ACK=off turns the acknowledgement off without a code change.
 */
const BOOKING_URL = process.env.LEAD_BOOKING_URL || "";
const ACK_ON = process.env.LEAD_ACK !== "off";
const ackThrottle = new AckThrottle();

export type { LeadKind };

export type LeadInput = {
  kind: LeadKind;
  email: string;
  name: string;
  company?: string;
  /** Job title, country and cloud estate size — demo form (owner, 14 Nov 2026). */
  title?: string;
  country?: string;
  size?: string;
  /** Audit scan form: Production | Non-production | Mixed | Not sure. */
  environment?: string;
  reason?: string;
  message?: string;
  clouds?: string[];
  /** Products of interest: security | agentic-soc ("aiops", the old key, is accepted and stored as agentic-soc). */
  products?: string[];
  /** The page the visitor came from and any UTM tags, so sales can see which pages produce leads. */
  page?: string;
  utm?: string;
  /** First page of the visit and the external site that sent the visitor (see ./lead-source). */
  landing?: string;
  /** Partner form: the partner company's own site (not the honeypot `website`). */
  companyUrl?: string;
  /** Honeypot — real users never fill this. Bots do. */
  website?: string;
};

const PRODUCT_KEYS = ["security", "agentic-soc"];
/** Old product keys still accepted from forms and links (phase 4, 14 Dec 2026). */
const PRODUCT_ALIASES: Record<string, string> = { aiops: "agentic-soc" };

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const LABEL: Record<LeadKind, string> = {
  demo: "Request a demo",
  audit: "Free audit scan",
  contact: "Contact",
  subscribe: "Resource library signup",
  free: "Free plan sign-up",
  partner: "Partner request",
};
const SUBJECT: Record<LeadKind, string> = {
  demo: "Demo",
  audit: "Audit scan",
  contact: "Contact",
  subscribe: "Subscribe",
  free: "Free plan",
  partner: "Partner",
};

/** Trim, cap length, and strip control characters before anything is stored. */
function clean(v: unknown, max = 2000): string {
  if (typeof v !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max);
}

function validate(raw: unknown): LeadInput {
  const d = (raw ?? {}) as Record<string, unknown>;
  const kind: LeadKind =
    d.kind === "contact" || d.kind === "subscribe" || d.kind === "audit" || d.kind === "free" || d.kind === "partner"
      ? d.kind
      : "demo";
  const email = clean(d.email, 254);
  const name = clean(d.name, 200);

  if (!EMAIL_RE.test(email)) throw new Error("A valid email address is required.");
  if (kind !== "subscribe" && !name) throw new Error("Name is required.");

  return {
    kind,
    email,
    name,
    company: clean(d.company, 200),
    title: clean(d.title, 200),
    country: clean(d.country, 80),
    size: clean(d.size, 80),
    environment: clean(d.environment, 40),
    reason: clean(d.reason, 200),
    message: clean(d.message, 5000),
    clouds: Array.isArray(d.clouds) ? d.clouds.slice(0, 20).map((c) => clean(c, 40)) : [],
    products: Array.isArray(d.products)
      ? d.products
          .map((x) => clean(x, 20))
          .map((x) => PRODUCT_ALIASES[x] ?? x)
          .filter((x, i, all) => PRODUCT_KEYS.includes(x) && all.indexOf(x) === i)
          .slice(0, 5)
      : [],
    page: clean(d.page, 500),
    utm: clean(d.utm, 300),
    landing: clean(d.landing, 500),
    companyUrl: clean(d.companyUrl, 300),
    website: clean(d.website, 200),
  };
}

/** Deterministic-ish id without pulling in a uuid dependency. */
function leadId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const submitLeadFn = createServerFn({ method: "POST" })
  .validator(validate)
  .handler(async ({ data }) => {
    // Honeypot: accept and discard so the bot sees success and does not retry.
    if (data.website) return { ok: true as const };

    const now = new Date();
    const id = leadId();
    const key = `leads/${data.kind}/${now.toISOString().slice(0, 10)}/${id}.json`;

    const record = {
      id,
      receivedAt: now.toISOString(),
      form: data.kind,
      name: data.name,
      email: data.email,
      company: data.company || null,
      companyUrl: data.companyUrl || null,
      title: data.title || null,
      country: data.country || null,
      size: data.size || null,
      environment: data.environment || null,
      reason: data.reason || null,
      message: data.message || null,
      clouds: data.clouds?.length ? data.clouds : null,
      products: data.products?.length ? data.products : null,
      route: routeTag(data),
      page: data.page || null,
      utm: data.utm || null,
      landing: data.landing || null,
      source: "www.onamsecurity.com",
    };

    // ---- 1. Persist. This is the step that must succeed. -------------------
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const s3 = new S3Client({ region: REGION });
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: JSON.stringify(record, null, 2),
        ContentType: "application/json",
      }),
    );

    // ---- 2. Notify. Best effort — never fails the request. -----------------
    try {
      const { SESv2Client, SendEmailCommand } = await import("@aws-sdk/client-sesv2");
      const ses = new SESv2Client({ region: REGION });

      const lines = [
        `Reply by: ${replyByDate(now).label}`,
        `Route:    ${record.route}`,
        ``,
        `Form:     ${LABEL[data.kind]}`,
        `Name:     ${data.name}`,
        `Email:    ${data.email}`,
        data.company ? `Company:  ${data.company}` : null,
        data.companyUrl ? `Site:     ${data.companyUrl}` : null,
        data.title ? `Title:    ${data.title}` : null,
        data.country ? `Country:  ${data.country}` : null,
        data.size ? `${data.kind === "partner" ? "Clients: " : "Estate:  "} ${data.size}` : null,
        data.environment ? `Env:      ${data.environment}` : null,
        data.reason ? `${data.kind === "partner" ? "Type:    " : "Reason:  "} ${data.reason}` : null,
        data.products?.length ? `Products: ${data.products.join(", ")}` : null,
        data.clouds?.length ? `Clouds:   ${data.clouds.join(", ")}` : null,
        data.page ? `From:     ${data.page}` : null,
        data.utm ? `UTM:      ${data.utm}` : null,
        data.landing ? `Landing:  ${data.landing}` : null,
        data.message ? `\nMessage:\n${data.message}` : null,
        ``,
        `Received: ${now.toISOString()}`,
        `Record:   s3://${BUCKET}/${key}`,
      ].filter(Boolean);

      await ses.send(
        new SendEmailCommand({
          FromEmailAddress: FROM,
          Destination: { ToAddresses: [TO], CcAddresses: CC },
          ReplyToAddresses: [data.email],
          Content: {
            Simple: {
              Subject: {
                Data: `[${SUBJECT[data.kind]}] ${data.name || data.email}${
                  data.company ? ` — ${data.company}` : ""
                }`,
              },
              Body: { Text: { Data: lines.join("\n") } },
            },
          },
        }),
      );
    } catch (err) {
      // The lead is already safe in S3. Log loudly so the gap is visible in
      // pod logs, but return success — the visitor did nothing wrong.
      console.error("[lead-capture] SES notification failed (lead IS stored):", err);
    }

    // ---- 3. Acknowledge the visitor. Best effort, at most once per address a day.
    // Never reached for the honeypot (returned above) or an invalid submission
    // (the validator threw before the handler ran).
    if (ACK_ON && wantsAck(data.kind) && ackThrottle.allow(data.email)) {
      try {
        const { SESv2Client, SendEmailCommand } = await import("@aws-sdk/client-sesv2");
        const ses = new SESv2Client({ region: REGION });
        const ack = ackEmail(data, BOOKING_URL);
        await ses.send(
          new SendEmailCommand({
            FromEmailAddress: FROM,
            Destination: { ToAddresses: [data.email] },
            ReplyToAddresses: [TO],
            Content: {
              Simple: {
                Subject: { Data: ack.subject },
                Body: { Text: { Data: ack.body } },
              },
            },
          }),
        );
      } catch (err) {
        console.error("[lead-capture] visitor acknowledgement failed (lead IS stored):", err);
      }
    }

    return { ok: true as const };
  });

/**
 * What every form calls. In the browser it fills in the lead source (`page`, `utm`,
 * `landing`) where the form did not set it, sends the lead, and only after the server
 * has stored it counts a `generate_lead` analytics event, which itself checks consent.
 * `form` names the form in that event when the kind alone is not enough (for example
 * "talk-to-us", which is a contact lead).
 */
export async function submitLead(opts: { data: LeadInput; form?: string }) {
  const src = leadSourceFromWindow();
  const data: LeadInput = {
    ...opts.data,
    page: opts.data.page || src.page,
    utm: opts.data.utm || src.utm,
    landing: opts.data.landing || src.landing,
  };
  const result = await submitLeadFn({ data });
  // A filled honeypot is a bot; it gets "success" but is not counted.
  if (!data.website) trackLead(opts.form || data.kind, data.page || "");
  return result;
}
