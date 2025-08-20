import type { GenerateWorkoutRoutineOutput } from '@/ai/flows/generate-workout-routine';

export type Exercise = GenerateWorkoutRoutineOutput['exercises'][0];
export type Routine = GenerateWorkoutRoutineOutput;
