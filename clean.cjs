const fs = require('fs');

let c = fs.readFileSync('src/shared/configs/apps.tsx', 'utf8');

const removeImports = [
  'LegacyPortfolio', 'NeramLegacyV1', 'NeramStudent', 'NeramAdmin', 'ElvanLegacy', 'Elvan'
];

removeImports.forEach(imp => {
  const regex = new RegExp(`import ${imp} from.*?\\n`, 'g');
  c = c.replace(regex, '');
});

const removeIds = [
  'portfolio', 'elvan-legacy', 'elvan', 'neram-legacy-v1', 'neram', 'neram-student', 'neram-admin'
];

removeIds.forEach(id => {
  const regex = new RegExp(`\\s*\\{\\s*id:\\s*['"]${id}['"][\\s\\S]*?\\},`, 'g');
  c = c.replace(regex, '');
});

fs.writeFileSync('src/shared/configs/apps.tsx', c);
console.log("Cleanup complete!");
