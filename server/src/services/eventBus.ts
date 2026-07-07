import { EventEmitter } from 'events';
import { IngestEvent } from '../types';

class IngestionEventBus extends EventEmitter {
  private clients: Set<import('http').ServerResponse> = new Set();

  addClient(res: import('http').ServerResponse): void {
    this.clients.add(res);
    res.on('close', () => this.clients.delete(res));
  }

  emitIngestEvent(event: IngestEvent): void {
    const data = JSON.stringify(event);
    for (const client of this.clients) {
      client.write(`event: ${event.stage}\n`);
      client.write(`data: ${data}\n\n`);
    }
    this.emit('ingestion-event', event);
  }

  broadcast(eventType: string, data: unknown): void {
    const payload = JSON.stringify(data);
    for (const client of this.clients) {
      client.write(`event: ${eventType}\n`);
      client.write(`data: ${payload}\n\n`);
    }
  }
}

export const eventBus = new IngestionEventBus();
