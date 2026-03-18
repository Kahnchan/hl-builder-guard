import type { ApprovedBuilder } from '@/types';
import builderNamesData from './builderNames.json';

const HL_API = 'https://api-ui.hyperliquid.xyz';

// Static address → name map from builderNames.json
const BUILDER_NAME_MAP = new Map<string, string>(
  (builderNamesData as { address: string; name: string }[]).map((b) => [
    b.address.toLowerCase(),
    b.name,
  ])
);

export async function getApprovedBuilders(address: string): Promise<string[]> {
  const res = await fetch(`${HL_API}/info`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'approvedBuilders',
      user: address.toLowerCase(),
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch approved builders: ${res.status}`);
  }

  const data = await res.json();
  if (Array.isArray(data)) {
    return data.map((item: string) => item.toLowerCase());
  }
  return [];
}

// Returns the max fee rate (in basis points) for a specific user+builder pair
async function getMaxBuilderFee(user: string, builder: string): Promise<number | undefined> {
  try {
    const res = await fetch(`${HL_API}/info`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'maxBuilderFee',
        user: user.toLowerCase(),
        builder: builder.toLowerCase(),
      }),
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    return typeof data === 'number' ? data : undefined;
  } catch {
    return undefined;
  }
}

// Fallback: get name from on-chain referral refCode
async function getBuilderNameFallback(builder: string): Promise<string | undefined> {
  try {
    const res = await fetch(`${HL_API}/info`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'referral', user: builder.toLowerCase() }),
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    const code = data?.referrerState?.data?.code;
    return typeof code === 'string' && code ? code : undefined;
  } catch {
    return undefined;
  }
}

// Fetches all builder details: addresses + fee rates + names in parallel
export async function getApprovedBuildersWithFees(userAddress: string): Promise<ApprovedBuilder[]> {
  const addresses = await getApprovedBuilders(userAddress);
  if (addresses.length === 0) return [];

  // Addresses not in static list → need fallback
  const needFallback = addresses.filter((addr) => !BUILDER_NAME_MAP.has(addr));

  const [feeResults, fallbackNames] = await Promise.all([
    Promise.all(addresses.map((builder) => getMaxBuilderFee(userAddress, builder))),
    Promise.all(needFallback.map(getBuilderNameFallback)),
  ]);

  const fallbackMap = new Map<string, string | undefined>(
    needFallback.map((addr, i) => [addr, fallbackNames[i]])
  );

  return addresses.map((address, i) => ({
    address,
    refCode: BUILDER_NAME_MAP.get(address) ?? fallbackMap.get(address),
    // Convert basis points to decimal (20 bp = 0.0002 = 0.02%)
    usageFee: feeResults[i] != null ? feeResults[i]! / 10000 : undefined,
  }));
}
