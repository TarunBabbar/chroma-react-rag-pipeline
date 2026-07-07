import { config } from '../config';
import { AppError } from '../types';

interface EmbedResponse {
  data: { embedding: number[] }[];
  model: string;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await fetch(`${config.openrouterBaseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.openrouterApiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/text-embedding-3-small',
        input: text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new AppError(
        `OpenRouter embedding failed: ${response.status} ${errorText}`,
        502,
        'EMBEDDING_ERROR'
      );
    }

    const data = (await response.json()) as EmbedResponse;
    return data.data[0].embedding;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      `Cannot connect to OpenRouter for embeddings. Is the API key valid?`,
      502,
      'EMBEDDING_CONNECTION_ERROR'
    );
  }
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const BATCH_SIZE = 20;
  const embeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const response = await fetch(`${config.openrouterBaseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.openrouterApiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/text-embedding-3-small',
        input: batch,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new AppError(
        `OpenRouter embedding batch failed: ${response.status} ${errorText}`,
        502,
        'EMBEDDING_ERROR'
      );
    }

    const data = (await response.json()) as EmbedResponse;
    embeddings.push(...data.data.map((d) => d.embedding));
  }

  return embeddings;
}

export async function checkOllamaHealth(): Promise<boolean> {
  // Embeddings now use OpenRouter, just check API key exists
  return !!config.openrouterApiKey;
}
