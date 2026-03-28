import { defineConfig } from '@apps-in-toss/web-framework/config'

export default defineConfig({
  appName: 'trial-reminder',
  brand: {
    displayName: '무료체험 해지 알림',
    primaryColor: '#E55A1C',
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
