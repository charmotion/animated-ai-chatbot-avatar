import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base matches the GitHub Pages path; use "/" if you host it at a domain root.
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES ? "/animated-ai-chatbot-avatar/" : "/",
});
