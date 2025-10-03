#!/usr/bin/env node
import { createWriteStream, readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, resolve } from 'path';
import archiver from 'archiver';

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    spec: './spec.md',
    output: '.'
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--spec' && args[i + 1]) {
      options.spec = args[i + 1];
      i++;
    } else if (args[i] === '--output' && args[i + 1]) {
      options.output = args[i + 1];
      i++;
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
const serverName = parseSpecName(options.spec);
const serverSlug = serverName.toLowerCase().replace(/\s+/g, '-');

// Update manifest.json with server name
const manifest = JSON.parse(readFileSync('./manifest.json', 'utf-8'));
const pkg = JSON.parse(readFileSync('./package.json', 'utf-8'));

manifest.name = serverSlug;
manifest.description = serverName;
manifest.version = pkg.version;

writeFileSync('./manifest.json', JSON.stringify(manifest, null, 2));

// Create output directory if it doesn't exist
const outputDir = resolve(options.output);
mkdirSync(outputDir, { recursive: true });

// Create .mcpb file, its just an archive
const outputName = `${serverSlug}.mcpb`;
const outputPath = join(outputDir, outputName);
const output = createWriteStream(outputPath);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log(`✓ Created ${outputName} (${(archive.pointer() / 1024 / 1024).toFixed(2)} MB)`);
  console.log(`  Server: ${serverName}`);
  console.log(`  Location: ${outputPath}`);
  console.log(`\nDrag and drop this file into Claude Desktop to install!`);
  console.log(`\nOr run with: node index.js - for stdio, (MCP_TRANSPORT=http node index.js) for http transport`);
});

archive.on('error', (err) => {
  throw err;
});

archive.pipe(output);

archive.file('manifest.json', { name: 'manifest.json' });
archive.file('index.js', { name: 'index.js' });
archive.file(options.spec, { name: 'spec.md' });
archive.file('package.json', { name: 'package.json' });
archive.directory('node_modules/', 'node_modules');

archive.finalize();
