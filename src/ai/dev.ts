import { config } from 'dotenv';
config();

import '@/ai/flows/replace-exercise.ts';
import '@/ai/flows/generate-workout-routine.ts';
import '@/ai/flows/generate-daily-workout.ts';
import '@/ai/flows/generate-weekly-workout-plan.ts';
