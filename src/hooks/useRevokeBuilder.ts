'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignTypedData } from 'wagmi';
import { buildEip712Domain, eip712Types, buildRevokeMessage, submitRevokeToHL } from '@/lib/eip712';

async function getWalletChainId(): Promise<number> {
  // Read chainId directly from the provider to avoid wagmi connector.getChainId() issues
  const ethereum = (window as { ethereum?: { request: (args: { method: string }) => Promise<string> } }).ethereum;
  if (ethereum) {
    const hex = await ethereum.request({ method: 'eth_chainId' });
    return parseInt(hex, 16);
  }
  return 1; // fallback to mainnet
}

export function useRevokeBuilder() {
  const queryClient = useQueryClient();
  const { signTypedDataAsync } = useSignTypedData();

  return useMutation({
    mutationFn: async (builderAddress: string) => {
      const chainId = await getWalletChainId();
      const nonce = Date.now();
      const domain = buildEip712Domain(chainId);
      const message = buildRevokeMessage(builderAddress, nonce);

      const signature = await signTypedDataAsync({
        domain,
        types: eip712Types,
        primaryType: 'HyperliquidTransaction:ApproveBuilderFee',
        message,
      });

      await submitRevokeToHL(signature, builderAddress, nonce, chainId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvedBuilders'] });
    },
  });
}
