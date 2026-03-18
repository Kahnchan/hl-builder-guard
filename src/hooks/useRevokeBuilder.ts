'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignTypedData, useAccount } from 'wagmi';
import { buildEip712Domain, eip712Types, buildRevokeMessage, submitRevokeToHL } from '@/lib/eip712';

export function useRevokeBuilder() {
  const queryClient = useQueryClient();
  const { signTypedDataAsync } = useSignTypedData();
  const { chainId } = useAccount();

  return useMutation({
    mutationFn: async (builderAddress: string) => {
      if (!chainId) throw new Error('Wallet not connected');

      const nonce = Date.now();
      const domain = buildEip712Domain(chainId);
      const message = buildRevokeMessage(builderAddress, nonce);

      console.log('[RevokeBuilder] signing with chainId:', chainId);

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
