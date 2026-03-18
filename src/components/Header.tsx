'use client';

import { ConnectButton } from '@/components/ConnectButton';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function Header({ locale, onQueryMyAddress }: { locale: string; onQueryMyAddress?: (address: string) => void }) {
  const t = useTranslations('header');
  const router = useRouter();
  const pathname = usePathname();

  function toggleLocale() {
    const newLocale = locale === 'en' ? 'zh' : 'en';
    // Replace the locale prefix in the current path
    const newPath = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPath);
  }

  return (
    <header className="border-b border-border">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight">{t('title')}</h1>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLocale}
            className="text-xs"
          >
            {t('langSwitch')}
          </Button>
          <ConnectButton onQueryMyAddress={onQueryMyAddress} />
        </div>
      </div>
    </header>
  );
}
