import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { parseClaudeContent } from './handlers/parse-content.js';
import { generateSlides } from './handlers/generate-slides.js';
import { exportPresentation } from './handlers/export-presentation.js';
import { requestInfographic } from './integrations/infographic-client.js';
import dotenv from 'dotenv';

dotenv.config();

const server = new Server({
  name: 'presentation-server',
  version: '1.0.0',
}, {
  capabilities: {
    tools: {}
  }
});

// Main tool: Create presentation from Claude content
server.setRequestHandler('tools/list', async () => ({
  tools: [
    {
      name: 'create_presentation',
      description: 'Create a presentation from Claude-generated content',
      inputSchema: {
        type: 'object',
        properties: {
          content: { type: 'string', description: 'Rich text content from Claude' },
          title: { type: 'string', description: 'Presentation title' },
          template: { type: 'string', description: 'Template name', default: 'modern' },
          includeInfographics: { type: 'boolean', default: true }
        },
        required: ['content', 'title']
      }
    }
  ]
}));

server.setRequestHandler('tools/call', async (request) => {
  const { name, arguments: args } = request.params;
  
  if (name === 'create_presentation') {
    try {
      // Step 1: Parse Claude content
      const parsed = await parseClaudeContent(args.content);
      
      // Step 2: Identify infographic opportunities
      const infographicRequests = [];
      if (args.includeInfographics) {
        for (const section of parsed.sections) {
          if (section.hasData || section.bullets?.length > 4) {
            const infographic = await requestInfographic({
              type: section.hasData ? 'chart' : 'process',
              data: section.data || section.bullets,
              style: args.template
            });
            infographicRequests.push(infographic);
          }
        }
      }
      
      // Step 3: Generate slides
      const presentation = await generateSlides({
        parsed,
        title: args.title,
        template: args.template,
        infographics: await Promise.all(infographicRequests)
      });
      
      // Step 4: Export
      const file = await exportPresentation(presentation, 'pptx');
      
      return {
        content: [{
          type: 'text',
          text: `Presentation created successfully!`
        }],
        artifacts: [{
          type: 'file',
          name: `${args.title}.pptx`,
          mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          base64: file.toString('base64')
        }]
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error creating presentation: ${error.message}`
        }],
        isError: true
      };
    }
  }
});

// Start server
const transport = new StdioServerTransport();
server.connect(transport);

console.log('MCP Presentation Server started');
