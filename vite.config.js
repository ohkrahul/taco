import { defineConfig } from 'vite';

// Two pages: the deck and the login page (vercel.json maps /login to it). Viewers show on the Thums Up site's /admin.
const page = (name) => new URL(name, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
export default defineConfig({
  build: { rollupOptions: { input: { main: page('index.html'), login: page('login.html') } } },
});
