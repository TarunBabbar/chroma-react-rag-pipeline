import OpenAI from 'openai';
import { config } from '../config';
import { AppError } from '../types';

let openai: OpenAI | null = null;

function getClient(): OpenAI {
  if (!openai) {
    if (!config.openrouterApiKey) {
      throw new AppError(
        'OPENROUTER_API_KEY is not configured. Set it in server/.env',
        502,
        'LLM_CONFIG_ERROR'
      );
    }
    openai = new OpenAI({
      baseURL: config.openrouterBaseUrl,
      apiKey: config.openrouterApiKey,
    });
  }
  return openai;
}

export interface LLMResponse {
  content: string;
  tokensUsed: number;
}

export async function generateAnswer(
  question: string,
  context: string
): Promise<LLMResponse> {
  const client = getClient();

  const systemPrompt = `You are a RAG (Retrieval-Augmented Generation) assistant. Answer the user's question based solely on the provided context. If the context doesn't contain enough information to answer the question, say so clearly. Cite specific parts of the context when possible.`;

  const userPrompt = `Context from retrieved documents:
---BEGIN CONTEXT---
${context}
---END CONTEXT---

Question: ${question}

Answer based on the context above. If the context is not relevant to the question, say so.`;

  try {
    const completion = await client.chat.completions.create({
      model: config.openrouterModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: config.maxTokens,
      temperature: 0.3,
    });

    if (!completion.choices || completion.choices.length === 0) {
      const errBody = (completion as unknown as { error?: { message: string } }).error;
      throw new AppError(
        `LLM returned empty choices: ${errBody?.message || 'unknown error'}`,
        502,
        'LLM_EMPTY_RESPONSE'
      );
    }

    const choice = completion.choices[0];
    return {
      content: choice?.message?.content || 'No response generated.',
      tokensUsed: completion.usage?.total_tokens || 0,
    };
  } catch (err: unknown) {
    const error = err as { status?: number; message?: string };
    if (error.status === 401) {
      throw new AppError(
        'Invalid OpenRouter API key. Check your OPENROUTER_API_KEY in server/.env',
        502,
        'LLM_AUTH_ERROR'
      );
    }
    throw new AppError(
      `LLM request failed: ${error.message || 'Unknown error'}`,
      502,
      'LLM_ERROR'
    );
  }
}
