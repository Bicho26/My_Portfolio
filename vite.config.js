import { defineConfig } from 'vite';
import { render } from './src/page.js';

// Writes the content into index.html (Portuguese) and en.html (English).
const pages = {
  name: 'pages',
  transformIndexHtml: {
    order: 'pre',
    handler(html, { path }) {
      if (!html.includes('<!--body-->')) return html;
      const { head, body } = render(path.endsWith('en.html') ? 'en' : 'pt');
      return html.replace('<!--head-->', () => head).replace('<!--body-->', () => body);
    }
  }
};

export default defineConfig({
  base: '/My_Portfolio/',
  plugins: [pages],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700, // Three.js, loaded after the page is readable
    rollupOptions: { input: ['index.html', 'en.html'] }
  }
});
