const fs = require('node:fs');
const path = require('node:path');

const rootDir = process.cwd();
const srcPublicDir = path.join(rootDir, 'src', 'public');
const distPublicDir = path.join(rootDir, 'dist', 'public');

const requiredFiles = ['index.html', 'styles.css', 'app.js'];

for (const file of requiredFiles) {
  const fullPath = path.join(srcPublicDir, file);
  if (!fs.existsSync(fullPath)) {
    console.error(`Build failed: missing required asset ${fullPath}`);
    process.exit(1);
  }
}

fs.rmSync(distPublicDir, { recursive: true, force: true });
fs.mkdirSync(distPublicDir, { recursive: true });
fs.cpSync(srcPublicDir, distPublicDir, { recursive: true });

console.log(`Build succeeded: copied ${requiredFiles.length} public assets to dist/public`);
