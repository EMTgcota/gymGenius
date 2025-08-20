
'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLanguage } from '@/context/language-context';
import { Button } from './ui/button';
import { useAuth } from '@/hooks/use-auth';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Trash2 } from 'lucide-react';
import * as React from 'react';

const allWeekdays: { [key: string]: string[] } = {
  en: [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ],
  es: [
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
    'Domingo',
  ],
};

export default function WeeklyPlanCreator() {
  const { t, language } = useLanguage();
  const { isLoggedIn } = useAuth();
  const [numDays, setNumDays] = React.useState<number | null>(null);
  const [weekdays, setWeekdays] = React.useState<string[]>([]);

  const handleDayChange = (value: string) => {
    const days = parseInt(value, 10);
    setNumDays(days);
    setWeekdays(allWeekdays[language].slice(0, days));
  };

  const removeDay = (dayToRemove: string) => {
    setWeekdays(weekdays.filter(day => day !== dayToRemove));
  };

  return (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="days-select"
          className="block text-lg font-medium mb-2"
        >
          {t('weekly_plan_select_days')}
        </label>
        <Select onValueChange={handleDayChange}>
          <SelectTrigger id="days-select" className="w-full sm:w-[280px]">
            <SelectValue placeholder={t('weekly_plan_select_placeholder')} />
          </SelectTrigger>
          <SelectContent>
            {[...Array(7)].map((_, i) => (
              <SelectItem key={i + 1} value={String(i + 1)}>
                {t('weekly_plan_days', { count: i + 1 })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {numDays !== null && (
        <>
          <Accordion type="multiple" className="w-full space-y-4">
            {weekdays.map(day => (
              <AccordionItem value={day} key={day} asChild>
                <Card>
                  <AccordionTrigger className="p-6 text-xl font-headline hover:no-underline">
                    <div className="flex items-center justify-between w-full">
                      <span>{day}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeDay(day);
                        }}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        aria-label={`Remove ${day}`}
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="p-6 pt-0">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">{t('coming_soon_title')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{t('weekly_plan_coming_soon')}</p>
                        </CardContent>
                    </Card>
                  </AccordionContent>
                </Card>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="flex justify-center mt-8">
            <Button size="lg" disabled={!isLoggedIn}>
              {t('button_save_routine')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
