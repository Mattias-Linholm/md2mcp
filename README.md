# md2mcp

Turn Markdown into **static** MCP servers - zero config, zero code.

**Perfect for:** Documentation, templates, code snippets, help text, compliance rules, or any predefined content you want Claude to access.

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

> **Note:** This creates **STATIC** servers. All responses are predefined text in your markdown file. For dynamic servers (API calls, computations, etc.), use the [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/typescript-sdk) directly.

## Markdown Format

Create a markdown file (any name, e.g., `spec.md`, `compliance.md`, `docs.md`):

```markdown
# Your Server Name

Brief description of your server

---

## tool_name

Description of what this tool does and when to call it

### Response

The text response that will be returned to the AI when this tool is called.

This can be multi-line, include formatting, lists, etc.

Write this as if you're giving instructions to the AI assistant.

---

## another_tool

Another tool description

### Response

Another response with different instructions or content.
```

**Key points:**
- `# Title` - Server name (first heading)
- `## tool_name` - Tool name (use underscores, lowercase)
- Tool description - When should the AI call this tool?
- `### Response` - The static text returned when tool is called
- Write responses as instructions TO the AI, not responses FROM it

## Commands

```bash
# Development
npx md2mcp serve my-spec.md          # Run server directly (any markdown file)
npx md2mcp start                     # Run with stdio (uses ./spec.md)
npx md2mcp start --http              # Run as HTTP server on port 3005

# Building
npx md2mcp build                     # Build to ./dist (uses ./spec.md)
npx md2mcp build --spec compliance.md --output dist  # Custom spec and output

# Packaging for distribution
npx md2mcp pack                      # Create .mcpb bundle in current directory
npx md2mcp pack --spec compliance.md --output releases  # Custom locations
```

### Build vs Pack

- **`build`** - Generates runnable server files (index.js, spec.md, package.json) to an output directory
  - Use in monorepos/projects where you want to deploy the server
  - Default output: `./dist`
  - After build: `cd dist && npm install && node index.js`

- **`pack`** - Creates a `.mcpb` bundle file for distribution
  - Use when distributing servers to end users
  - Bundles everything into a single `.mcpb` file
  - Default output: current directory
  - Users can drag-and-drop into Claude Desktop

### Options

Both `build` and `pack` support:
- `--spec <file>` - Specify markdown file (default: `./spec.md`)
- `--output <dir>` - Specify output directory (default: `./dist` for build, `.` for pack)
- `--silent` - Suppress build output (useful in monorepos/CI pipelines)

## How It Works

1. Your markdown is parsed at runtime
2. Tools are registered dynamically
3. No compilation needed - pure JavaScript
4. Single dependency: `@modelcontextprotocol/sdk`

## Example

See `spec.md` for a working example server with a ping tool.
