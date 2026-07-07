import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import type { AppStats } from '../types';

export function useStats() {
  return useQuery<AppStats>({
    queryKey: ['stats'],
    queryFn: () => api.get<AppStats>('/stats'),
    refetchInterval: 5000,
  });
}
