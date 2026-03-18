'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAccount } from 'wagmi';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RemoveDialog } from './RemoveDialog';
import type { ApprovedBuilder } from '@/types';

interface BuilderTableProps {
  builders: ApprovedBuilder[];
  isLoading: boolean;
  isError: boolean;
  queriedAddress: string;
}

function formatFeeRate(fee: number | undefined): string {
  if (fee == null) return 'N/A';
  return `${(fee * 100).toFixed(4)}%`;
}

export function BuilderTable({ builders, isLoading, isError, queriedAddress }: BuilderTableProps) {
  const t = useTranslations('table');
  const { address: walletAddress } = useAccount();
  const [selectedBuilder, setSelectedBuilder] = useState<ApprovedBuilder | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const canRemove =
    Boolean(walletAddress) &&
    Boolean(queriedAddress) &&
    walletAddress?.toLowerCase() === queriedAddress.toLowerCase();

  if (isLoading) {
    return <p className="text-center text-muted-foreground py-8">{t('loading')}</p>;
  }

  if (isError) {
    return <p className="text-center text-destructive py-8">{t('error')}</p>;
  }

  if (builders.length === 0) {
    return <p className="text-center text-muted-foreground py-8">{t('noData')}</p>;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('builderAddress')}</TableHead>
            <TableHead>{t('name')}</TableHead>
            <TableHead>{t('feeRate')}</TableHead>
            {canRemove && <TableHead className="text-right">{t('action')}</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {builders.map((builder) => (
            <TableRow key={builder.address}>
              <TableCell className="font-mono text-sm break-all">
                {builder.address}
              </TableCell>
              <TableCell>
                {builder.refCode ? (
                  <Badge variant="outline">{builder.refCode}</Badge>
                ) : (
                  <Badge variant="secondary">{t('unknown')}</Badge>
                )}
              </TableCell>
              <TableCell>{formatFeeRate(builder.usageFee)}</TableCell>
              {canRemove && (
                <TableCell className="text-right">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setSelectedBuilder(builder);
                      setDialogOpen(true);
                    }}
                  >
                    {t('remove')}
                  </Button>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <RemoveDialog
        builder={selectedBuilder}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}
