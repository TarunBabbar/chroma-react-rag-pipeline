import { useMutation } from '@tanstack/react-query';
import { api } from '../services/api';
import type { QueryResult } from '../types';

export function useRagQuery() {
  return useMutation<QueryResult, Error, string>({
    mutationFn: (question: string) =>
      api.post<QueryResult>('/query', { question }),
  });
}
