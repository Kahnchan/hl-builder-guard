'use client';

import { useQuery } from '@tanstack/react-query';
import { getApprovedBuildersWithFees } from '@/lib/hyperliquid';
import type { ApprovedBuilder } from '@/types';

export function useApprovedBuilders(address: string | undefined) {
  return useQuery<ApprovedBuilder[]>({
    queryKey: ['approvedBuilders', address?.toLowerCase()],
    queryFn: () => getApprovedBuildersWithFees(address!),
    enabled: Boolean(address),
    staleTime: 30_000,
  });
}
