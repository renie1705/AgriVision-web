
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { getCropSoilRecommendations } from '@/app/actions';
import type { CropSoilRecommendationsOutput } from '@/ai/flows/crop-soil-recommendations';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  cropType: z.string().min(1, 'Crop type is required'),
  locations: z.string().min(1, 'At least one location is required'),
});

type FormData = z.infer<typeof formSchema>;

interface CropSuitabilityProps {
  onRecommendations: (recommendations: CropSoilRecommendationsOutput | null) => void;
}

export function CropSuitability({ onRecommendations }: CropSuitabilityProps) {
  const [recommendations, setRecommendations] = useState<CropSoilRecommendationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropType: 'Wheat',
      locations: 'Punjab, Uttar Pradesh',
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setRecommendations(null);
    onRecommendations(null);

    try {
      const locationsArray = data.locations.split(',').map(loc => loc.trim()).filter(Boolean);
      const result = await getCropSoilRecommendations({
        cropType: data.cropType,
        locations: locationsArray,
      });
      setRecommendations(result);
      onRecommendations(result);
    } catch (err) {
      setError('Failed to get recommendations. The AI model may be busy.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const ResultSkeleton = () => (
    <div className="space-y-2 mt-4">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-full" />
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.flower className="text-primary" /> Crop Suitability
        </CardTitle>
        <CardDescription>
          Get ideal soil conditions for a crop in different regions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="cropType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop Type</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Rice" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="locations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Locations (comma-separated)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Punjab, Haryana" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <Icons.spinner className="animate-spin mr-2" />
              ) : (
                <Icons.search className="mr-2" />
              )}
              Get Recommendations
            </Button>
          </form>
        </Form>
        <div className="mt-4">
          {isLoading && <ResultSkeleton />}
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {!isLoading && !error && !recommendations && (
            <div className="text-center text-muted-foreground py-8">
              <Icons.flower className="mx-auto h-12 w-12" />
              <p className="mt-4">
                Your recommendations will appear here.
              </p>
            </div>
          )}
          {recommendations && recommendations.length > 0 && (
             <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Location</TableHead>
                            <TableHead>pH</TableHead>
                            <TableHead>N</TableHead>
                            <TableHead>P</TableHead>
                            <TableHead>K</TableHead>
                            <TableHead>Moisture</TableHead>
                            <TableHead>Notes</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {recommendations.map((rec) => (
                            <TableRow key={rec.location}>
                                <TableCell className="font-medium">{rec.location}</TableCell>
                                <TableCell>{rec.idealSoil.ph}</TableCell>
                                <TableCell>{rec.idealSoil.nitrogen}</TableCell>
                                <TableCell>{rec.idealSoil.phosphorus}</TableCell>
                                <TableCell>{rec.idealSoil.potassium}</TableCell>
                                <TableCell>{rec.idealSoil.moisture}</TableCell>
                                <TableCell>{rec.notes}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
             </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
