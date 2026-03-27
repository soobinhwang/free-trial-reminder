import { defineConfig } from '@apps-in-toss/web-framework/config'

export default defineConfig({
  appName: 'free-trial-reminder',
  brand: {
    displayName: '무료체험 알리미',
    primaryColor: '#3182F6',
    icon: '',
  },
  navigationBar: {
    withBackButton: true,
    withHomeButton: true,
  },
  permissions: [],
  web: {
    host: 'localhost',
    port: 8080,
    commands: {
      dev: 'vite',
      build: 'vite build',
    },
  },
  outdir: 'dist',
})
