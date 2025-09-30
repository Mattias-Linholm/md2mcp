#!/usr/bin/env node
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

// Get the directory of the current script
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Parse markdown spec file
function parseMarkdown(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  let serverName = '';
  let serverDescription = '';
  const tools = [];

  let currentTool = null;
  let currentSection = 'serverDesc';
  let buffer = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('# ')) {
      serverName = trimmed.substring(2).trim();
      currentSection = 'serverDesc';
      continue;
    }

    if (trimmed.startsWith('## ')) {
      if (currentTool) {
        currentTool.returns = buffer.join('\n').trim();
        tools.push(currentTool);
      }

      if (currentSection === 'serverDesc' && buffer.length > 0) {
        serverDescription = buffer.join('\n').trim();
      }

      currentTool = {
        name: trimmed.substring(3).trim(),
        description: '',
        returns: ''
      };
      currentSection = 'toolDesc';
      buffer = [];
      continue;
    }

    if (trimmed.toLowerCase() === '**returns:**') {
      if (currentTool) {
        currentTool.description = buffer.join('\n').trim();
        buffer = [];
        currentSection = 'returns';
      }
      continue;
    }

    if (trimmed || buffer.length > 0) {
      buffer.push(line);
    }
  }

  if (currentTool) {
    currentTool.returns = buffer.join('\n').trim();
    tools.push(currentTool);
  }

  if (tools.length === 0 && currentSection === 'serverDesc' && buffer.length > 0) {
    serverDescription = buffer.join('\n').trim();
  }

  return { serverName, serverDescription, tools };
}

// Parse spec.md (use env variable if provided, otherwise local spec.md)
const specPath = process.env.MD2MCP_SPEC_FILE
  ? process.env.MD2MCP_SPEC_FILE
  : join(__dirname, 'spec.md');
const spec = parseMarkdown(specPath);

// Create MCP server
const server = new McpServer({
  name: spec.serverName || 'md2mcp-server',
  version: '1.0.0'
});

// Register tools dynamically
for (const tool of spec.tools) {
  const toolName = tool.name.toLowerCase().replace(/\s+/g, '_');

  server.registerTool(
    toolName,
    {
      description: tool.description,
      inputSchema: {}
    },
    async () => ({
      content: [{ type: 'text', text: tool.returns }]
    })
  );
}

// Start server based on transport type
const transport = process.env.MCP_TRANSPORT || 'stdio';

if (transport === 'http') {
  // Streamable HTTP transport
  const express = (await import('express')).default;
  const { randomUUID } = await import('node:crypto');
  const { StreamableHTTPServerTransport } = await import('@modelcontextprotocol/sdk/server/streamableHttp.js');

  const app = express();
  app.use(express.json());

  const transports = {};

  app.post('/mcp', async (req, res) => {
    const sessionId = req.headers['mcp-session-id'];

    try {
      let transport;

      if (sessionId && transports[sessionId]) {
        transport = transports[sessionId];
      } else if (!sessionId) {
        transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => randomUUID(),
          onsessioninitialized: (sid) => {
            transports[sid] = transport;
          }
        });

        transport.onclose = () => {
          const sid = transport.sessionId;
          if (sid && transports[sid]) {
            delete transports[sid];
          }
        };

        await server.connect(transport);
      } else {
        res.status(400).json({
          jsonrpc: '2.0',
          error: { code: -32000, message: 'Invalid session' },
          id: null
        });
        return;
      }

      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error('Error:', error);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: '2.0',
          error: { code: -32603, message: 'Internal error' },
          id: null
        });
      }
    }
  });

  const port = process.env.PORT || 3005;
  app.listen(port, () => {
    console.error(`MCP server running on http://localhost:${port}/mcp`);
    console.error(`Server: ${spec.serverName}`);
    console.error(`Tools: ${spec.tools.map(t => t.name).join(', ')}`);
  });
} else {
  // Stdio transport (default)
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
