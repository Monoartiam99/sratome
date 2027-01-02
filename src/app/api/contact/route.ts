import crypto from 'node:crypto';
import {NextResponse} from 'next/server';
import {z} from 'zod';
import {createInquiry} from '../../../db/queries.ts';

export const runtime = 'nodejs';

const contactPayloadSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  businessName: z.string().trim().min(1, 'Please enter your business name.').max(140),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  country: z.string().trim().min(2, 'Please enter your country.').max(100),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default('')
    .refine(
      (val) => val === '' || /^[+\d\s\-()]{6,40}$/.test(val),
      'Please enter a valid phone number.',
    ),
  service: z.string().trim().min(1, 'Please select at least one service.').max(400),
  budget: z.string().trim().min(1, 'Please select an estimated budget.').max(100),
  description: z
    .string()
    .trim()
    .min(20, 'Please share at least 20 characters about your project.')
    .max(3000),
  companyWebsite: z.string().max(200).optional().default(''),
});

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  if (rateBuckets.size > 5000) {
    const oldestKey = rateBuckets.keys().next().value;
    if (oldestKey) rateBuckets.delete(oldestKey);
  }
  return false;
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(req: Request) {
  const forwardedFor = req.headers.get('x-forwarded-for');
  const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : 'unknown';

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Too many submissions from this connection. Please wait a few minutes and try again.',
      },
      {status: 429},
    );
  }

  let body: unknown;
  try {
    const rawText = await req.text();
    if (rawText.length > 32768) {
      return NextResponse.json(
        {ok: false, message: 'Submission payload is too large.'},
        {status: 413},
      );
    }
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      {ok: false, message: 'Invalid JSON request body.'},
      {status: 400},
    );
  }

  const parsed = contactPayloadSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || '');
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        ok: false,
        errors: fieldErrors,
        message: 'Please review the highlighted fields before submitting.',
      },
      {status: 400},
    );
  }

  const data = parsed.data;

  if (data.companyWebsite && data.companyWebsite.trim().length > 0) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Submission could not be accepted. Please try again without autofilling hidden fields.',
      },
      {status: 400},
    );
  }

  const referenceId = `SRT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  try {
    await createInquiry({
      referenceId,
      fullName: data.fullName,
      businessName: data.businessName,
      email: data.email,
      country: data.country,
      phone: data.phone,
      service: data.service,
      budget: data.budget,
      description: data.description,
    });
  } catch (error) {
    console.error('Failed to store contact inquiry:', error);
    return NextResponse.json(
      {
        ok: false,
        saved: false,
        message: 'Could not save your inquiry right now. Please try again shortly.',
      },
      {status: 500},
    );
  }

  const resendApiKey = process.env['RESEND_API_KEY']?.trim();
  const contactToEmail = process.env['CONTACT_TO_EMAIL']?.trim();
  const contactFromEmail =
    process.env['CONTACT_FROM_EMAIL']?.trim() || 'Sratome <onboarding@resend.dev>';
  const webhookUrl = process.env['CONTACT_WEBHOOK_URL']?.trim();

  let emailDelivered = false;

  if (resendApiKey && contactToEmail) {
    try {
      const emailHtml = `
        <h2>New Project Inquiry (${escapeHtml(referenceId)})</h2>
        <p><strong>Name:</strong> ${escapeHtml(data.fullName)}</p>
        <p><strong>Business:</strong> ${escapeHtml(data.businessName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
        <p><strong>Country:</strong> ${escapeHtml(data.country)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(data.phone || 'Not provided')}</p>
        <p><strong>Service:</strong> ${escapeHtml(data.service)}</p>
        <p><strong>Estimated Budget:</strong> ${escapeHtml(data.budget)}</p>
        <hr />
        <p>${escapeHtml(data.description).replace(/\n/g, '<br />')}</p>
      `;

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: contactFromEmail,
          to: [contactToEmail],
          reply_to: data.email,
          subject: `[Sratome Inquiry ${referenceId}] ${data.businessName} — ${data.service}`,
          html: emailHtml,
        }),
      });
      emailDelivered = response.ok;
    } catch {
      emailDelivered = false;
    }
  } else if (webhookUrl && isSafeWebhookUrl(webhookUrl)) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          referenceId,
          receivedAt: new Date().toISOString(),
          fullName: data.fullName,
          businessName: data.businessName,
          email: data.email,
          country: data.country,
          phone: data.phone,
          service: data.service,
          budget: data.budget,
          description: data.description,
        }),
      });
      emailDelivered = response.ok;
    } catch {
      emailDelivered = false;
    }
  }

  return NextResponse.json(
    {
      ok: true,
      saved: true,
      delivered: true,
      emailNotified: emailDelivered,
      referenceId,
      message: emailDelivered
        ? 'Your inquiry has been saved and forwarded to our team. We will respond with next steps shortly.'
        : 'Your inquiry has been saved to our team inbox. We will review your brief and follow up shortly.',
    },
    {status: 201},
  );
}
