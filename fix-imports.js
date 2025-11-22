#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function fixImportsInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Fix imports: from './something' -> from './something.js'
  // Fix imports: from '../something' -> from '../something.js'
  // But don't fix if it already has .js or is a package import
  const importRegex = /from\s+['"](\.\.?\/[^'"]+)['"]/g;
  
  content = content.replace(importRegex, (match, importPath) => {
    // Skip if already has .js extension or is a package import
    if (importPath.endsWith('.js') || !importPath.startsWith('.')) {
      return match;
    }
    
    // Skip if it's importing a type-only (TypeScript will handle this)
    // But we still need .js for runtime
    
    modified = true;
    return match.replace(importPath, importPath + '.js');
  });

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed: ${filePath}`);
    return true;
  }
  return false;
}

function walkDir(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && file !== 'node_modules' && file !== 'dist') {
      walkDir(filePath, fileList);
    } else if (file.endsWith('.ts')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Fix all TypeScript files in src directory
const srcDir = path.join(__dirname, 'src');
const files = walkDir(srcDir);

let fixedCount = 0;
files.forEach(file => {
  if (fixImportsInFile(file)) {
    fixedCount++;
  }
});

console.log(`\nFixed imports in ${fixedCount} files.`);

