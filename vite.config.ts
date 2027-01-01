import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' 保证 GitHub Pages 子路径 /retrofuture/ 与 file:// 直开都可用
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { outDir: 'dist', assetsDir: 'assets', chunkSizeWarningLimit: 900 }
});
