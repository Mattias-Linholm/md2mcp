import { readFileSync } from 'fs';

export interface ToolDefinition {
  name: string;
  description: string;
  returns: string;
}

export interface ParsedSpec {
  serverName: string;
  serverDescription: string;
  tools: ToolDefinition[];
}

export function parseMarkdown(filePath: string): ParsedSpec {
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  let serverName = '';
  let serverDescription = '';
  const tools: ToolDefinition[] = [];

  let currentTool: ToolDefinition | null = null;
  let currentSection: 'serverDesc' | 'toolDesc' | 'returns' = 'serverDesc';
  let buffer: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // H1 - Server name
    if (trimmed.startsWith('# ')) {
      serverName = trimmed.substring(2).trim();
      currentSection = 'serverDesc';
      continue;
    }

    // H2 - Tool name
    if (trimmed.startsWith('## ')) {
      // Save previous tool
      if (currentTool) {
        currentTool.returns = buffer.join('\n').trim();
        tools.push(currentTool);
      }

      // Save server description
      if (currentSection === 'serverDesc' && buffer.length > 0) {
        serverDescription = buffer.join('\n').trim();
      }

      // Start new tool
      currentTool = {
        name: trimmed.substring(3).trim(),
        description: '',
        returns: ''
      };
      currentSection = 'toolDesc';
      buffer = [];
      continue;
    }

    // Returns marker
    if (trimmed.toLowerCase() === '**returns:**') {
      if (currentTool) {
        currentTool.description = buffer.join('\n').trim();
        buffer = [];
        currentSection = 'returns';
      }
      continue;
    }

    // Accumulate content
    if (trimmed || buffer.length > 0) {
      buffer.push(line);
    }
  }

  // Save last tool
  if (currentTool) {
    currentTool.returns = buffer.join('\n').trim();
    tools.push(currentTool);
  }

  // Save server description if no tools were defined
  if (tools.length === 0 && currentSection === 'serverDesc' && buffer.length > 0) {
    serverDescription = buffer.join('\n').trim();
  }

  return { serverName, serverDescription, tools };
}