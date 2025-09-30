import { MCPTool } from "mcp-framework";

class PingTool extends MCPTool<Record<string, never>> {
  name = "ping_tool";
  description = `Simple tool to ping test the connection to the mcp server`;

  schema = {};

  async execute(_input: Record<string, never>) {
    return `Pong`;
  }
}

export default PingTool;
