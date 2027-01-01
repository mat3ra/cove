import { defineConfig } from "cypress";

export default defineConfig({
    defaultBrowser: "chrome",
    e2e: {
        // The component gallery: `npm run dev:standalone`.
        baseUrl: "http://localhost:5173/cove",
        specPattern: "cypress/e2e/**/*.cy.ts",
        supportFile: false,
        viewportWidth: 1600,
        viewportHeight: 1100,
        // The bar at the top of the gallery would cover what is scrolled to the top.
        scrollBehavior: "nearest",
    },
    retries: { runMode: 1, openMode: 0 },
});
