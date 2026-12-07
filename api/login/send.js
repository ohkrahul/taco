// POST { email } → emails a 6-digit login code. Limits: one a minute and five an hour per email, twenty an hour per IP.
import crypto from 'node:crypto';
import { ipAddress } from '@vercel/functions';
import { sql, mail, cleanEmail, json, SITE_NAME } from '../../lib/server.js';
import { hashCode } from '../../lib/codes.js';

export async function POST(request) {
  const email = cleanEmail((await request.json().catch(() => ({}))).email);
  if (!email) return json({ error: 'Enter a valid email address.' }, 400);
  const ip = ipAddress(request) || '';

  const [limits] = await sql`
    select count(*) filter (where email = ${email} and created_at > now() - interval '1 minute') as minute,
           count(*) filter (where email = ${email}) as hour,
           count(*) filter (where ip = ${ip}) as ip_hour
    from login_codes where created_at > now() - interval '1 hour'`;
  if (+limits.minute) return json({ error: 'A code was just sent. Wait a minute before asking for another.' }, 429);
  if (+limits.hour >= 5 || +limits.ip_hour >= 20) return json({ error: 'Too many codes asked for. Try again in an hour.' }, 429);

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  const [{ id }] = await sql`insert into login_codes (email, code_hash, ip, expires_at)
    values (${email}, ${hashCode(email, code)}, ${ip}, now() + interval '10 minutes') returning id`;
  try {
    await mail({
      to: email,
      subject: `${code} is your ${SITE_NAME} login code`,
      text: `Your login code for ${SITE_NAME} is ${code}\n\nIt works for 10 minutes. If you didn't ask for it, you can ignore this email.\n\nTSBI`,
      html: codeEmail(code, new URL(request.url).origin),
    });
  } catch {
    await sql`delete from login_codes where id = ${id}`; // don't count a code that never left
    return json({ error: "We couldn't send the email just now. Try again in a minute." }, 502);
  }
  return json({ ok: true });
}

// The code email in the deck's Forest look: the deck's cover up top, the code in a lime-edged box. Tables and inline
// styles because that is all Outlook renders. The art is served from /email/, which the login lock leaves open so
// inboxes can load it.
export const codeEmail = (code, origin) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${code} is your login code</title></head>
<body style="margin:0;padding:0;background:#213D0F">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#213D0F">Your code is ${code}. It works for 10 minutes.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#213D0F" style="background:#213D0F">
<tr><td align="center" style="padding:28px 12px 36px">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#2A4A16" style="width:100%;max-width:600px;background:#2A4A16;border-radius:16px;overflow:hidden;border:1px solid #3B6A26">
    <tr><td><img src="${origin}/email/header.jpg" width="600" alt="TACO Campaign" style="display:block;width:100%;height:auto;border:0"></td></tr>
    <tr><td bgcolor="#C5D58A" style="height:4px;line-height:4px;font-size:0;background:#C5D58A">&nbsp;</td></tr>
    <tr><td align="center" style="padding:36px 28px 8px;font-family:Arial,Helvetica,sans-serif">
      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-weight:bold;font-size:28px;line-height:34px;color:#F4F1EA">Your login code</p>
      <p style="margin:10px 0 24px;font-size:15px;line-height:22px;color:#C9D3B8">for ${SITE_NAME.replace('&', '&amp;')}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
        <td bgcolor="#213D0F" style="padding:18px 22px 18px 36px;background:#213D0F;border:2px solid #C5D58A;border-radius:12px;font-family:Arial,Helvetica,sans-serif;font-weight:bold;font-size:44px;line-height:50px;letter-spacing:14px;color:#FFFFFF">${code}</td>
      </tr></table>
      <p style="margin:24px 0 0;font-size:15px;line-height:22px;color:#F4F1EA">Type it on the login page. It works for 10 minutes.</p>
    </td></tr>
    <tr><td align="center" style="padding:24px 28px 32px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#C9D3B8">
      Didn't ask for this? Ignore it. Nobody gets in without the code.
    </td></tr>
  </table>
  <p style="margin:18px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#8FA07E">Sent by TSBI · the small big idea</p>
</td></tr></table>
</body></html>`;
