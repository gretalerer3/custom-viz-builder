const fs = require('fs');
const path = require('path');

const [,, vizName, vizDir] = process.argv;

if (!vizName || !vizDir) {
  console.error('Usage: node generate_viz.cjs <VizName> <VizDir>');
  process.exit(1);
}

const projectRoot = process.env.PROJECT_ROOT || path.resolve(__dirname, '../../react/javascript/tile-visualization');
const templateDir = path.resolve(__dirname, '../assets/templates');
const targetDir = path.join(projectRoot, 'src/components', vizDir);

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const vizNameLower = vizName.charAt(0).toLowerCase() + vizName.slice(1);
const vizDirLower = vizDir.toLowerCase();

const replacements = {
  '{{VIZ_NAME}}': vizName,
  '{{VIZ_NAME_LOWER}}': vizNameLower,
  '{{VIZ_DIR}}': vizDirLower,
};

const files = [
  { src: '01_config.js', dest: `01_${vizDirLower}_config.js` },
  { src: '02_chart.js', dest: `02_${vizDirLower}_chart.js` },
  { src: '03_Wrapper.js', dest: `03_${vizName}Chart.js` },
  { src: '04_Viz.js', dest: `04_${vizName}Viz.js` },
];

files.forEach(file => {
  let content = fs.readFileSync(path.join(templateDir, file.src), 'utf8');
  Object.entries(replacements).forEach(([key, val]) => {
    content = content.replace(new RegExp(key, 'g'), val);
  });
  fs.writeFileSync(path.join(targetDir, file.dest), content);
  console.log(`Created ${file.dest}`);
});

// Update TileExtension.js
const tileExtPath = path.join(projectRoot, 'src/TileExtension.js');
let tileExtContent = fs.readFileSync(tileExtPath, 'utf8');

// Replace import
const importRegex = /import\s+{\s*(\w+)\s*}\s+from\s+'\.\/components\/[^']+/;
tileExtContent = tileExtContent.replace(importRegex, `import { ${vizName}Viz } from './components/${vizDir}/04_${vizName}Viz'`);

// Replace component usage
const componentRegex = /<(\w+)\s+config={config}\s+\/>/g;
tileExtContent = tileExtContent.replace(componentRegex, `<${vizName}Viz config={config} />`);

fs.writeFileSync(tileExtPath, tileExtContent);
console.log('Updated src/TileExtension.js');

console.log(`\nNext steps:`);
console.log(`1. Implement drawing logic in src/components/${vizDir}/02_${vizDirLower}_chart.js`);
console.log(`2. Audit your code against the checklist in the looker-viz-builder skill.`);
console.log(`3. Update manifest.lkml in Looker to reflect the new visualization if needed.`);
