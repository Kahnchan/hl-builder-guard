import { hexToSignature } from 'viem';

const HL_EXCHANGE = 'https://api-ui.hyperliquid.xyz/exchange';

export const eip712Types = {
  'HyperliquidTransaction:ApproveBuilderFee': [
    { name: 'hyperliquidChain', type: 'string' },
    { name: 'maxFeeRate', type: 'string' },
    { name: 'builder', type: 'address' },
    { name: 'nonce', type: 'uint64' },
  ],
} as const;

export function buildEip712Domain(chainId: number) {
  return {
    name: 'HyperliquidSignTransaction',
    version: '1',
    chainId,
    verifyingContract: '0x0000000000000000000000000000000000000000' as `0x${string}`,
  } as const;
}

// Maps wallet chainId to the signatureChainId string Hyperliquid expects
function toSignatureChainId(chainId: number): string {
  return `0x${chainId.toString(16)}`;
}

export function buildRevokeMessage(builderAddress: string, nonce: number) {
  return {
    hyperliquidChain: 'Mainnet',
    maxFeeRate: '0%',
    builder: builderAddress as `0x${string}`,
    nonce: BigInt(nonce),
  };
}

export async function submitRevokeToHL(
  signature: `0x${string}`,
  builderAddress: string,
  nonce: number,
  chainId: number,
) {
  const { r, s, v } = hexToSignature(signature);

  const payload = {
    action: {
      type: 'approveBuilderFee',
      hyperliquidChain: 'Mainnet',
      signatureChainId: toSignatureChainId(chainId),
      maxFeeRate: '0%',
      builder: builderAddress,
      nonce,
    },
    nonce,
    signature: { r, s, v: Number(v) },
  };

  console.log('[HL Exchange] payload:', JSON.stringify(payload, null, 2));

  const res = await fetch(HL_EXCHANGE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  console.log('[HL Exchange] response:', res.status, text);

  if (!res.ok) {
    throw new Error(`Exchange API ${res.status}: ${text}`);
  }

  let data: { status: string; response?: string };
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON response: ${text}`);
  }

  if (data.status !== 'ok') {
    throw new Error(data.response || `status: ${data.status}`);
  }

  return data;
}
