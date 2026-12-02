import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://plausible.io",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

export default defineConfig(({ mode }) => {
  const domain = loadEnv(mode, '.', 'RESTART_TWIN_').RESTART_TWIN_PLAUSIBLE_DOMAIN
  const optedIn = domain && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)
  return {
    base: './',
    envPrefix: [],
    plugins: [
      react(),
      {
        name: 'production-content-security-policy',
        apply: 'build',
        transformIndexHtml: () => [{
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy },
          injectTo: 'head-prepend',
        }, ...(optedIn ? [{ tag: 'meta', attrs: { name: 'restart-analytics-domain', content: domain } }] : [])],
      },
    ],
  }
})
