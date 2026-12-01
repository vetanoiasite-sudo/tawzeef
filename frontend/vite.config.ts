import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    // Temporary: lets the Cloudflare quick-tunnel host through Vite's dev-server Host check
    // so a tester can open the app via the shared tunnel link. Revert once testing is done.
    allowedHosts: ['cultural-twisted-beaver-rack.trycloudflare.com'],
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    // `npm run build` writes straight into the .NET API's wwwroot, so `dotnet run`
    // (after a build) serves the SPA itself — no separate Vite server needed in production.
    // The backend lives in a sibling repo/folder (Tawzeef-Api) since the git split
    // (2026-11-26) — this path reaches across to it, same "one process serves both" setup
    // as before, just git-separated now.
    outDir: path.resolve(import.meta.dirname, '../../Tawzeef-Api/src/Tawzeef.Api/wwwroot'),
    emptyOutDir: true,
  },
})
