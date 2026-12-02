
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Configures the Vite development server and forwards
 * API requests to the Spring Boot backend.
 */
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            '/api': {
                target: 'http://localhost:8080',
                changeOrigin: true
            }
        }
    }
});
