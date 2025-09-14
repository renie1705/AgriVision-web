
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { recommendCrop } from '@/app/actions';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { WhatToGrowOutput } from '@/lib/schemas/what-to-grow';
import { Badge } from './ui/badge';

const formSchema = z.object({
  nitrogen: z.string().min(1, 'Required'),
  phosphorus: z.string().min(1, 'Required'),
  potassium: z.string().min(1, 'Required'),
  temperature: z.string().min(1, 'Required'),
  humidity: z.string().min(1, 'Required'),
  ph: z.string().min(1, 'Required'),
  rainfall: z.string().min(1, 'Required'),
});

type FormData = z.infer<typeof formSchema>;

export function WhatToGrow() {
  const [result, setResult] = useState<WhatToGrowOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nitrogen: '90',
      phosphorus: '42',
      potassium: '43',
      temperature: '20.8',
      humidity: '82',
      ph: '6.5',
      rainfall: '202',
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const parsedData = {
        nitrogen: parseFloat(data.nitrogen),
        phosphorus: parseFloat(data.phosphorus),
        potassium: parseFloat(data.potassium),
        temperature: parseFloat(data.temperature),
        humidity: parseFloat(data.humidity),
        ph: parseFloat(data.ph),
        rainfall: parseFloat(data.rainfall),
      };
      const recommendation = await recommendCrop(parsedData);
      setResult(recommendation);
    } catch (err: any) {
      setError(err.message || 'Failed to get recommendation. The AI model may be busy. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const ResultSkeleton = () => (
    <div className="space-y-2 mt-4">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-4 w-full" />
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.sprout className="text-primary" /> What to Grow?
        </CardTitle>
        <CardDescription>
          Input environmental factors to get a crop recommendation from our AI agronomist.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="nitrogen"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel tooltip="Nitrogen content (kg/ha)">N</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 90" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phosphorus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel tooltip="Phosphorus content (kg/ha)">P</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 42" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="potassium"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel tooltip="Potassium content (kg/ha)">K</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 43" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel tooltip="Temperature (°C)">Temp.</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 20.8" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="humidity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel tooltip="Relative Humidity (%)">Humidity</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 82" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="ph"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel tooltip="Soil pH">pH</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 6.5" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
                <FormField
                control={form.control}
                name="rainfall"
                render={({ field }) => (
                  <FormItem className="col-span-2 md:col-span-3">
                    <FormLabel tooltip="Annual Rainfall (mm)">Rainfall</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 202" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Icons.spinner className="animate-spin mr-2" />}
              Recommend Crop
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
          {!isLoading && !error && !result && (
            <div className="text-center text-muted-foreground py-8">
              <Icons.search className="mx-auto h-12 w-12" />
              <p className="mt-4">
                Your crop recommendation will appear here.
              </p>
            </div>
          )}
          {result && (
             <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Recommended Crop:</p>
                <h3 className="font-headline text-3xl font-bold">{result.crop}</h3>
                <div>
                    <h4 className="font-semibold">Reasoning</h4>
                    <p className="text-muted-foreground text-sm">{result.reasoning}</p>
                </div>
             </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
