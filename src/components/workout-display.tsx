'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useLanguage } from '@/context/language-context';
import type { Routine } from '@/lib/types';
import { Flame, HeartPulse, Loader2, RefreshCw, Save, Shield } from 'lucide-react';

interface WorkoutDisplayProps {
  routine: Routine;
  onReplace: (exerciseName: string) => void;
  isReplacing: string | null;
}

export default function WorkoutDisplay({ routine, onReplace, isReplacing }: WorkoutDisplayProps) {
  const { t } = useLanguage();
  const getIcon = (name: string) => {
    const lowerCaseName = name.toLowerCase();
    if (lowerCaseName.includes('squat') || lowerCaseName.includes('lunge') || lowerCaseName.includes('deadlift')) {
      return <Shield className="h-5 w-5 text-primary" />;
    }
    if (lowerCaseName.includes('run') || lowerCaseName.includes('jump') || lowerCaseName.includes('cardio')) {
      return <HeartPulse className="h-5 w-5 text-primary" />;
    }
    return <Flame className="h-5 w-5 text-primary" />;
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="text-center">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button disabled size="lg">
                <Save className="mr-2 h-4 w-4" />
                {t('button_save_routine')}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('tooltip_login_to_save')}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      {routine.exercises.map((exercise, index) => (
        <Card key={`${exercise.name}-${index}`} className="overflow-hidden shadow-md transition-all hover:shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/30">
            <div className="flex items-center space-x-4">
              {getIcon(exercise.name)}
              <CardTitle className="text-xl font-headline">{exercise.name}</CardTitle>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onReplace(exercise.name)}
                    disabled={!!isReplacing}
                    aria-label={`Replace ${exercise.name}`}
                  >
                    {isReplacing === exercise.name ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-5 w-5" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t('tooltip_get_different_exercise')}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-center mb-4">
              <div className="rounded-lg border p-4">
                <p className="text-sm font-medium text-muted-foreground">{t('exercise_sets')}</p>
                <p className="text-2xl font-bold">{exercise.sets}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm font-medium text-muted-foreground">{t('exercise_reps')}</p>
                <p className="text-2xl font-bold">{exercise.repetitions}</p>
              </div>
              <div className="rounded-lg border p-4 col-span-2 sm:col-span-1">
                <p className="text-sm font-medium text-muted-foreground">{t('exercise_rest')}</p>
                <p className="text-2xl font-bold">{exercise.restTime}</p>
              </div>
            </div>
            {exercise.description && (
              <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                  <AccordionTrigger>{t('accordion_how_to_perform')}</AccordionTrigger>
                  <AccordionContent className="text-base text-muted-foreground">
                    {exercise.description}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
