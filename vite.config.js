import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Permite importar con "@/..." en lugar de rutas relativas largas.
      // En ESM no existe __dirname, por eso se usa import.meta.url.
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
