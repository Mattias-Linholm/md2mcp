# md2mcp

Turn Markdown into **static** MCP servers - zero config, zero code.

**Perfect for:** Documentation, templates, code snippets, help text, or any predefined content you want Claude to access.

## Quick Start

**With npx (easiest):**
```bash
npx md2mcp init my-server
cd my-server
npm install
npm run build
```

**Or clone this repo:**
1. Edit `spec.md` - Define your static tools
2. `npm install`
3. `npm run build`
4. Drag & drop the `.mcpb` file into Claude Desktop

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
