// The login page: email → 6-digit code by email (api/login/send.js) → code checked (api/login/verify.js), which sets
// the session cookie → back to the page that was asked for.
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import './login.css';
import { pawTrail } from './paw.js';

pawTrail();

const $ = (id) => document.getElementById(id);
const asked = new URLSearchParams(location.search).get('next') || '/';
const next = /^\/(?!\/)/.test(asked) ? asked : '/'; // only a path on this site
let email = '';
let wait = 0;

async function call(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data;
}

function busy(form, on) {
  form.querySelectorAll('button, input').forEach((el) => (el.disabled = on));
  form.classList.toggle('is-busy', on);
}

const say = (text, good = false) => {
  $('message').textContent = text;
  $('message').classList.toggle('is-good', good);
};

let timer = 0;
function resendIn(seconds) {
  clearInterval(timer);
  wait = seconds;
  const b = $('resend');
  const show = () => ((b.disabled = wait > 0), (b.textContent = wait > 0 ? `Send a new code (${wait}s)` : 'Send a new code'));
  show();
  if (wait > 0) timer = setInterval(() => (--wait, show(), wait <= 0 && clearInterval(timer)), 1000);
}

// The code screen opens at once: the email takes seconds to arrive whatever the server does, so nobody waits on
// Outlook here. If the send fails, the error shows on this screen and "Send a new code" is ready again.
async function sendCode() {
  $('sent-to').textContent = email;
  $('email-form').hidden = true;
  $('code-form').hidden = false;
  $('code').value = '';
  $('code').focus();
  resendIn(60);
  say('Sending your code…', true);
  try {
    await call('/api/login/send', { email });
    say('Code sent. It can take a minute to arrive; check spam too.', true);
  } catch (err) {
    say(err.message);
    resendIn(0);
  }
}

$('email-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  email = $('email').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say('Enter a valid email address.');
  sendCode();
});

$('code-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = $('code').value.replace(/\D/g, '');
  if (code.length !== 6) return say('The code has 6 digits.');
  busy(e.target, true);
  say('');
  try {
    await call('/api/login/verify', { email, code });
    say('Welcome. Opening the deck…', true);
    location.replace(next);
  } catch (err) {
    say(err.message);
    busy(e.target, false);
    if (wait > 0) $('resend').disabled = true;
    $('code').select();
  }
});

$('code').addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
  if (e.target.value.length === 6) $('code-form').requestSubmit();
});

$('resend').addEventListener('click', sendCode);

$('change').addEventListener('click', () => {
  $('code-form').hidden = true;
  $('email-form').hidden = false;
  $('email').focus();
  say('');
});

$('email').focus();
