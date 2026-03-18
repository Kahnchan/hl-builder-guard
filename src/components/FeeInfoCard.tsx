'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUserFees } from '@/hooks/useUserFees';
import type { ApprovedBuilder } from '@/types';

interface FeeInfoCardProps {
  address: string | undefined;
  builders: ApprovedBuilder[];
}

function pct(rate: number) {
  return `${(rate * 100).toFixed(4)}%`;
}

function usd(rate: number) {
  const val = rate * 1_000_000;
  return `$${val % 1 === 0 ? val.toFixed(0) : val.toFixed(2)}`;
}

function Divider() {
  return <div className="border-t border-border/50" />;
}

function RateRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`text-sm font-medium tabular-nums ${highlight ? 'text-emerald-400' : ''}`}>
        {value}
      </span>
    </div>
  );
}

export function FeeInfoCard({ address, builders }: FeeInfoCardProps) {
  const t = useTranslations('feeCard');
  const { data: fees, isLoading } = useUserFees(address);

  const maxBuilderFee = builders.length > 0
    ? Math.max(...builders.map((b) => b.usageFee ?? 0))
    : 0;

  const hlTaker = fees?.takerRate ?? 0.00045;
  const hlMaker = fees?.makerRate ?? 0.00015;
  const totalTaker = hlTaker + maxBuilderFee;
  const totalMaker = hlMaker + maxBuilderFee;
  const hasBuilder = maxBuilderFee > 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{t('title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-0">

        {/* Base rates */}
        <RateRow label={t('hlTaker')} value={isLoading ? '—' : pct(hlTaker)} />
        <RateRow label={t('hlMaker')} value={isLoading ? '—' : pct(hlMaker)} />

        <Divider />

        {/* Unified formula + totals + per-million block */}
        <div className="my-3 rounded-lg bg-muted/40 divide-y divide-border/40 text-xs font-mono overflow-hidden">

          {/* Formula rows */}
          <div className="px-3 py-2.5 space-y-1.5">
            <p className="text-muted-foreground font-sans font-medium mb-2">
              {t('formula')}
              {hasBuilder && (
                <span className="font-normal text-muted-foreground/70 ml-1">
                  ({t('formulaWithBuilder')})
                </span>
              )}
            </p>
            {hasBuilder ? (
              <>
                <div className="flex justify-between">
                  <span>
                    <span className="text-muted-foreground">{t('totalTaker')} = </span>
                    {pct(hlTaker)}
                    <span className="text-muted-foreground"> + {pct(maxBuilderFee)}</span>
                  </span>
                  <span className="font-semibold text-emerald-400">{pct(totalTaker)}</span>
                </div>
                <div className="flex justify-between">
                  <span>
                    <span className="text-muted-foreground">{t('totalMaker')} = </span>
                    {pct(hlMaker)}
                    <span className="text-muted-foreground"> + {pct(maxBuilderFee)}</span>
                  </span>
                  <span className="font-semibold text-emerald-400">{pct(totalMaker)}</span>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="text-muted-foreground">{t('totalTaker')} = </span>
                  <span>{pct(hlTaker)}</span>
                  <span className="text-muted-foreground"> + Builder Fee</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('totalMaker')} = </span>
                  <span>{pct(hlMaker)}</span>
                  <span className="text-muted-foreground"> + Builder Fee</span>
                </div>
              </>
            )}
          </div>

          {/* Per $1M row */}
          {!isLoading && (
            <div className="px-3 py-2.5 font-sans text-muted-foreground leading-relaxed">
              {hasBuilder
                ? t('perMillionWithBuilder', {
                    taker: usd(totalTaker),
                    maker: usd(totalMaker),
                  })
                : t('perMillion', {
                    taker: usd(hlTaker),
                    maker: usd(hlMaker),
                  })}
            </div>
          )}
        </div>

        <Divider />

        {/* Explanation */}
        <p className="text-xs text-muted-foreground pt-3 pb-1 leading-relaxed">
          {t('explanation')}
        </p>
      </CardContent>
    </Card>
  );
}
