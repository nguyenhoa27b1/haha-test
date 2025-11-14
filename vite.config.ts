import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Fix: Define `process.env.API_KEY` to make the API key available in client-side code.
  // This is required to use the Gemini API as per the guidelines.
  // The API_KEY should be set in a .env file at the root of the project.
  define: {
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  }
})
