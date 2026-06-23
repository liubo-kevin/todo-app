import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite 构建配置
export default defineConfig({
  plugins: [
    react(),         // React JSX 编译支持
    tailwindcss(),   // Tailwind CSS v4 Vite 插件
  ],
})
