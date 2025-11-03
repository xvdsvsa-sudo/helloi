import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { registerApiRoutes } from "./routes/index";

// Store SSE clients
const sseClients = new Set<any>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication middleware
  setupAuth(app);

  // Register all API routes
  registerApiRoutes(app);

  // Setup Server-Sent Events endpoint for real-time updates
  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Send initial connection message
    res.write('data: {"type":"connected","message":"SSE connection established"}\n\n');

    // Add client to set
    sseClients.add(res);
    console.log('SSE client connected. Total clients:', sseClients.size);

    // Send heartbeat every 30 seconds to keep connection alive
    const heartbeat = setInterval(() => {
      res.write('data: {"type":"heartbeat"}\n\n');
    }, 30000);

    // Remove client on disconnect
    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
      console.log('SSE client disconnected. Total clients:', sseClients.size);
    });
  });

  // Create HTTP server
  const httpServer = createServer(app);

  return httpServer;
}

// Helper function to broadcast messages to all SSE clients
export function broadcastSSE(data: any) {
  const message = `data: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach(client => {
    try {
      client.write(message);
    } catch (error) {
      console.error('Error broadcasting to SSE client:', error);
      sseClients.delete(client);
    }
  });
}
