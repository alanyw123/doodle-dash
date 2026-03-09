/**
 * App Icon Generator for Doodle Dash
 * 
 * Run: node scripts/generate-icons.js
 * Requires: npm install canvas
 * 
 * This generates all required iOS app icons.
 * Alternatively, you can create your own 1024x1024 icon and use
 * https://appicon.co to generate all sizes.
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const sizes = [
  { name: 'icon-20.png', size: 20 },
  { name: 'icon-29.png', size: 29 },
  { name: 'icon-40.png', size: 40 },
  { name: 'icon-58.png', size: 58 },
  { name: 'icon-60.png', size: 60 },
  { name: 'icon-76.png', size: 76 },
  { name: 'icon-80.png', size: 80 },
  { name: 'icon-87.png', size: 87 },
  { name: 'icon-120.png', size: 120 },
  { name: 'icon-152.png', size: 152 },
  { name: 'icon-167.png', size: 167 },
  { name: 'icon-180.png', size: 180 },
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'icon-1024.png', size: 1024 },
];

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const s = size / 512; // scale factor

  // Background
  const grd = ctx.createLinearGradient(0, 0, size, size);
  grd.addColorStop(0, '#fdf6e3');
  grd.addColorStop(1, '#ffeaa7');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, size, size);

  // Notebook lines
  ctx.strokeStyle = 'rgba(0,0,0,0.04)';
  ctx.lineWidth = 1 * s;
  for (let y = 40 * s; y < size; y += 28 * s) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Character body
  const cx = size * 0.5;
  const cy = size * 0.48;
  const bw = 80 * s;
  const bh = 100 * s;

  ctx.fillStyle = '#fdcb6e';
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.ellipse(cx, cy, bw, bh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath();
  ctx.arc(cx - 22 * s, cy - 20 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 22 * s, cy - 20 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();

  // Eye shine
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx - 25 * s, cy - 24 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 19 * s, cy - 24 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.arc(cx, cy + 5 * s, 25 * s, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Cheek blush
  ctx.fillStyle = '#fab1a070';
  ctx.beginPath();
  ctx.arc(cx + 45 * s, cy + 10 * s, 16 * s, 0, Math.PI * 2);
  ctx.fill();

  // Feet
  ctx.fillStyle = '#d35400';
  ctx.beginPath();
  ctx.ellipse(cx - 30 * s, cy + bh + 10 * s, 18 * s, 10 * s, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 30 * s, cy + bh + 10 * s, 18 * s, 10 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Title text
  if (size >= 120) {
    ctx.fillStyle = '#2c3e5080';
    ctx.font = `bold ${28 * s}px serif`;
    ctx.textAlign = 'center';
    ctx.fillText('塗鴉跑酷', cx, size - 40 * s);
  }

  return canvas;
}

// Generate all icons
const outDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

sizes.forEach(({ name, size }) => {
  const canvas = drawIcon(size);
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(outDir, name), buffer);
  console.log(`Generated ${name} (${size}x${size})`);
});

console.log('\nAll icons generated in public/icons/');
console.log('Copy icon-1024.png to your Xcode project as the App Store icon.');
