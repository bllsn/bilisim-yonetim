import fs from 'fs';
import path from 'path';

const distDir = path.resolve(process.cwd(), 'dist');
const publicDir = path.resolve(process.cwd(), 'public');
const distIndexPath = path.join(distDir, 'index.html');
const outputPath = path.join(publicDir, 'github-pages-index.html');

if (!fs.existsSync(distIndexPath)) {
  console.error('dist/index.html bulunamadı. Önce npm run build çalıştırın.');
  process.exit(1);
}

let html = fs.readFileSync(distIndexPath, 'utf8');

html = html.replace(
  /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/gi,
  (match, href) => {
    const cleanHref = href.replace(/^\.\//, '').replace(/^\//, '');
    const filePath = path.join(distDir, cleanHref);
    if (!fs.existsSync(filePath)) return match;
    const css = fs.readFileSync(filePath, 'utf8').replace(/<\/style>/gi, '<\\/style>');
    return `<style>${css}</style>`;
  }
);

html = html.replace(
  /<script\b[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/gi,
  (match, src) => {
    const cleanSrc = src.replace(/^\.\//, '').replace(/^\//, '');
    const filePath = path.join(distDir, cleanSrc);
    if (!fs.existsSync(filePath)) return match;
    const js = fs.readFileSync(filePath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
    return `<script type="module">${js}</script>`;
  }
);

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(outputPath, html, 'utf8');
console.log(`Tek dosya HTML oluşturuldu: ${outputPath} (${(html.length / 1024).toFixed(1)} KB)`);
