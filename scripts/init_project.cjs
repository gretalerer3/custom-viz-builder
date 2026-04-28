const fs = require('fs');
const path = require('path');

const [,, targetPath] = process.argv;

if (!targetPath) {
  console.error('Usage: node init_project.cjs <target-directory>');
  process.exit(1);
}

const assetPath = path.resolve(__dirname, '../assets/project');
const absoluteTargetPath = path.resolve(process.cwd(), targetPath);

if (!fs.existsSync(absoluteTargetPath)) {
  fs.mkdirSync(absoluteTargetPath, { recursive: true });
}

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();
  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest);
    }
    fs.readdirSync(src).forEach((childItemName) => {
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

console.log(`Scaffolding new Looker Viz project at: ${absoluteTargetPath}...`);
copyRecursiveSync(assetPath, absoluteTargetPath);

console.log('\n✅ Project initialized!');
console.log(`\nNext steps:`);
console.log(`1. cd ${targetPath}`);
console.log(`2. npm install`);
console.log(`3. npm run develop`);
console.log(`4. Generate a viz: node <skill-path>/scripts/generate_viz.cjs MyViz my-viz`);
