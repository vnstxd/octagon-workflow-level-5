export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
  routeRules: {
    '/dashboard': { headers: { 'cache-control': 'private, no-store' } },
    '/profile': { headers: { 'cache-control': 'private, no-store' } },
    '/requests': { headers: { 'cache-control': 'private, no-store' } },
    '/requests/**': { headers: { 'cache-control': 'private, no-store' } },
    '/api/**': { headers: { 'cache-control': 'private, no-store' } },
  },
  css: ['~/assets/main.css'],
  typescript: { strict: true },
  app: { head: { htmlAttrs: { lang: 'ru' }, titleTemplate: '%s · WorkFlow' } },
})


