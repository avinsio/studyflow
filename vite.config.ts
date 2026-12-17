import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({plugins:[react(),tailwindcss()], build:{rollupOptions:{output:{manualChunks(id){if(id.includes('/node_modules/')){if(/\/node_modules\/(recharts|d3-|victory-vendor|react-is)/.test(id))return 'charts';if(/\/node_modules\/(katex|rehype|remark|micromark|mdast|hast|unified|vfile|react-markdown)/.test(id))return 'reader';if(id.includes('/@supabase/')||id.includes('/dexie/'))return 'storage';}}}}},server:{host:'127.0.0.1',proxy:{'/api':{target:'http://127.0.0.1:8787',changeOrigin:true}}}})
