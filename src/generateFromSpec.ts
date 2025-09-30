import { parseMarkdown } from './markdownParser.js';
import { generateTools } from './toolGenerator.js';

const specFile = process.argv[2] || './spec.md';
const outputDir = process.argv[3] || 'src/tools';

console.log(`Parsing ${specFile}...`);
const parsed = parseMarkdown(specFile);

console.log(`Found ${parsed.tools.length} tools:`);
parsed.tools.forEach(tool => console.log(`  - ${tool.name}`));

console.log(`\nGenerating tool files in ${outputDir}...`);
const generatedFiles = generateTools(parsed.tools, outputDir);

console.log('\nGenerated files:');
generatedFiles.forEach(file => console.log(`  ✓ ${file}`));

console.log('\nDone! Run "npm run build" to compile.');