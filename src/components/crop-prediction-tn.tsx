
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { predictCropInTamilNadu } from '@/app/actions';
import type { CropPredictionOutput } from '@/ai/flows/crop-prediction-tn';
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
  district: z.string().min(1, 'District is required'),
  soilType: z.string().min(1, 'Soil type is required'),
  temperature: z.string().min(1, 'Temperature is required'),
  rainfall: z.string().min(1, 'Rainfall is required'),
});

type FormData = z.infer<typeof formSchema>;

export function CropPredictionTN() {
  const [predictions, setPredictions] = useState<CropPredictionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      district: 'Coimbatore',
      soilType: 'Red Loam',
      temperature: '28',
      rainfall: '700',
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setPredictions(null);

    try {
      const result = await predictCropInTamilNadu({
        district: data.district,
        soilType: data.soilType,
        temperature: parseFloat(data.temperature),
        rainfall: parseFloat(data.rainfall),
      });
      setPredictions(result);
    } catch (err: any) {
      setError(err.message || 'Failed to get predictions. The AI model may be busy. Please try again.');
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
          <Icons.bot className="text-primary" /> Crop Prediction (Tamil Nadu)
        </CardTitle>
        <CardDescription>
          Use an AI model to predict suitable crops for districts in Tamil Nadu based on soil and weather.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="district"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>District</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Salem" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="soilType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil Type</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Black Clay" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Avg. Temperature (°C)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g., 28" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="rainfall"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Rainfall (mm)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g., 700" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Icons.spinner className="animate-spin mr-2" />}
              Predict Crops
            </Button>
          </form>
        </Form>
        <div className="mt-6">
          {isLoading && <ResultSkeleton />}
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {!isLoading && !error && !predictions && (
            <div className="text-center text-muted-foreground py-8">
              <Icons.chart className="mx-auto h-12 w-12" />
              <p className="mt-4">
                Your crop predictions will appear here.
              </p>
            </div>
          )}
          {predictions && predictions.length > 0 && (
             <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Crop</TableHead>
                            <TableHead>Suitability (1-10)</TableHead>
                            <TableHead>Reasoning</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {predictions.map((pred) => (
                            <TableRow key={pred.cropName}>
                                <TableCell className="font-medium">{pred.cropName}</TableCell>
                                <TableCell>{pred.suitabilityScore}</TableCell>
                                <TableCell>{pred.reasoning}</TableCell>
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
