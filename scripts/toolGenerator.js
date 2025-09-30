import { writeFileSync } from 'fs';
import { join } from 'path';
function toPascalCase(str) {
    return str
        .split(/\s+/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join('');
}
function toSnakeCase(str) {
    return str.toLowerCase().replace(/\s+/g, '_');
}
function generateToolFile(definition) {
    const className = toPascalCase(definition.name);
    const toolName = toSnakeCase(definition.name);
    // Escape backticks and backslashes in template literals
    const escapedDescription = definition.description.replace(/\\/g, '\\\\').replace(/`/g, '\\`');
    const escapedReturns = definition.returns.replace(/\\/g, '\\\\').replace(/`/g, '\\`');
    return `import { MCPTool } from "mcp-framework";

class ${className} extends MCPTool<Record<string, never>> {
  name = "${toolName}";
  description = \`${escapedDescription}\`;

  schema = {};

  async execute(_input: Record<string, never>) {
    return \`${escapedReturns}\`;
  }
}

export default ${className};
`;
}
export function generateTools(tools, outputDir = 'src/tools') {
    const generatedFiles = [];
    for (const tool of tools) {
        const className = toPascalCase(tool.name);
        const fileName = `${className}.ts`;
        const filePath = join(outputDir, fileName);
        const fileContent = generateToolFile(tool);
        writeFileSync(filePath, fileContent, 'utf-8');
        generatedFiles.push(filePath);
    }
    return generatedFiles;
}
