import {defineConfig} from 'vite';import react from '@vitejs/plugin-react'
// The deploy workflow sets VITE_BASE=/<repo-name>/ automatically. Locally (and as a fallback) assets use relative paths.
export default defineConfig({plugins:[react()],base:process.env.VITE_BASE||'./',build:{chunkSizeWarningLimit:1500}})
