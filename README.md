# md2mcp

Turn Markdown into **static** MCP servers - zero config, zero code.

**Perfect for:** Documentation, templates, code snippets, help text, or any predefined content you want Claude to access.

## Quick Start

**Super quick (no installation):**
```bash
npx github:mattiaslinholm/md2mcp serve my-docs.md
```

**Create a new project:**
```bash
npx github:mattiaslinholm/md2mcp init my-server
cd my-server
npm install
npm run build
```

**For Claude Desktop/Code config:**
```json
{
  "mcpServers": {
    "my-docs": {
      "command": "npx",
      "args": ["github:mattiaslinholm/md2mcp", "serve", "/absolute/path/to/my-docs.md"]
    }
  }
}
```

Done! 🎉

> **Note:** This creates **STATIC** servers. All responses are predefined text in `spec.md`. For dynamic servers (API calls, computations, etc.), use the [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/typescript-sdk) directly.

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

That's it!

## Commands

```bash
npm start           # Run with stdio (for testing)
npm run start:http  # Run as HTTP server on port 3005
npm run build       # Create .mcpb bundle
```

## How It Works

1. Your markdown is parsed at runtime
2. Tools are registered dynamically
3. No compilation needed - pure JavaScript
4. Single dependency: `@modelcontextprotocol/sdk`

## Example

See `spec.md` for a working example server with a ping tool.
