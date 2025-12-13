#!/usr/bin/env node

/**
 * Simple Test Target Server
 * A basic HTTP server for testing security tools
 */

const http = require('http');
const url = require('url');

const PORT = process.env.PORT || 5502;

// Simple in-memory data
const users = [
  { id: 1, username: 'admin', email: 'admin@example.com', role: 'admin' },
  { id: 2, username: 'user', email: 'user@example.com', role: 'user' }
];

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle OPTIONS
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Routes
  if (pathname === '/' || pathname === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Target Application</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 { color: #333; }
        .endpoint {
            background: #f9f9f9;
            padding: 10px;
            margin: 10px 0;
            border-left: 3px solid #007bff;
        }
        code {
            background: #e9ecef;
            padding: 2px 6px;
            border-radius: 3px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎯 Test Target Application</h1>
        <p>This is a simple test target for security testing tools.</p>
        
        <h2>Available Endpoints:</h2>
        
        <div class="endpoint">
            <strong>GET /</strong> - This page
        </div>
        
        <div class="endpoint">
            <strong>GET /api/users</strong> - List all users
        </div>
        
        <div class="endpoint">
            <strong>GET /api/users/:id</strong> - Get user by ID
        </div>
        
        <div class="endpoint">
            <strong>GET /api/health</strong> - Health check
        </div>
        
        <div class="endpoint">
            <strong>GET /api/echo?message=hello</strong> - Echo message
        </div>
        
        <p><strong>Server Status:</strong> ✅ Running on port ${PORT}</p>
    </div>
</body>
</html>
    `);
  }
  
  else if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    }));
  }
  
  else if (pathname === '/api/users') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, users }));
  }
  
  else if (pathname.startsWith('/api/users/')) {
    const id = parseInt(pathname.split('/')[3]);
    const user = users.find(u => u.id === id);
    
    if (user) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, user }));
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: 'User not found' }));
    }
  }
  
  else if (pathname === '/api/echo') {
    const message = query.message || 'No message';
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, echo: message }));
  }
  
  else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, error: 'Not found' }));
  }
});

server.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════════════════════════════════╗`);
  console.log(`║                                                              ║`);
  console.log(`║          🎯 Test Target Server - Running                     ║`);
  console.log(`║                                                              ║`);
  console.log(`╚══════════════════════════════════════════════════════════════╝\n`);
  console.log(`✅ Server running on: http://localhost:${PORT}`);
  console.log(`📊 Available endpoints:`);
  console.log(`   - GET  /`);
  console.log(`   - GET  /api/health`);
  console.log(`   - GET  /api/users`);
  console.log(`   - GET  /api/users/:id`);
  console.log(`   - GET  /api/echo?message=hello`);
  console.log(`\n🔍 Ready for security testing!\n`);
});

