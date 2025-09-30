# md2mcp

Turn a simple Markdown file into an MCP server - zero config, zero complexity.

## Quick Start

1. **Edit `spec.md`** - Define your tools in plain markdown
2. **Install dependencies** - `npm install`
3. **Build** - `npm run build`
4. **Drag & drop** `md2mcp.mcpb` into Claude Desktop

Done! 🎉

## Markdown Format (`spec.md`)

```markdown
# Your Server Name

Brief description of your server

## tool name

Description of what this tool does

**returns:**

The text response from this tool

## another tool

Another tool description

**returns:**

Another response
```

That's it! No code, no TypeScript, no complexity.

## Commands

```bash
npm start           # Run with stdio (for testing)
npm run start:http  # Run as HTTP server on port 3000
npm run build       # Create .mcpb bundle
```

## How It Works

1. Your markdown is parsed at runtime
2. Tools are registered dynamically
3. No compilation needed - pure JavaScript
4. Single dependency: `@modelcontextprotocol/sdk`

## Example

See `spec.md` for a working example server with a ping tool.
