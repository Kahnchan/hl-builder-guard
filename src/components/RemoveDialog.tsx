'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useRevokeBuilder } from '@/hooks/useRevokeBuilder';
import type { ApprovedBuilder } from '@/types';

interface RemoveDialogProps {
  builder: ApprovedBuilder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RemoveDialog({ builder, open, onOpenChange }: RemoveDialogProps) {
  const t = useTranslations('dialog');
  const tToast = useTranslations('toast');
  const { mutateAsync, isPending } = useRevokeBuilder();

  async function handleConfirm() {
    if (!builder) return;
    try {
      await mutateAsync(builder.address);
      toast.success(tToast('removeSuccess'));
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('[RemoveDialog] error:', message);
      if (message.toLowerCase().includes('user rejected') || message.toLowerCase().includes('denied')) {
        toast.error(tToast('signError'));
      } else {
        toast.error(message, { description: tToast('removeError') });
      }
    }
  }

  if (!builder) return null;

  const feeDisplay =
    builder.usageFee != null ? `${(builder.usageFee * 100).toFixed(4)}%` : 'N/A';

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('title')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('description')}
          </AlertDialogDescription>
          <div className="mt-4 w-full rounded-lg bg-muted/50 text-sm">
            <div className="px-4 pt-4 pb-3 border-b border-border/60">
              <p className="text-xs text-muted-foreground mb-1.5">{t('builderLabel')}</p>
              <p className="font-mono text-xs break-all text-foreground">{builder.address}</p>
            </div>
            {builder.refCode && (
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
                <span className="text-muted-foreground">{t('nameLabel')}</span>
                <span className="font-medium">{builder.refCode}</span>
              </div>
            )}
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-muted-foreground">{t('feeLabel')}</span>
              <span className="font-medium tabular-nums">{feeDisplay}</span>
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{t('cancel')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleConfirm();
            }}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? t('signing') : t('confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
