import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { loader, page } from './src/content.js'

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Fill the page title, meta description and loader label in index.html from src/content.js.
const pageMeta = () => ({
  name: 'page-meta',
  transformIndexHtml: (html) =>
    html
      .replace('%PAGE_TITLE%', escapeHtml(page.title))
      .replace('%PAGE_DESCRIPTION%', escapeHtml(page.description))
      .replace('%LOADER_LABEL%', escapeHtml(loader.label)),
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), pageMeta()],
})
