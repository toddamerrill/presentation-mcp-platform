import express from 'express';
import { createServer } from '@modelcontextprotocol/sdk/server/index.js';
import { OAuth2Manager } from './auth/oauth2.js';
import { RateLimiter } from './rate-limiter.js';
import { createProxyMiddleware } from 'http-proxy-middleware';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const oauth = new OAuth2Manager();
const rateLimiter = new RateLimiter();

app.use(express.json());

// OAuth2 Device Flow Endpoint
app.post('/oauth/device', async (req, res) => {
  const { client_id } = req.body;
  const deviceCode = await oauth.generateDeviceCode(client_id);
  
  res.json({
    device_code: deviceCode.device_code,
    user_code: deviceCode.user_code,
    verification_uri: `${process.env.AUTH_BASE_URL}/device`,
    expires_in: 600,
    interval: 5
  });
});

// Token endpoint
app.post('/oauth/token', async (req, res) => {
  const { device_code, grant_type } = req.body;
  
  if (grant_type === 'urn:ietf:params:oauth:grant-type:device_code') {
    const tokens = await oauth.exchangeDeviceCode(device_code);
    if (tokens) {
      res.json(tokens);
    } else {
      res.status(400).json({ error: 'authorization_pending' });
    }
  }
});

// MCP Server Setup
const mcpServer = createServer({
  name: 'presentation-suite',
  version: '1.0.0'
});

// Route MCP requests to appropriate servers
mcpServer.setRequestHandler(async (request) => {
  // Validate auth token
  const token = request.headers?.authorization?.split(' ')[1];
  const user = await oauth.validateToken(token);
  
  if (!user) {
    throw new Error('Unauthorized');
  }
  
  // Apply rate limiting
  const allowed = await rateLimiter.checkLimit(user.id);
  if (!allowed) {
    throw new Error('Rate limit exceeded');
  }
  
  // Route to appropriate service
  const service = request.method.split('.')[0];
  const targetUrl = {
    'presentation': 'http://mcp-presentation:8081',
    'infographic': 'http://mcp-infographic:8082'
  }[service];
  
  // Forward request
  return forwardMCPRequest(targetUrl, request, user);
});

async function forwardMCPRequest(targetUrl, request, user) {
  // Implementation for forwarding MCP requests
  const response = await fetch(targetUrl + '/mcp', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-ID': user.user_id,
      'X-Client-ID': user.client_id
    },
    body: JSON.stringify(request)
  });
  
  return response.json();
}

app.listen(8080, () => {
  console.log('MCP Gateway running on port 8080');
});
