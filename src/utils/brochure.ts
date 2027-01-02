import {SERVICES} from '../data/services';
import {SITE_CONFIG} from '../data/siteConfig';

/**
 * Generates and triggers download of a clean, printable HTML agency overview brochure
 * inspired by modern agency "Download Brochure" CTAs, with our coded SVG logo embedded.
 */
export function downloadAgencyBrochure() {
  const serviceRows = SERVICES.map(
    (s) => `
      <div style="padding:18px 0;border-bottom:1px solid #eadbc3;">
        <div style="font-size:12px;font-weight:700;color:#d9232e;letter-spacing:0.08em;text-transform:uppercase;">${s.number}. ${s.shortTitle}</div>
        <h3 style="margin:6px 0 8px;font-size:20px;color:#0e1324;">${s.title}</h3>
        <p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#555c6e;">${s.summary}</p>
        <p style="margin:0;font-size:13px;color:#0e1324;"><strong>Deliverables:</strong> ${s.deliverables.join(' · ')}</p>
      </div>`,
  ).join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Sratome — Agency Brochure</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background:#fef4e4; color:#0e1324; margin:0; padding:48px 24px; }
    .sheet { max-width:780px; margin:0 auto; background:#ffffff; border:1px solid #eadbc3; padding:48px; }
    @media print { body { background:#fff; padding:0; } .sheet { border:none; padding:24px; } }
  </style>
</head>
<body>
  <div class="sheet">
    <svg viewBox="0 0 382 140" width="260" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom:24px;">
      <g transform="translate(8,2)">
        <path d="M17 94C31 92 43 87 49 80C57 71 54 61 41 55C28 49 20 44 22 36C24 30 33 28 40 26" stroke="#14171F" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="40" y1="28" x2="40" y2="7" stroke="#14171F" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M41.5 8.5C49.5 6 55.5 9.5 62.5 9.8C67 10 71 9 75.5 7.2C72.2 14.2 68.5 18.8 62.2 21.2C55.5 23.6 49.5 22 41.5 20V8.5Z" fill="#C92A22"/>
      </g>
      <path d="M78 52H112C119 52 123 56 123 62.5C123 68 119.5 71.8 114 72.8L127 89H110L98.5 74H91.5V89H78V52ZM91.5 60.5V65.8H106.5C108.6 65.8 109.8 64.7 109.8 63.1C109.8 61.5 108.6 60.5 106.5 60.5H91.5Z" fill="#D9232E"/>
      <path d="M119 89L143.5 52H158.5L183 89H167.2L151 64.5L134.8 89H119Z" fill="#D9232E"/>
      <path d="M180 52H223V62.5H208.5V89H194.5V62.5H180V52Z" fill="#0E1324"/>
      <path fill-rule="evenodd" clip-rule="evenodd" d="M230 52H272V89H230V52ZM243.5 62.2V78.8H258.5V62.2H243.5Z" fill="#0E1324"/>
      <rect x="282" y="34" width="90" height="72" rx="3" fill="#DC303B"/>
      <text x="327" y="80" text-anchor="middle" fill="#FEF4E4" font-family="sans-serif" font-size="40" font-weight="700">me</text>
      <text x="191" y="130" text-anchor="middle" fill="#4F5666" font-family="sans-serif" font-size="13" letter-spacing="3">WEBSITES, APPS, AI AND GROWTH</text>
    </svg>
    <h1 style="margin:0 0 12px;font-size:32px;letter-spacing:-0.02em;">Agency Overview &amp; Capabilities</h1>
    <p style="margin:0 0 28px;font-size:15px;line-height:1.7;color:#555c6e;">${SITE_CONFIG.promise}</p>
    <h2 style="font-size:14px;letter-spacing:0.1em;text-transform:uppercase;color:#0e1324;border-bottom:2px solid #0e1324;padding-bottom:8px;">Core Services</h2>
    ${serviceRows}
    <div style="margin-top:32px;padding:24px;background:#fef4e4;border:1px solid #eadbc3;">
      <p style="margin:0 0 6px;font-size:14px;"><strong>Email:</strong> ${SITE_CONFIG.contact.email}</p>
      <p style="margin:0 0 6px;font-size:14px;"><strong>X / Twitter:</strong> <a href="https://x.com/Sratome" style="color:#0e1324;">@Sratome</a></p>
      <p style="margin:0 0 6px;font-size:14px;"><strong>Phone:</strong> ${SITE_CONFIG.contact.phone}</p>
      <p style="margin:0 0 6px;font-size:14px;"><strong>Location:</strong> ${SITE_CONFIG.contact.location}</p>
      <p style="margin:0;font-size:13px;color:#555c6e;">Reach us directly for websites, apps, AI creative, and growth.</p>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], {type: 'text/html;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Sratome-Agency-Brochure.html';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
