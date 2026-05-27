const fs = require('fs');
const img = fs.readFileSync('public/img/icons/NOTES.webp');
const b64 = img.toString('base64');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <pattern id="imgPattern" patternUnits="userSpaceOnUse" width="256" height="256">
      <image href="data:image/webp;base64,${b64}" width="256" height="256" />
    </pattern>
  </defs>
  <circle cx="128" cy="128" r="128" fill="url(#imgPattern)" />
</svg>`;
fs.writeFileSync('public/img/icons/NOTES.svg', svg);
console.log('Created NOTES.svg as a circle');
