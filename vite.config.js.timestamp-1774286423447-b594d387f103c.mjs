
import { defineConfig } from "file:///C:/Users/bbrak/Desktop/SpaceDebris/space-debris-tracker/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/bbrak/Desktop/SpaceDebris/space-debris-tracker/node_modules/@vitejs/plugin-react/dist/index.js";
import tailwindcss from "file:///C:/Users/bbrak/Desktop/SpaceDebris/space-debris-tracker/node_modules/@tailwindcss/vite/dist/index.mjs";
var vite_config_default = defineConfig({
  server: {
    proxy: {
      "/api/celestrak": {
        target: "https://celestrak.org",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/celestrak/, "")
      }
    }
  },
  plugins: [
    tailwindcss(),
    react()
  ],
  worker: {
    format: "es"
  }
});
export {
  vite_config_default as default
};

