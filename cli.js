#!/usr/bin/env node
import { existsSync, writeFileSync, readFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';

const command = process.argv[2];

if (command === 'init') {
  // Initialize a new MCP server project
  const targetDir = process.argv[3] || '.';

  console.log(`Initializing md2mcp project in ${targetDir}...`);

  if (targetDir !== '.' && !existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  // Create spec.md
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
  // Build the .mcpb bundle
  import('./build.js');

} else if (command === 'start') {
  // Start the server (for local dev)
  const isHttp = process.argv.includes('--http');

  if (isHttp) {
    process.env.MCP_TRANSPORT = 'http';
  }

  import('./index.js');

} else if (command === 'serve') {
  // Serve a spec.md file directly
  const specFile = process.argv[3];

  if (!specFile) {
    console.error('Error: Please provide a spec.md file');
    console.error('Usage: md2mcp serve <spec.md>');
    process.exit(1);
  }

  if (!existsSync(specFile)) {
    console.error(`Error: File not found: ${specFile}`);
    process.exit(1);
  }

  // Set the spec file path for the server to use
  process.env.MD2MCP_SPEC_FILE = specFile;

  // Start the server
  import('./index.js');

} else {
  console.log(`
md2mcp - Turn Markdown into STATIC MCP servers

Create MCP servers that return predefined text responses.
Perfect for: documentation, templates, snippets, help text, or any fixed content.

Usage:
  npx md2mcp serve <spec.md>   Run server directly with a spec file
  npx md2mcp init [directory]  Initialize a new static MCP server
  npx md2mcp build             Build .mcpb bundle
  npx md2mcp start             Start server (stdio mode)
  npx md2mcp start --http      Start server (HTTP mode)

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