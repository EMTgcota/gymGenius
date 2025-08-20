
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
import { Card } from './ui/card';
import { Loader2, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Input } from './ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Routine } from '@/lib/types';
import WorkoutDisplay from './workout-display';
import { generateWeeklyWorkoutPlan } from '@/ai/flows/generate-weekly-workout-plan';
import { Textarea } from './ui/textarea';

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

interface DailyRoutineData {
  focus: string;
  routine: Routine | null;
}

export default function WeeklyPlanCreator() {
  const { t, language } = useLanguage();
  const { isLoggedIn } = useAuth();
  const { toast } = useToast();
  const [numDays, setNumDays] = React.useState<number | null>(null);
  const [weekdays, setWeekdays] = React.useState<string[]>([]);
  const [dailyData, setDailyData] = React.useState<{ [key: string]: DailyRoutineData }>({});
  const [personalLimitations, setPersonalLimitations] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  const weekdaysInSelectedLanguage = React.useMemo(() => allWeekdays[language] || allWeekdays.en, [language]);

  const handleDayChange = (value: string) => {
    const days = parseInt(value, 10);
    setNumDays(days);
    const newWeekdays = weekdaysInSelectedLanguage.slice(0, days);
    setWeekdays(newWeekdays);
    
    const newDailyData: { [key: string]: DailyRoutineData } = {};
    newWeekdays.forEach(day => {
      newDailyData[day] = { focus: '', routine: null };
    });
    setDailyData(newDailyData);
  };

  React.useEffect(() => {
    if(numDays !== null) {
      const newWeekdays = weekdaysInSelectedLanguage.slice(0, numDays);
      setWeekdays(newWeekdays);

      const oldData = {...dailyData};
      const newDailyData: { [key:string]: DailyRoutineData } = {};

      const oldLanguageWeekdays = allWeekdays[language === 'en' ? 'es' : 'en'];

      newWeekdays.forEach((day, index) => {
          const oldDayKey = oldLanguageWeekdays[index];
          if(oldData[oldDayKey]) {
            newDailyData[day] = oldData[oldDayKey];
          } else {
            newDailyData[day] = { focus: '', routine: null };
          }
      });
      setDailyData(newDailyData);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleFocusChange = (day: string, value: string) => {
    setDailyData(prev => ({
      ...prev,
      [day]: { ...prev[day], focus: value },
    }));
  };

  const removeDay = (dayToRemove: string) => {
    const fullWeek = allWeekdays[language] || allWeekdays.en;
    
    let currentDays = weekdays.filter(day => day !== dayToRemove);

    const lastDayInList = currentDays[currentDays.length - 1] || dayToRemove;
    const lastDayIndex = fullWeek.indexOf(lastDayInList);
    
    let nextDayIndex = (lastDayIndex + 1) % fullWeek.length;
    let nextAvailableDay = fullWeek[nextDayIndex];

    while(currentDays.includes(nextAvailableDay) && currentDays.length < fullWeek.length) {
      nextDayIndex = (nextDayIndex + 1) % fullWeek.length;
      nextAvailableDay = fullWeek[nextDayIndex];
    }
    
    if (currentDays.length < (numDays || 0) && !currentDays.includes(nextAvailableDay)) {
       currentDays.push(nextAvailableDay);
    }

    currentDays.sort((a, b) => fullWeek.indexOf(a) - fullWeek.indexOf(b));
    setWeekdays(currentDays);

    setDailyData(prev => {
        const newState = {...prev};
        delete newState[dayToRemove];
        if (!newState[nextAvailableDay]) {
          newState[nextAvailableDay] = { focus: '', routine: null };
        }
        return newState;
    });
  };

  const handleGeneratePlan = async () => {
    const daysToGenerate = weekdays.map(day => ({
        day,
        focus: dailyData[day]?.focus || ''
    })).filter(d => d.focus);

    if (daysToGenerate.length === 0) {
      toast({
        variant: 'destructive',
        title: t('toast_error_title'),
        description: t('toast_muscle_group_required'),
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await generateWeeklyWorkoutPlan({
        days: daysToGenerate,
        personalLimitations,
      });

      const newDailyData = {...dailyData};
      Object.keys(result.plan).forEach(day => {
        if (newDailyData[day]) {
            newDailyData[day].routine = result.plan[day];
        }
      });
      setDailyData(newDailyData);

    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: t('error_title'),
        description: e.message || t('error_generate_routine'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReplaceExercise = (day: string, exerciseName: string) => {
    console.log(`Replace exercise ${exerciseName} for ${day}`);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="days-select"
            className="block text-lg font-medium mb-2"
          >
            {t('weekly_plan_select_days')}
          </label>
          <Select onValueChange={handleDayChange} value={numDays ? String(numDays) : ''}>
            <SelectTrigger id="days-select" className="w-full">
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
        <div>
            <label htmlFor="personal-limitations-weekly" className="block text-lg font-medium mb-2">
                {t('form_personal_limitations_label')}
            </label>
            <Textarea
                id="personal-limitations-weekly"
                placeholder={t('form_personal_limitations_placeholder')}
                className="resize-none"
                value={personalLimitations}
                onChange={(e) => setPersonalLimitations(e.target.value)}
            />
        </div>
      </div>

      {numDays !== null && weekdays.length > 0 && (
        <>
          <Accordion type="multiple" className="w-full space-y-4">
            {weekdays.map(day => (
              <AccordionItem value={day} key={day} asChild>
                <Card>
                  <div className="flex items-center justify-between p-6">
                    <AccordionTrigger className="text-xl font-headline hover:no-underline flex-1">
                      {day}
                    </AccordionTrigger>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeDay(day);
                      }}
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 ml-4"
                      aria-label={`Remove ${day}`}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                  <AccordionContent className="p-6 pt-0 space-y-4">
                    <Input 
                        placeholder={t('weekly_plan_muscle_placeholder')}
                        value={dailyData[day]?.focus || ''}
                        onChange={e => handleFocusChange(day, e.target.value)}
                        className="flex-grow"
                    />
                    {dailyData[day]?.routine && (
                         <div className="mt-4">
                            <WorkoutDisplay
                                routine={dailyData[day].routine!}
                                onReplace={(exerciseName) => handleReplaceExercise(day, exerciseName)}
                                isReplacing={null} // Replace functionality not implemented for weekly view yet
                            />
                        </div>
                    )}
                  </AccordionContent>
                </Card>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="flex flex-col items-center justify-center gap-4 mt-8">
            <Button size="lg" onClick={handleGeneratePlan} disabled={isLoading}>
                {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t('button_generating')}
                    </>
                ) : (
                    t('button_generate_routine')
                )}
            </Button>
            <Button size="lg" disabled={!isLoggedIn}>
              {t('button_save_weekly_plan')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
