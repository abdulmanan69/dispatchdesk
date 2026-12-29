import { prisma } from '../db.js';
import { config } from '../config.js';
import { sha256 } from '../lib/crypto.js';
import { getSetting } from '../lib/settings.js';
import { sendSystemMail } from './email/system.js';
import { platformEmail } from './email/platformTemplate.js';
import { partnerLink, REF_DAYS } from './partners.js';

/**
 * Partner documents. An admin keeps agreement templates (PartnerTemplate) with fields like {{partner_name}}. A
 * document (PartnerDocument) is a template filled in for one partner; its text is fixed when it is sent. The partner
 * reads it on /app/partner and signs by typing their name. Signing stores the name, the account, the time, the
 * address and browser it came from and a hash of the text. A signed document is never edited; a waiting one can be
 * cancelled (void) and sent again.
 */
export const DOC_FIELDS = [
  { key: 'partner_name', label: 'Partner name' },
  { key: 'partner_email', label: 'Partner email' },
  { key: 'partner_link', label: 'Partner link' },
  { key: 'commission_percent', label: 'Commission percent (number)' },
  { key: 'commission_terms', label: 'Commission in words' },
  { key: 'trial_terms', label: 'Trial for referred accounts, in words' },
  { key: 'link_days', label: 'Days a click counts' },
  { key: 'company_name', label: 'Your product name (Admin settings)' },
  { key: 'date', label: 'Date the document is sent' },
];

/** A starting text for a new template. The admin edits it: it is not legal advice and names no law or country. */
export const STARTER_TEMPLATE = {
  name: 'Partner agreement',
  body: `Partner agreement

Date: {{date}}

This agreement is between {{company_name}} ("we") and {{partner_name}} ("the partner", {{partner_email}}).

1. The partner link
We give the partner this link: {{partner_link}}
A person who opens the link and creates a {{company_name}} account in the same browser within {{link_days}} days is credited to the partner. The first partner link a person opens keeps the credit.

2. Offer for referred accounts
{{trial_terms}}

3. Commission
The partner earns {{commission_terms}}. Commission counts only on payments we have received. A refunded or reversed payment earns no commission.

4. Payouts
We send the commission that is owed to the partner and record each payment on the partner page, where the partner can see what was earned, what was paid and what is still owed.

5. How the partner promotes
The partner describes {{company_name}} truthfully, sends no spam, and does not claim to speak for {{company_name}}.

6. Ending
Either side can end this agreement at any time by writing to the other. We can turn the link off. Commission already earned on payments received before the end stays owed to the partner.

7. Signature
By typing their name and choosing Sign, the partner agrees to this document and accepts that the typed name is their signature.`,
};

const monthsText = (n) => (n ? `for the first ${n} month${n === 1 ? '' : 's'} from each referred account's first payment` : 'for as long as the referred account pays');

/** The values of every {{field}} for one partner. */
export async function docValues(partner, now = new Date()) {
  const account = partner.userId ? await prisma.user.findUnique({ where: { id: partner.userId }, select: { email: true } }) : null;
  return {
    partner_name: partner.name,
    partner_email: account?.email || partner.contactEmail || '',
    partner_link: partnerLink(partner.code),
    commission_percent: String(partner.commissionPercent),
    commission_terms: `${partner.commissionPercent}% of what the accounts credited to the partner pay, ${monthsText(partner.commissionMonths)}`,
    trial_terms: partner.trialDays ? `An account that signs up through the link gets a ${partner.trialDays}-day free trial.` : 'An account that signs up through the link gets the normal free trial.',
    link_days: String(REF_DAYS),
    company_name: (await getSetting('app.name')) || 'DispatchDesk',
    date: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
  };
}

/** Replace {{field}} with its value. An unknown field stays as written, so a typing mistake is seen, not hidden. */
export const fillText = (text, values) => String(text || '').replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, k) => (k in values ? values[k] : m));

export async function fillTemplate(template, partner, now = new Date()) {
  const values = await docValues(partner, now);
  return { title: fillText(template.name, values).slice(0, 160), body: fillText(template.body, values) };
}

export const docHash = (d) => sha256(`${d.title}\n${d.body}`);

/** What the partner may see of a document. */
export const docForPartner = (d, withBody = false) => ({
  id: d.id, title: d.title, status: d.status, sentAt: d.createdAt, signedAt: d.signedAt, signerName: d.signerName,
  ...(withBody ? { body: d.body, bodyHash: d.bodyHash } : {}),
});

/** Everything, for the admin: the text and the record of the signature. */
export const docForAdmin = (d) => ({
  ...docForPartner(d, true), templateId: d.templateId, voidedAt: d.voidedAt, signerEmail: d.signerEmail, signerIp: d.signerIp, signerAgent: d.signerAgent,
  intact: d.status === 'signed' ? docHash(d) === d.bodyHash : null,
});

/** Where the partner's documents stand: 'signed' | 'waiting' | null (none sent). Cancelled ones do not count. */
export function agreementState(docs) {
  const live = docs.filter((d) => d.status !== 'void');
  if (live.some((d) => d.status === 'sent')) return 'waiting';
  return live.length ? 'signed' : null;
}

/** Tell the partner a document waits for a signature. { sent, to, error? }; never throws. */
export async function notifyDocument(partner, doc) {
  try {
    const account = partner.userId ? await prisma.user.findUnique({ where: { id: partner.userId }, select: { email: true } }) : null;
    const to = account?.email || partner.contactEmail;
    if (!to) return { sent: false, to: null, error: 'The partner has no email address' };
    const appName = (await getSetting('app.name')) || 'DispatchDesk';
    const mail = await sendSystemMail({
      to, category: 'notice', subject: `${appName}: a document is waiting for your signature`,
      ...platformEmail({
        appName,
        preheader: `"${doc.title}" is ready to read and sign.`,
        heading: 'A document is waiting for your signature',
        paragraphs: [`Hello ${partner.name},`, `"${doc.title}" is ready on your partner page. Read it and sign it there by typing your name.`],
        button: { label: 'Open the partner page', url: `${config.appUrl}/app/partner` },
        after: account ? [] : ['Sign up or sign in with this email address and confirm it. The partner page then opens for your account.'],
        footer: `You get this email because ${appName} added you as a partner.`,
      }),
    });
    return { sent: !!mail.sent, to, error: mail.sent ? undefined : mail.error || mail.reason };
  } catch (e) { return { sent: false, to: null, error: e.message }; }
}

/** Send one document to a partner. Returns { doc, mail }. */
export async function sendDocument(partner, { title, body, templateId = null, createdById = null }) {
  const doc = await prisma.partnerDocument.create({ data: { partnerId: partner.id, templateId, title, body, createdById } });
  return { doc, mail: await notifyDocument(partner, doc) };
}
