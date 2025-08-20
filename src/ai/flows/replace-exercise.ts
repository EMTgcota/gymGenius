'use server';

/**
 * @fileOverview This file defines a Genkit flow for replacing a specific exercise in a workout routine with another AI-generated exercise.
 *
 * - replaceExercise - A function that handles the exercise replacement process.
 * - ReplaceExerciseInput - The input type for the replaceExercise function.
 * - ReplaceExerciseOutput - The return type for the replaceExercise function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReplaceExerciseInputSchema = z.object({
  workoutFocus: z
    .string()
    .describe('The primary muscle group or fitness goal of the workout.'),
  exerciseName: z.string().describe('The name of the exercise to replace.'),
  currentRoutine: z.string().describe('The current workout routine in JSON format.'),
  personalLimitations: z
    .string()
    .optional()
    .describe('Any personal limitations or injuries to consider.'),
});

export type ReplaceExerciseInput = z.infer<typeof ReplaceExerciseInputSchema>;

const ReplaceExerciseOutputSchema = z.object({
  newExercise: z.object({
    name: z.string().describe('The name of the new exercise.'),
    repetitions: z.string().describe('The number of repetitions for the exercise.'),
    sets: z.string().describe('The number of sets for the exercise.'),
    restTime: z.string().describe('The rest time between sets for the exercise.'),
    description: z.string().describe('A description of how to properly perform the exercise.'),
  }).describe('Details of the new exercise.'),
  updatedRoutine: z.string().describe('The updated workout routine in JSON format.'),
});

export type ReplaceExerciseOutput = z.infer<typeof ReplaceExerciseOutputSchema>;

export async function replaceExercise(input: ReplaceExerciseInput): Promise<ReplaceExerciseOutput> {
  return replaceExerciseFlow(input);
}

const replaceExercisePrompt = ai.definePrompt({
  name: 'replaceExercisePrompt',
  input: {schema: ReplaceExerciseInputSchema},
  output: {schema: ReplaceExerciseOutputSchema},
  prompt: `You are an expert personal trainer. A user wants to replace an exercise in their current workout routine.

  Current Workout Routine (JSON format):
  {{currentRoutine}}

  Exercise to Replace:
  {{exerciseName}}

  Workout Focus:
  {{workoutFocus}}

  Personal Limitations (if any):
  {{#if personalLimitations}}
  {{personalLimitations}}
  {{else}}
  None
  {{/if}}

  Generate a new exercise that is appropriate for the workout focus, considering any personal limitations. Return the new exercise as JSON, including the name, repetitions, sets, rest time, and a description of how to perform the exercise. Replace the old exercise with this one and return the updated routine as JSON. Make sure the updated routine is in a valid JSON format.
`,
});

const replaceExerciseFlow = ai.defineFlow(
  {
    name: 'replaceExerciseFlow',
    inputSchema: ReplaceExerciseInputSchema,
    outputSchema: ReplaceExerciseOutputSchema,
  },
  async input => {
    try {
      const currentRoutineJson = JSON.parse(input.currentRoutine);
      if (!Array.isArray(currentRoutineJson)) {
        throw new Error('Current routine must be a JSON array of exercises.');
      }
    } catch (e: any) {
      throw new Error(`Invalid JSON format for currentRoutine: ${e.message}`);
    }

    const {output} = await replaceExercisePrompt(input);

    try {
      JSON.parse(output!.updatedRoutine);
    } catch (e: any) {
      throw new Error(`Updated routine is not a valid JSON: ${e.message}`);
    }

    return output!;
  }
);
