import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart } from 'lucide-react';

export default function StatisticsPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight lg:text-5xl">
          My Statistics
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Track your progress and celebrate your achievements.
        </p>
      </div>
      <Card className="mt-8 text-center">
        <CardHeader>
            <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                <LineChart className="h-12 w-12 text-primary" />
            </div>
        </CardHeader>
        <CardContent>
            <CardTitle className="font-headline text-2xl">Coming Soon!</CardTitle>
            <p className="text-muted-foreground mt-2">
                This is where you'll see detailed statistics about your workouts. Stay tuned!
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
