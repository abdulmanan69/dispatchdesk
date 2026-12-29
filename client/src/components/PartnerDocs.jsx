import { dateTime } from '../lib/format.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The signature line of a document, in words. */
export const signedLine = (d) => `Signed by ${d.signerName} on ${dateTime(d.signedAt)}`;

/** Print a partner document (or save it as a PDF from the print window): the text, then the signature. */
export function printDocument(d) {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.title)}</title><style>
    body{font:12pt/1.55 Georgia,'Times New Roman',serif;color:#111;margin:18mm}
    h1{font-size:16pt;margin:0 0 14pt}
    pre{white-space:pre-wrap;font:inherit;margin:0}
    .sig{margin-top:22pt;padding-top:10pt;border-top:1px solid #999;font-size:10.5pt}
    .sig p{margin:0 0 3pt}
  </style></head><body><h1>${esc(d.title)}</h1><pre>${esc(d.body)}</pre><div class="sig">${d.status === 'signed'
    ? `<p><strong>${esc(signedLine(d))}</strong></p><p>Signed on the web by typing the name above.</p>${d.signerEmail ? `<p>Account: ${esc(d.signerEmail)}</p>` : ''}${d.bodyHash ? `<p>Document fingerprint (SHA-256): ${esc(d.bodyHash)}</p>` : ''}`
    : '<p>Not signed yet.</p>'}</div></body></html>`;
  frame.onload = () => {
    try { frame.contentWindow.focus(); frame.contentWindow.print(); } finally { setTimeout(() => frame.remove(), 60_000); }
  };
  document.body.appendChild(frame);
}

/** The text of a document, as the partner and the admin read it. */
export function DocumentText({ doc, className = '' }) {
  return (
    <div className={`max-h-[52vh] overflow-y-auto rounded-lg border border-line bg-surface-2 p-4 ${className}`} tabIndex={0} role="document" aria-label={doc.title}>
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{doc.body}</p>
    </div>
  );
}
