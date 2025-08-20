'use server';

/**
 * @fileOverview A weekly workout plan generation AI agent.
 *
 * - generateWeeklyWorkoutPlan - A function that handles the weekly workout plan generation process.
 * - GenerateWeeklyWorkoutPlanInput - The input type for the generateWeeklyWorkoutPlan function.
 * - GenerateWeeklyWorkoutPlanOutput - The return type for the generateWeeklyWorkoutPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DayWorkoutInputSchema = z.object({
  day: z.string().describe('The day of the week (e.g., Monday).'),
  focus: z.string().describe('The muscle group or focus for the day.'),
});

const GenerateWeeklyWorkoutPlanInputSchema = z.object({
  days: z.array(DayWorkoutInputSchema),
  personalLimitations: z.string().optional().describe('Any personal limitations or injuries to consider.'),
});
export type GenerateWeeklyWorkoutPlanInput = z.infer<typeof GenerateWeeklyWorkoutPlanInputSchema>;

const ExerciseSchema = z.object({
  name: z.string().describe('The name of the exercise.'),
  repetitions: z.number().describe('The number of repetitions for the exercise.'),
  sets: z.number().describe('The number of sets for the exercise.'),
  restTime: z.string().describe('The rest time between sets (e.g., 30 seconds).'),
  description: z.string().optional().describe('A description of how to properly perform the exercise.'),
});

const DailyRoutineSchema = z.object({
  exercises: z.array(ExerciseSchema),
});

const GenerateWeeklyWorkoutPlanOutputSchema = z.object({
    plan: z.record(z.string(), DailyRoutineSchema),
}).describe('The generated weekly workout plan. The keys are the days of the week.');

export type GenerateWeeklyWorkoutPlanOutput = z.infer<typeof GenerateWeeklyWorkoutPlanOutputSchema>;

export async function generateWeeklyWorkoutPlan(input: GenerateWeeklyWorkoutPlanInput): Promise<GenerateWeeklyWorkoutPlanOutput> {
  return generateWeeklyWorkoutPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWeeklyWorkoutPlanPrompt',
  input: {schema: GenerateWeeklyWorkoutPlanInputSchema},
  output: {schema: GenerateWeeklyWorkoutPlanOutputSchema},
  prompt: `You are a personal trainer who generates a complete weekly workout plan based on user inputs.

  For each day provided, generate a workout routine with 4-6 exercises that target the specified muscle group or focus.
  
  Consider any personal limitations provided by the user for all routines.
  
  Return the entire weekly plan as a single JSON object. The keys of the object should be the days of the week, and the values should be the corresponding workout routines. If a focus for a day is not provided, you can suggest a rest day or a light activity.

  Workout Plan Request:
  {{#each days}}
  - Day: {{this.day}}, Focus: {{this.focus}}
  {{/each}}

  {{#if personalLimitations}}
  Personal Limitations: {{personalLimitations}}
  {{/if}}
  `,
});

const generateWeeklyWorkoutPlanFlow = ai.defineFlow(
  {
    name: 'generateWeeklyWorkoutPlanFlow',
    inputSchema: GenerateWeeklyWorkoutPlanInputSchema,
    outputSchema: GenerateWeeklyWorkoutPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
