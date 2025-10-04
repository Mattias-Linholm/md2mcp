#!/usr/bin/env node
import { mkdirSync, copyFileSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    spec: './spec.md',
    output: './dist',
    silent: false
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--spec' && args[i + 1]) {
      options.spec = args[i + 1];
      i++;
    } else if (args[i] === '--output' && args[i + 1]) {
      options.output = args[i + 1];
      i++;
    } else if (args[i] === '--silent') {
      options.silent = true;
    }
  }

  return options;
}

// Parse spec.md to get server name
function parseSpecName(filePath) {
  if (!existsSync(filePath)) {
    console.error(`Error: Spec file not found: ${filePath}`);
    process.exit(1);
  }

  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('# ')) {
      return trimmed.substring(2).trim();
    }
  }
  return 'md2mcp-server';
}

const options = parseArgs();
const outputDir = resolve(options.output);
const serverName = parseSpecName(options.spec);

// Create output directory
mkdirSync(outputDir, { recursive: true });

// Copy index.js
const indexSource = join(__dirname, 'index.js');
const indexDest = join(outputDir, 'index.js');
copyFileSync(indexSource, indexDest);

// Copy spec file as spec.md
const specDest = join(outputDir, 'spec.md');
copyFileSync(resolve(options.spec), specDest);

// Copy manifest.json if it exists in the spec directory
const specDir = dirname(resolve(options.spec));
const manifestSource = join(specDir, 'manifest.json');
if (existsSync(manifestSource)) {
  const manifestDest = join(outputDir, 'manifest.json');
  copyFileSync(manifestSource, manifestDest);
}

// Create package.json with runtime dependencies only
const pkg = {
  name: serverName.toLowerCase().replace(/\s+/g, '-'),
  version: '1.0.0',
  type: 'module',
  description: serverName,
  main: 'index.js',
  bin: {
    [serverName.toLowerCase().replace(/\s+/g, '-')]: './index.js'
  },
  scripts: {
    start: 'node index.js',
    'start:http': 'MCP_TRANSPORT=http node index.js'
  },
  dependencies: {
    '@modelcontextprotocol/sdk': '^1.18.2',
    'express': '^5.1.0'
  },
  engines: {
    node: '>=18.19.0'
  }
};

const pkgPath = join(outputDir, 'package.json');
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

if (!options.silent) {
  const manifestCopied = existsSync(join(outputDir, 'manifest.json'));
  console.log(`✓ Built ${serverName} to ${outputDir}`);
  console.log(`  Files: index.js, spec.md, package.json${manifestCopied ? ', manifest.json' : ''}`);
  console.log(`\nNext steps:`);
  console.log(`  1. cd ${outputDir}`);
  console.log(`  2. npm install (or bun install)`);
  console.log(`  3. node index.js`);
}
