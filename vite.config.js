import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  // Relative assets work both on project pages (/repo/) and custom domains.
  base: command === 'build' ? './' : '/',
  plugins: [react()],
}))
