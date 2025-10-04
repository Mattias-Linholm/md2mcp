#!/usr/bin/env node
import { existsSync, writeFileSync, readFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const command = process.argv[2];

if (command === 'init') {
  const targetDir = process.argv[3] || '.';

  console.log(`Initializing md2mcp project in ${targetDir}...`);

  if (targetDir !== '.' && !existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  const specPath = join(targetDir, 'spec.md');
  if (existsSync(specPath)) {
    console.error('Error: spec.md already exists');
    process.exit(1);
  }

  const specTemplate = `# My Static MCP Server

A static MCP server that returns predefined text responses

## hello

A friendly greeting tool that returns static text

**returns:**

Hello! I'm your static MCP server. Edit spec.md to customize my responses.

## help

Get help about this server

**returns:**

This is a STATIC MCP server created with md2mcp.

Static means:
- All responses are predefined in spec.md
- No dynamic computation or API calls
- Perfect for documentation, templates, snippets, or fixed responses

Edit spec.md to add your own static tools!
`;

  writeFileSync(specPath, specTemplate);
  console.log('✓ Created spec.md');

  // Create package.json
  const pkgPath = join(targetDir, 'package.json');
  const pkg = {
    name: 'my-mcp-server',
    version: '0.0.1',
    description: 'My MCP server',
    type: 'module',
    scripts: {
      build: 'node build.js',
      start: 'node index.js',
      'start:http': 'MCP_TRANSPORT=http node index.js'
    },
    dependencies: {
      '@modelcontextprotocol/sdk': '^1.18.2',
      'express': '^5.1.0',
      'archiver': '^7.0.1'
    }
  };

  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
  console.log('✓ Created package.json');

  // Copy server files from this package
  const thisDir = new URL('.', import.meta.url).pathname;
  const filesToCopy = ['index.js', 'build.js', 'manifest.json'];

  for (const file of filesToCopy) {
    const source = join(thisDir, file);
    const dest = join(targetDir, file);
    const content = readFileSync(source, 'utf-8');
    writeFileSync(dest, content);
  }
  console.log('✓ Created server files');

  console.log('\nNext steps:');
  console.log('  1. cd ' + targetDir);
  console.log('  2. npm install');
  console.log('  3. Edit spec.md to define your tools');
  console.log('  4. npm run build');
  console.log('  5. Drag the .mcpb file into Claude Desktop\n');

} else if (command === 'build') {
  // Build the project (output runnable files)
  import('./build.js');

} else if (command === 'pack') {
  // Pack the .mcpb bundle
  import('./pack.js');

} else if (command === 'start') {
  // Start the server (for local dev)
  const args = process.argv.slice(3);
  const isHttp = args.includes('--http');

  // Parse --spec flag
  const specIndex = args.indexOf('--spec');
  if (specIndex !== -1 && args[specIndex + 1]) {
    const specFile = args[specIndex + 1];
    if (!existsSync(specFile)) {
      console.error(`Error: File not found: ${specFile}`);
      process.exit(1);
    }
    process.env.SPEC_FILE = specFile;
  }

  if (isHttp) {
    process.env.MCP_TRANSPORT = 'http';
  }

  import('./index.js');

} else if (command === 'serve') {
  // Serve a spec.md file directly
  const args = process.argv.slice(3);
  const specFile = args.find(arg => !arg.startsWith('--'));
  const isHttp = args.includes('--http');

  if (!specFile) {
    console.error('Error: Please provide a spec.md file');
    console.error('Usage: md2mcp serve <spec.md> [--http]');
    process.exit(1);
  }

  if (!existsSync(specFile)) {
    console.error(`Error: File not found: ${specFile}`);
    process.exit(1);
  }

  // Set the spec file path for the server to use
  process.env.SPEC_FILE = specFile;

  if (isHttp) {
    process.env.MCP_TRANSPORT = 'http';
  }

  // Start the server
  import('./index.js');

} else {
  console.log(`
md2mcp - Turn Markdown into STATIC MCP servers

Create MCP servers that return predefined text responses.
Perfect for: documentation, templates, snippets, help text, or any fixed content.

Usage:
  npx md2mcp serve <spec.md> [--http]    Run server directly with a spec file
  npx md2mcp init [directory]            Initialize a new static MCP server
  npx md2mcp build [options]             Build runnable server files
  npx md2mcp pack [options]              Pack .mcpb bundle for distribution
  npx md2mcp start [--spec <file>] [--http]  Start server

Build/Pack Options:
  --spec <file>     Specify markdown spec file (default: ./spec.md)
  --output <dir>    Specify output directory (default: ./dist for build, . for pack)
  --silent          Suppress build output (useful in monorepos/CI)

Start/Serve Options:
  --spec <file>     Specify markdown spec file (for start command)
  --http            Run in HTTP mode on port 3005 (default: stdio)

Quick start (no setup needed):
  npx md2mcp serve my-docs.md

For Claude Desktop/Code config:
  {
    "mcpServers": {
      "my-docs": {
        "command": "npx",
        "args": ["md2mcp", "serve", "/absolute/path/to/my-docs.md"]
      }
    }
  }

Full project setup:
  npx md2mcp init my-docs-server
  cd my-docs-server
  npm install
  npm run build

Note: This creates STATIC servers. All responses are predefined in spec.md.
For dynamic servers, use the MCP SDK directly.
`);
}
