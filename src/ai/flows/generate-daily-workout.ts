
'use server';

/**
 * @fileOverview A daily workout routine generation AI agent.
 *
 * - generateDailyWorkout - A function that handles the daily workout routine generation process.
 * - GenerateDailyWorkoutInput - The input type for the generateDailyWorkout function.
 * - GenerateDailyWorkoutOutput - The return type for the generateDailyWorkout function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDailyWorkoutInputSchema = z.object({
  workoutFocus: z
    .string()
    .describe('The primary focus of the workout routine (e.g., chest, back, legs).'),
});
export type GenerateDailyWorkoutInput = z.infer<typeof GenerateDailyWorkoutInputSchema>;

const ExerciseSchema = z.object({
  name: z.string().describe('The name of the exercise.'),
  repetitions: z.number().describe('The number of repetitions for the exercise.'),
  sets: z.number().describe('The number of sets for the exercise.'),
  restTime: z.string().describe('The rest time between sets (e.g., 30 seconds).'),
  description: z.string().optional().describe('A description of how to properly perform the exercise.'),
});

const GenerateDailyWorkoutOutputSchema = z.object({
  exercises: z.array(ExerciseSchema).describe('An array of exercises for the workout routine.'),
});
export type GenerateDailyWorkoutOutput = z.infer<typeof GenerateDailyWorkoutOutputSchema>;

export async function generateDailyWorkout(input: GenerateDailyWorkoutInput): Promise<GenerateDailyWorkoutOutput> {
  return generateDailyWorkoutFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDailyWorkoutPrompt',
  input: {schema: GenerateDailyWorkoutInputSchema},
  output: {schema: GenerateDailyWorkoutOutputSchema},
  prompt: `You are a personal trainer who generates workout routines based on user inputs.
  
  The user will provide a specific muscle group or workout focus for the day.
  Generate a workout routine with 4-6 exercises that target this area.
  Return data as a JSON format, including the name, description, number of repetitions and sets of the exercises, and rest time.

  Workout Focus: {{{workoutFocus}}}`,
});

const generateDailyWorkoutFlow = ai.defineFlow(
  {
    name: 'generateDailyWorkoutFlow',
    inputSchema: GenerateDailyWorkoutInputSchema,
    outputSchema: GenerateDailyWorkoutOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
