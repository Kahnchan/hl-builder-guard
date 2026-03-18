'use client';

import { useState } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

function truncate(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

interface ConnectButtonProps {
  onQueryMyAddress?: (address: string) => void;
}

export function ConnectButton({ onQueryMyAddress }: ConnectButtonProps) {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const t = useTranslations('wallet');
  const [open, setOpen] = useState(false);

  if (isConnected && address) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger>
          <Button variant="outline" size="sm" className="font-mono text-xs">
            {truncate(address)}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-48 p-1" align="end">
          <button
            className="w-full text-left px-3 py-2 text-sm rounded hover:bg-accent transition-colors"
            onClick={() => {
              onQueryMyAddress?.(address);
              setOpen(false);
            }}
          >
            {t('queryMine')}
          </button>
          <button
            className="w-full text-left px-3 py-2 text-sm rounded hover:bg-accent text-destructive transition-colors"
            onClick={() => {
              disconnect();
              setOpen(false);
            }}
          >
            {t('disconnect')}
          </button>
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Button
      size="sm"
      onClick={() => connect({ connector: connectors[0] })}
      disabled={isPending || connectors.length === 0}
    >
      {isPending ? t('connecting') : t('connect')}
    </Button>
  );
}
