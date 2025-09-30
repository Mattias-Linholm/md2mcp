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
      build: 'md2mcp build',
      start: 'md2mcp start',
      'start:http': 'md2mcp start --http'
    },
    dependencies: {
      'md2mcp': '^0.0.1'
    }
  };

  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
  console.log('✓ Created package.json');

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
  // Start the server
  const isHttp = process.argv.includes('--http');

  if (isHttp) {
    process.env.MCP_TRANSPORT = 'http';
  }

  import('./index.js');

} else {
  console.log(`
md2mcp - Turn Markdown into STATIC MCP servers

Create MCP servers that return predefined text responses.
Perfect for: documentation, templates, snippets, help text, or any fixed content.

Usage:
  npx md2mcp init [directory]  Initialize a new static MCP server
  npx md2mcp build             Build .mcpb bundle
  npx md2mcp start             Start server (stdio mode)
  npx md2mcp start --http      Start server (HTTP mode)

Example:
  npx md2mcp init my-docs-server
  cd my-docs-server
  npm install
  npm run build

Note: This creates STATIC servers. All responses are predefined in spec.md.
For dynamic servers, use the MCP SDK directly.
`);
}