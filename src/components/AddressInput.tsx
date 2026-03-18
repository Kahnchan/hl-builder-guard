'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { isAddress } from 'viem';

interface AddressInputProps {
  onQuery: (address: string) => void;
  queriedAddress: string;
}

export function AddressInput({ onQuery, queriedAddress }: AddressInputProps) {
  const t = useTranslations('addressInput');
  const { address: walletAddress } = useAccount();
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  // Auto-fill when wallet connects
  useEffect(() => {
    if (walletAddress) {
      setInput(walletAddress);
      onQuery(walletAddress);
    }
  }, [walletAddress]);

  function handleQuery() {
    const trimmed = input.trim();
    if (!isAddress(trimmed)) {
      setError(t('invalidAddress'));
      return;
    }
    setError('');
    onQuery(trimmed);
  }

  const isReadOnly =
    Boolean(queriedAddress) &&
    Boolean(walletAddress) &&
    queriedAddress.toLowerCase() !== walletAddress!.toLowerCase();

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          placeholder={t('placeholder')}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError('');
          }}
          onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
          className="font-mono text-sm"
        />
        <Button onClick={handleQuery}>{t('queryButton')}</Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {isReadOnly && (
        <p className="text-sm text-muted-foreground">{t('readOnlyHint')}</p>
      )}
    </div>
  );
}
