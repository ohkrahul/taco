// What the api/ functions share: the database, the mail transport, the site's name and a user-agent reader.
import { neon } from '@neondatabase/serverless';
import nodemailer from 'nodemailer';

export const SITE = 'taco'; // the Thums Up sites write 'main' and 'mural', TSBI 'tsbi', to the same database; /admin there shows them all
export const SITE_NAME = 'TACO Campaign';

export const sql = neon(process.env.DATABASE_URL);

const port = +process.env.SMTP_PORT || 587;
const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port,
  secure: port === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});
export const mail = (msg) => transport.sendMail({ from: `"TSBI" <${process.env.MAIL_FROM}>`, ...msg });

export const cleanEmail = (raw) => {
  const email = String(raw || '').trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
};

/** Phone / tablet / desktop, OS and browser from the user-agent header: enough for the dashboard, no library. */
export function device(ua = '') {
  const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS'
    : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const type = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /Mobi|iPhone/.test(ua) ? 'phone' : 'desktop';
  return { device: type, os, browser };
}

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
