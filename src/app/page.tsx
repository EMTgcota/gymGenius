import RoutineCreator from '@/components/routine-creator';

export default function Home() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight lg:text-5xl">
          Craft Your Perfect Workout
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Tell us your goals, and our AI will generate a personalized routine just for you.
        </p>
      </div>
      <RoutineCreator />
    </div>
  );
}
