'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/context/language-context';
import { FileClock } from 'lucide-react';

export default function SavedRoutinesPage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight lg:text-5xl">
          {t('saved_routines_title')}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {t('saved_routines_subtitle')}
        </p>
      </div>
      <Card className="mt-8 text-center">
        <CardHeader>
          <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
            <FileClock className="h-12 w-12 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
            <CardTitle className="font-headline text-2xl">{t('coming_soon_title')}</CardTitle>
            <p className="text-muted-foreground mt-2">
                {t('coming_soon_saved_routines')}
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
