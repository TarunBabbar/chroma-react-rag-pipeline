import { Router, Request, Response } from 'express';
import { generateEmbedding, searchChunks, generateAnswer } from '../services';
import { AppError } from '../types';
import { config } from '../config';

const router = Router();

router.post('/query', async (req: Request, res: Response) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      res.status(422).json({ error: { message: 'Question is required', code: 'VALIDATION_ERROR' } });
      return;
    }

    const startTime = Date.now();

    // Step 1: Generate query embedding
    const queryEmbedding = await generateEmbedding(question.trim());

    // Step 2: Search ChromaDB for top-4 chunks
    const chunks = await searchChunks(queryEmbedding, 4);

    // Step 3: Build context from chunks
    const contextSent = chunks
      .map(
        (c, i) =>
          `[Source: ${c.documentName}, Page ${c.pageNumber}, Chunk ${c.chunkIndex}] (Relevance: ${(c.score * 100).toFixed(1)}%)\n${c.text}`
      )
      .join('\n\n---\n\n');

    // Step 4: Generate answer from LLM
    const llmResponse = await generateAnswer(question, contextSent);

    const latencyMs = Date.now() - startTime;

    res.json({
      answer: llmResponse.content,
      model: config.openrouterModel,
      chunks,
      latencyMs,
      tokensUsed: llmResponse.tokensUsed,
      contextSent,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[Query] Error:', message);
    res.status(502).json({ error: { message, code: 'QUERY_ERROR' } });
  }
});

export default router;
