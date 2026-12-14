import { defineConfig } from 'cypress';
import { cleanupTestUser, getActivationKey, getResetToken } from './cypress/support/db';

export default defineConfig({
  video: true,
  videoCompression: true,
  userAgent: 'Cypress',

  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    embeddedScreenshots: true,
    inlineAssets: true,
    ignoreVideos: false,
    videoOnFailOnly: true,
    saveAllAttempts: true,
    quiet: false,
    debug: false,
    charts: true
  },

  e2e: {
    baseUrl: 'http://local.ihtsdotools.org:4200',
    viewportWidth: 1366,
    viewportHeight: 960,
    testIsolation: true,
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,

    setupNodeEvents(on, config) {
      require('cypress-mochawesome-reporter/plugin')(on);

      // Register custom Node tasks (e.g., DB activation/reset key lookups)
      on('task', {
        log(message: string) {
          console.log(message);
          return null;
        },
        getActivationKey(email: string) {
          return getActivationKey(config.env, email);
        },
        getResetToken(email: string) {
          return getResetToken(config.env, email);
        },
        cleanupTestUser(email: string) {
          return cleanupTestUser(config.env, email);
        }
      });

      return config;
    }
  }
});

