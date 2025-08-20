'use server';

/**
 * @fileOverview A workout routine generation AI agent.
 *
 * - generateWorkoutRoutine - A function that handles the workout routine generation process.
 * - GenerateWorkoutRoutineInput - The input type for the generateWorkoutRoutine function.
 * - GenerateWorkoutRoutineOutput - The return type for the generateWorkoutRoutine function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWorkoutRoutineInputSchema = z.object({
  workoutFocus: z
    .string()
    .describe('The primary focus of the workout routine (e.g., strength, endurance, cardio).'),
  personalLimitations: z
    .string()
    .describe('Any personal limitations or injuries that should be considered when generating the routine.'),
});
export type GenerateWorkoutRoutineInput = z.infer<typeof GenerateWorkoutRoutineInputSchema>;

const ExerciseSchema = z.object({
  name: z.string().describe('The name of the exercise.'),
  repetitions: z.number().describe('The number of repetitions for the exercise.'),
  sets: z.number().describe('The number of sets for the exercise.'),
  restTime: z.string().describe('The rest time between sets (e.g., 30 seconds).'),
  description: z.string().optional().describe('A description of how to properly perform the exercise.'),
});

const GenerateWorkoutRoutineOutputSchema = z.object({
  exercises: z.array(ExerciseSchema).describe('An array of exercises for the workout routine.'),
});
export type GenerateWorkoutRoutineOutput = z.infer<typeof GenerateWorkoutRoutineOutputSchema>;

export async function generateWorkoutRoutine(input: GenerateWorkoutRoutineInput): Promise<GenerateWorkoutRoutineOutput> {
  return generateWorkoutRoutineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWorkoutRoutinePrompt',
  input: {schema: GenerateWorkoutRoutineInputSchema},
  output: {schema: GenerateWorkoutRoutineOutputSchema},
  prompt: `You are a personal trainer who generates workout routines based on user inputs.

  Consider the workout focus and any personal limitations when creating the plan.
  Return data as a JSON format, including the name, description, number of repetitions and sets of the exercises, and rest time.
  Make sure that the exercises are appropriate for the given workout focus and personal limitations.

  Workout Focus: {{{workoutFocus}}}
  Personal Limitations: {{{personalLimitations}}}

  Here is the workout routine:
  {{#each exercises}}
  - Exercise Name: {{{this.name}}}
    Description: {{{this.description}}}
    Repetitions: {{{this.repetitions}}}
    Sets: {{{this.sets}}}
    Rest Time: {{{this.restTime}}}
  {{/each}}`,
});

const generateWorkoutRoutineFlow = ai.defineFlow(
  {
    name: 'generateWorkoutRoutineFlow',
    inputSchema: GenerateWorkoutRoutineInputSchema,
    outputSchema: GenerateWorkoutRoutineOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
