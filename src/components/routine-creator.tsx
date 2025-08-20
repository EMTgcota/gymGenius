'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AlertCircle, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateWorkoutRoutine } from '@/ai/flows/generate-workout-routine';
import { replaceExercise } from '@/ai/flows/replace-exercise';
import type { Routine } from '@/lib/types';
import WorkoutDisplay from './workout-display';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Card, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

const formSchema = z.object({
  workoutFocus: z.string().min(3, {
    message: 'Workout focus must be at least 3 characters.',
  }),
  personalLimitations: z.string().optional(),
});

export default function RoutineCreator() {
  const [routine, setRoutine] = React.useState<Routine | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isReplacing, setIsReplacing] = React.useState<string | null>(null);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      workoutFocus: '',
      personalLimitations: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setRoutine(null);
    try {
      const result = await generateWorkoutRoutine(values);
      setRoutine(result);
    } catch (e: any) {
      setError('Failed to generate workout routine. Please try again.');
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: e.message || 'There was a problem with your request.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleReplaceExercise = async (exerciseName: string) => {
    if (!routine) return;

    setIsReplacing(exerciseName);
    try {
      const { workoutFocus, personalLimitations } = form.getValues();
      const currentRoutine = JSON.stringify(routine.exercises);

      const result = await replaceExercise({
        workoutFocus,
        exerciseName,
        currentRoutine,
        personalLimitations,
      });

      const updatedRoutineParsed = JSON.parse(result.updatedRoutine);
      setRoutine({ exercises: updatedRoutineParsed });

      toast({
        title: 'Exercise Replaced!',
        description: `${exerciseName} was replaced with ${result.newExercise.name}.`,
      });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Replacement Failed',
        description: e.message || 'Could not replace the exercise. Please try again.',
      });
    } finally {
      setIsReplacing(null);
    }
  };

  return (
    <div>
      <Card className="mt-8 shadow-lg">
        <CardContent className="p-0">
          <Tabs defaultValue="daily" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-b-none rounded-t-lg h-12">
              <TabsTrigger value="daily" className="text-base h-full rounded-tl-md">Today's Routine</TabsTrigger>
              <TabsTrigger value="weekly" className="text-base h-full rounded-tr-md" disabled>Weekly Plan</TabsTrigger>
            </TabsList>
            <TabsContent value="daily" className="p-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <FormField
                    control={form.control}
                    name="workoutFocus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg">Workout Focus</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Full Body Strength, Cardio, Leg Day" {...field} />
                        </FormControl>
                        <FormDescription>
                          What is the main goal of your workout today?
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="personalLimitations"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg">Personal Limitations (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., sensitive knees, lower back pain, no access to a pull-up bar"
                            className="resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Mention any injuries, limitations, or equipment constraints.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoading ? 'Generating...' : 'Generate Routine'}
                  </Button>
                </form>
              </Form>
            </TabsContent>
            <TabsContent value="weekly" className="p-6">
              <p className="text-center text-muted-foreground">Weekly plan generator coming soon!</p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="mt-8">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {routine && (
        <div className="mt-8">
          <h2 className="font-headline text-3xl font-bold text-center">Your Custom Routine</h2>
          <WorkoutDisplay
            routine={routine}
            onReplace={handleReplaceExercise}
            isReplacing={isReplacing}
          />
        </div>
      )}
    </div>
  );
}
