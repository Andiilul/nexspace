import { defineConfig } from "electron-vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    plugins: [
      react(),
      {
        name: "development-csp",
        apply: "serve",
        transformIndexHtml(html) {
          // React Refresh injects an inline preamble in development only.
          return html.replace(
            "script-src 'self'",
            "script-src 'self' 'unsafe-inline'",
          );
        },
      },
    ],
  },
});
