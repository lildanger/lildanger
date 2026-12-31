import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 部署在 Cloudflare Workers 自定义域名根路径 (bro.bajibaji.party)
  base: "/",
  build: {
    // Hero 3D 场景(three + R3F)是懒加载的独立 chunk,体积大但不阻塞首屏,单独把告警线放到 1MB
    chunkSizeWarningLimit: 1000,
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
})
