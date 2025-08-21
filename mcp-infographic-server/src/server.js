import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { ChartGenerator } from './generators/chart-generator.js';
import { InfographicBuilder } from './generators/infographic-builder.js';
import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const chartGen = new ChartGenerator();
const infographicBuilder = new InfographicBuilder();

// MCP Server
const server = new Server({
  name: 'infographic-server',
  version: '1.0.0',
}, {
  capabilities: {
    tools: {}
  }
});

server.setRequestHandler('tools/list', async () => ({
  tools: [
    {
      name: 'generate_chart',
      description: 'Generate a chart from data',
      inputSchema: {
        type: 'object',
        properties: {
          type: { 
            type: 'string', 
            enum: ['bar', 'line', 'pie', 'donut', 'area'],
            description: 'Chart type' 
          },
          data: { 
            type: 'array',
            description: 'Chart data points'
          },
          options: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              colors: { type: 'array' },
              width: { type: 'number', default: 800 },
              height: { type: 'number', default: 600 }
            }
          }
        },
        required: ['type', 'data']
      }
    },
    {
      name: 'generate_infographic',
      description: 'Generate an infographic from content',
      inputSchema: {
        type: 'object',
        properties: {
          type: { 
            type: 'string',
            enum: ['process', 'timeline', 'comparison', 'statistics'],
            description: 'Infographic type'
          },
          content: {
            type: 'array',
            description: 'Content items for the infographic'
          },
          style: {
            type: 'string',
            enum: ['modern', 'corporate', 'playful', 'minimal'],
            default: 'modern'
          }
        },
        required: ['type', 'content']
      }
    }
  ]
}));

// REST endpoint for internal service communication
app.post('/generate', async (req, res) => {
  const { type, data, style } = req.body;
  
  let result;
  if (type === 'chart') {
    result = await chartGen.generate({
      type: detectChartType(data),
      data: data,
      style: style
    });
  } else {
    result = await infographicBuilder.generate({
      type: type,
      content: data,
      style: style
    });
  }
  
  res.json({
    imageUrl: result.url,
    width: result.width,
    height: result.height
  });
});

function detectChartType(data) {
  // Simple heuristic to detect best chart type
  if (data.headers && data.rows) {
    if (data.rows.length === 1) return 'pie';
    if (data.rows.length > 5) return 'bar';
    return 'line';
  }
  return 'bar';
}

// Start Express server
app.listen(8082, () => {
  console.log('Infographic server listening on port 8082');
});
