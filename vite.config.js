import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // NEXT_PUBLIC_* comes from the Vercel ↔ Supabase integration (public URL + anon key only).
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
});
