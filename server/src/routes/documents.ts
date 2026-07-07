import { Router, Request, Response } from 'express';
import { getDocumentList, getCollectionStats, checkChromaHealth, checkOllamaHealth } from '../services';
import { eventBus } from '../services/eventBus';

const router = Router();

router.get('/health', async (_req: Request, res: Response) => {
  const [chromaConnected] = await Promise.all([
    checkChromaHealth(),
  ]);
  res.json({ status: 'ok', chromaConnected });
});

router.get('/documents', async (_req: Request, res: Response) => {
  const docs = await getDocumentList();
  res.json(docs);
});

router.get('/stats', async (_req: Request, res: Response) => {
  const stats = await getCollectionStats();
  res.json({ totalDocuments: stats.totalDocuments, totalChunks: stats.totalChunks, status: 'ready' });
});

router.get('/events/ingestion', (req: Request, res: Response) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': '*',
  });

  // Send initial connection event
  res.write(`event: connected\ndata: {"message":"Connected to ingestion stream"}\n\n`);

  eventBus.addClient(res);

  // Keep-alive every 30s
  const keepAlive = setInterval(() => {
    res.write(`:keepalive\n\n`);
  }, 30000);

  req.on('close', () => {
    clearInterval(keepAlive);
  });
});

export default router;
