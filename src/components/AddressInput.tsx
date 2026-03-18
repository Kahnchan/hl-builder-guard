'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import { isAddress } from 'viem';

interface AddressInputProps {
  onQuery: (address: string) => void;
  queriedAddress: string;
  defaultValue?: string;
}

export function AddressInput({ onQuery, queriedAddress, defaultValue = '' }: AddressInputProps) {
  const t = useTranslations('addressInput');
  const { address: walletAddress } = useAccount();
  const [input, setInput] = useState(defaultValue);
  const [error, setError] = useState('');

  // Auto-fill when wallet connects
  useEffect(() => {
    if (walletAddress) {
      setInput(walletAddress);
      onQuery(walletAddress);
    }
  }, [walletAddress, onQuery]);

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
    (!walletAddress || queriedAddress.toLowerCase() !== walletAddress.toLowerCase());

  return (
    <div className="space-y-6">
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
        <Alert className="border-blue-500/30 bg-blue-500/10 text-blue-300 py-3">
          <Info className="h-4 w-4 text-blue-400" />
          <AlertDescription className="text-sm text-blue-300">{t('readOnlyHint')}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
