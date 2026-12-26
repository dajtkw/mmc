import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Chỉ gắn lúc build: dev server của Vite cần script inline và websocket.
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    injectTo: 'head-prepend',
    attrs: {
      'http-equiv': 'Content-Security-Policy',
      content: "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'",
    },
  }],
};

export default defineConfig({ base: './', plugins: [react(), csp] });
