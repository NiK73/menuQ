/**
 * Simple icon generator for PWA
 * Creates basic placeholder icons without external dependencies
 */

const fs = require('fs');
const path = require('path');

// Simple function to create a basic SVG icon
function createSVGIcon(size, text = 'QR') {
  const fontSize = Math.floor(size / 3);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#1e40af"/>
  <text x="50%" y="50%" 
        font-family="Arial, sans-serif" 
        font-size="${fontSize}" 
        font-weight="bold"
        fill="white" 
        text-anchor="middle" 
        dominant-baseline="middle">
    ${text}
  </text>
</svg>`;
}

// Create icons
const icons = [
  { size: 192, filename: 'icon-192x192.svg' },
  { size: 512, filename: 'icon-512x512.svg' },
];

// Get the correct path to public directory
const publicDir = path.join(process.cwd(), 'frontend', 'public');

console.log('📱 Generating PWA icon placeholders...\n');

icons.forEach(({ size, filename }) => {
  const svgContent = createSVGIcon(size);
  const filepath = path.join(publicDir, filename);
  
  try {
    fs.writeFileSync(filepath, svgContent);
    console.log(`✅ Created ${filename} (${size}x${size})`);
  } catch (error) {
    console.error(`❌ Failed to create ${filename}:`, error.message);
  }
});

console.log('\n📝 Note: These are SVG placeholders.');
console.log('For production, use PNG images. See ICONS_SETUP.md for details.\n');
console.log('To use these SVG icons, update manifest.json to reference .svg files,');
console.log('or convert them to PNG using an online tool or image editor.\n');

