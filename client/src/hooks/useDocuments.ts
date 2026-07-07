import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import type { DocumentInfo } from '../types';

export function useDocuments() {
  return useQuery<DocumentInfo[]>({
    queryKey: ['documents'],
    queryFn: () => api.get<DocumentInfo[]>('/documents'),
    refetchInterval: 5000,
  });
}
