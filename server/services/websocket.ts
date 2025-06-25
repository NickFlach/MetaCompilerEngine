import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import { storage } from "../storage";

export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: number;
}

export class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients = new Set<WebSocket>();
  private updateInterval: NodeJS.Timeout | null = null;

  initialize(server: Server): void {
    this.wss = new WebSocketServer({ server, path: '/ws' });

    this.wss.on('connection', (ws: WebSocket) => {
      console.log('WebSocket client connected');
      this.clients.add(ws);

      ws.on('message', (message: Buffer) => {
        try {
          const data = JSON.parse(message.toString());
          this.handleMessage(ws, data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        console.log('WebSocket client disconnected');
        this.clients.delete(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });

      // Send initial data
      this.sendInitialData(ws);
    });

    // Start sending periodic updates
    this.startPeriodicUpdates();
  }

  private async handleMessage(ws: WebSocket, message: any): Promise<void> {
    switch (message.type) {
      case 'get_system_stats':
        const stats = await storage.getSystemStats();
        this.sendToClient(ws, { type: 'system_stats', data: stats });
        break;

      case 'get_recent_logs':
        const logs = await storage.getReasoningLogs(undefined, 10);
        this.sendToClient(ws, { type: 'recent_logs', data: logs });
        break;

      case 'get_dialogue':
        const dialogue = await storage.getAgentDialogue(undefined, 20);
        this.sendToClient(ws, { type: 'dialogue_messages', data: dialogue });
        break;

      default:
        console.log('Unknown message type:', message.type);
    }
  }

  private async sendInitialData(ws: WebSocket): Promise<void> {
    try {
      const [stats, logs, dialogue, testCases, safetyEvents] = await Promise.all([
        storage.getSystemStats(),
        storage.getReasoningLogs(undefined, 10),
        storage.getAgentDialogue(undefined, 20),
        storage.getTestCases(),
        storage.getSafetyEvents(10)
      ]);

      this.sendToClient(ws, { type: 'initial_data', data: {
        stats,
        logs,
        dialogue,
        testCases: testCases.slice(0, 10),
        safetyEvents
      }});
    } catch (error) {
      console.error('Error sending initial data:', error);
    }
  }

  private startPeriodicUpdates(): void {
    this.updateInterval = setInterval(async () => {
      try {
        const stats = await storage.getSystemStats();
        this.broadcast({ type: 'system_stats_update', data: stats });

        const recentLogs = await storage.getReasoningLogs(undefined, 5);
        if (recentLogs.length > 0) {
          this.broadcast({ type: 'new_reasoning_logs', data: recentLogs });
        }

        const recentDialogue = await storage.getAgentDialogue(undefined, 5);
        if (recentDialogue.length > 0) {
          this.broadcast({ type: 'new_dialogue_messages', data: recentDialogue });
        }
      } catch (error) {
        console.error('Error sending periodic updates:', error);
      }
    }, 5000); // Every 5 seconds
  }

  private sendToClient(ws: WebSocket, message: WebSocketMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        ...message,
        timestamp: Date.now()
      }));
    }
  }

  broadcast(message: Omit<WebSocketMessage, 'timestamp'>): void {
    const messageWithTimestamp: WebSocketMessage = {
      ...message,
      timestamp: Date.now()
    };

    this.clients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(messageWithTimestamp));
      }
    });
  }

  close(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }

    this.clients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    });

    if (this.wss) {
      this.wss.close();
    }
  }
}

export const webSocketService = new WebSocketService();
