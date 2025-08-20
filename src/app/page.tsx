'use client';

import RoutineCreator from '@/components/routine-creator';
import { useLanguage } from '@/context/language-context';

export default function Home() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight lg:text-5xl">
          {t('home_title')}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {t('home_subtitle')}
        </p>
      </div>
      <RoutineCreator />
    </div>
  );
}
