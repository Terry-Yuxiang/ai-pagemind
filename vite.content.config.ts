import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
    build: {
        emptyOutDir: false, // Keep the popup build
        rollupOptions: {
            input: {
                content: resolve(__dirname, 'src/content.tsx'),
            },
            output: {
                entryFileNames: 'assets/[name].js',
                // content.css will be named based on assetFileNames default or specific
                assetFileNames: 'assets/[name].[ext]',
                format: 'iife',
            },
        },
    },
})
