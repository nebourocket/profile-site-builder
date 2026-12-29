import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 相対パスにしておくと、サブディレクトリに置いても動く
export default defineConfig({ base: './', plugins: [react()] })
