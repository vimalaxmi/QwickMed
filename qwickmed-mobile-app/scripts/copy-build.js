/**
 * Script to copy the React build output to the Capacitor www directory.
 * This runs as part of `npm run copy-web`.
 */
const fs = require('fs');
const path = require('path');

const SOURCE = path.resolve(__dirname, '../../qwickmed-frontend-react/build');
const DEST = path.resolve(__dirname, '../www');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) {
    console.error(`Source directory not found: ${src}`);
    console.error('Please run "npm run build" in qwickmed-frontend-react first.');
    process.exit(1);
  }

  // Remove existing destination
  if (fs.existsSync(dest)) {
    fs.rmSync(dest, { recursive: true, force: true });
  }

  fs.mkdirSync(dest, { recursive: true });

  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log(`Copying build from: ${SOURCE}`);
console.log(`             to:    ${DEST}`);
copyRecursive(SOURCE, DEST);
console.log('✓ Build files copied successfully to www/');
