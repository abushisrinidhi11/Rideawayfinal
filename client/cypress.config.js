import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    allowCypressEnv: false,
    supportFile: 'cypress/support/e2e.js',
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
    video: true,
    viewportWidth: 1280,
    viewportHeight: 720,

    env: {
      renterEmail: 'jayanth12@gmail.com',
      renterPassword: 'Jayanth@1234',
      // owner credentials can be added later
    },
  },
});
