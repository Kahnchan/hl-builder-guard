'use client';

import { useQuery } from '@tanstack/react-query';

export interface UserFees {
  takerRate: number;  // perps taker (cross)
  makerRate: number;  // perps maker (add)
  spotTakerRate: number;
  spotMakerRate: number;
  referralDiscount: number;
}

async function fetchUserFees(address: string): Promise<UserFees> {
  const res = await fetch('https://api-ui.hyperliquid.xyz/info', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'userFees', user: address.toLowerCase() }),
  });
  if (!res.ok) throw new Error('Failed to fetch fee data');
  const data = await res.json();
  return {
    takerRate: parseFloat(data.userCrossRate),
    makerRate: parseFloat(data.userAddRate),
    spotTakerRate: parseFloat(data.userSpotCrossRate),
    spotMakerRate: parseFloat(data.userSpotAddRate),
    referralDiscount: parseFloat(data.activeReferralDiscount ?? '0'),
  };
}

export function useUserFees(address: string | undefined) {
  return useQuery<UserFees>({
    queryKey: ['userFees', address?.toLowerCase()],
    queryFn: () => fetchUserFees(address!),
    enabled: Boolean(address),
    staleTime: 60_000,
  });
}
