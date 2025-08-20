import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileClock } from 'lucide-react';

export default function SavedRoutinesPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight lg:text-5xl">
          Saved Routines
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Your personalized workout plans will be stored here.
        </p>
      </div>
      <Card className="mt-8 text-center">
        <CardHeader>
          <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
            <FileClock className="h-12 w-12 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
            <CardTitle className="font-headline text-2xl">Coming Soon!</CardTitle>
            <p className="text-muted-foreground mt-2">
                We're working on this feature. Log in to be the first to know when you can save routines!
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
