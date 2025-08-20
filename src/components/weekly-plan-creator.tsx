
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
import { generateDailyWorkout } from '@/ai/flows/generate-daily-workout';
import { useToast } from '@/hooks/use-toast';
import type { Routine } from '@/lib/types';
import WorkoutDisplay from './workout-display';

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

interface DailyRoutine {
  focus: string;
  routine: Routine | null;
}

export default function WeeklyPlanCreator() {
  const { t, language } = useLanguage();
  const { isLoggedIn } = useAuth();
  const { toast } = useToast();
  const [numDays, setNumDays] = React.useState<number | null>(null);
  const [weekdays, setWeekdays] = React.useState<string[]>([]);
  const [dailyData, setDailyData] = React.useState<{ [key: string]: DailyRoutine }>({});
  const [isLoading, setIsLoading] = React.useState<string | null>(null);

  const handleDayChange = (value: string) => {
    const days = parseInt(value, 10);
    setNumDays(days);
    const newWeekdays = allWeekdays[language].slice(0, days);
    setWeekdays(newWeekdays);
    
    const newDailyData: { [key: string]: DailyRoutine } = {};
    newWeekdays.forEach(day => {
      newDailyData[day] = { focus: '', routine: null };
    });
    setDailyData(newDailyData);
  };

  const handleFocusChange = (day: string, value: string) => {
    setDailyData(prev => ({
      ...prev,
      [day]: { ...prev[day], focus: value },
    }));
  };

  const removeDay = (dayToRemove: string) => {
    setWeekdays(prev => prev.filter(day => day !== dayToRemove));
    setDailyData(prev => {
        const newState = {...prev};
        delete newState[dayToRemove];
        return newState;
    });
  };

  const handleGenerateRoutine = async (day: string) => {
    const focus = dailyData[day]?.focus;
    if (!focus) {
      toast({
        variant: 'destructive',
        title: t('toast_error_title'),
        description: t('toast_muscle_group_required'),
      });
      return;
    }

    setIsLoading(day);
    try {
      const result = await generateDailyWorkout({ workoutFocus: focus });
      setDailyData(prev => ({
        ...prev,
        [day]: { ...prev[day], routine: result },
      }));
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: t('error_title'),
        description: t('error_generate_routine'),
      });
    } finally {
      setIsLoading(null);
    }
  };

  const handleReplaceExercise = (day: string, exerciseName: string) => {
    // This function will be passed to WorkoutDisplay, but since we are not implementing
    // replacement in the weekly plan for now, it can be a no-op.
    console.log(`Replace exercise ${exerciseName} for ${day}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="days-select"
          className="block text-lg font-medium mb-2"
        >
          {t('weekly_plan_select_days')}
        </label>
        <Select onValueChange={handleDayChange} value={numDays ? String(numDays) : ''}>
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

      {numDays !== null && weekdays.length > 0 && (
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
                  <AccordionContent className="p-6 pt-0 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Input 
                            placeholder={t('weekly_plan_muscle_placeholder')}
                            value={dailyData[day]?.focus || ''}
                            onChange={e => handleFocusChange(day, e.target.value)}
                            className="flex-grow"
                        />
                        <Button 
                            onClick={() => handleGenerateRoutine(day)} 
                            disabled={isLoading === day}
                            className="w-full sm:w-auto"
                        >
                            {isLoading === day ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {t('button_generating')}
                                </>
                            ) : (
                                t('button_generate_routine')
                            )}
                        </Button>
                    </div>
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
          <div className="flex justify-center mt-8">
            <Button size="lg" disabled={!isLoggedIn}>
              {t('button_save_weekly_plan')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
