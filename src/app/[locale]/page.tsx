'use client';

import { useState, use } from 'react';
import { useTranslations } from 'next-intl';
import { Header } from '@/components/Header';
import { AddressInput } from '@/components/AddressInput';
import { BuilderTable } from '@/components/BuilderTable';
import { useApprovedBuilders } from '@/hooks/useApprovedBuilders';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FeeInfoCard } from '@/components/FeeInfoCard';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function HomePage({ params }: PageProps) {
  const { locale } = use(params);
  const t = useTranslations('app');
  const tCard = useTranslations('card');
  const [queriedAddress, setQueriedAddress] = useState('0xB4bb0796919c1305a698E80766f77c62f4fceA24');

  const { data: builders = [], isLoading, isError } = useApprovedBuilders(
    queriedAddress || undefined
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header locale={locale} onQueryMyAddress={setQueriedAddress} />
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold mb-1">{t('title')}</h2>
          <p className="text-muted-foreground text-sm">{t('description')}</p>
        </div>

        <AddressInput onQuery={setQueriedAddress} queriedAddress={queriedAddress} defaultValue={queriedAddress} />

        {queriedAddress && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{tCard('title')}</CardTitle>
              <CardDescription className="font-mono text-xs">{queriedAddress}</CardDescription>
            </CardHeader>
            <CardContent>
              <BuilderTable
                builders={builders}
                isLoading={isLoading}
                isError={isError}
                queriedAddress={queriedAddress}
              />
            </CardContent>
          </Card>
        )}

        {queriedAddress && (
          <FeeInfoCard address={queriedAddress} builders={builders} />
        )}
      </main>
    </div>
  );
}
