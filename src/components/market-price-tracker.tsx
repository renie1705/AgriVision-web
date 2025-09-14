
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { getMarketPrice } from '@/app/actions';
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
import type { MarketPriceOutput } from '@/ai/flows/market-price';
import { cn } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui/chart';

const formSchema = z.object({
  cropName: z.string().min(1, 'Crop name is required'),
  location: z.string().min(1, 'Location is required'),
});

type FormData = z.infer<typeof formSchema>;

export function MarketPriceTracker() {
  const [result, setResult] = useState<MarketPriceOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropName: 'Wheat',
      location: 'Delhi',
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const marketData = await getMarketPrice(data);
      setResult(marketData);
    } catch (err: any) {
      setError(err.message || 'Failed to get market price. The AI model may be busy. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const TrendIcon = ({ trend }: { trend: 'up' | 'down' | 'stable' }) => {
    switch (trend) {
      case 'up':
        return <Icons.trendingUp className="text-green-500" />;
      case 'down':
        return <Icons.trendingDown className="text-red-500" />;
      case 'stable':
        return <Icons.minus className="text-muted-foreground" />;
      default:
        return null;
    }
  };

  const ResultSkeleton = () => (
    <div className="space-y-4 mt-6">
      <Skeleton className="h-10 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.chart className="text-primary" /> Market Price Tracker
        </CardTitle>
        <CardDescription>
          Get the latest AI-analyzed market prices and trends for crops in India.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="cropName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Rice" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Market Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Mumbai" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Icons.spinner className="animate-spin mr-2" />}
              Get Price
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
                Your market price analysis will appear here.
              </p>
            </div>
          )}
          {result && (
             <div className="space-y-4">
               <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                 <div>
                    <p className="text-sm text-muted-foreground">{result.cropName} in {result.location}</p>
                    <p className="text-3xl font-bold font-headline">{result.price} <span className="text-lg font-normal text-muted-foreground">/ quintal</span></p>
                 </div>
                 <div className={cn(
                    'flex items-center gap-2 text-sm font-medium p-2 rounded-md',
                    result.trend === 'up' && 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300',
                    result.trend === 'down' && 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300',
                    result.trend === 'stable' && 'bg-muted text-muted-foreground',
                 )}>
                    <TrendIcon trend={result.trend} />
                    <span>Trend is {result.trend}</span>
                 </div>
               </div>
                <div>
                    <h4 className="font-semibold">Analysis</h4>
                    <p className="text-muted-foreground text-sm">{result.analysis}</p>
                </div>
                {result.priceHistory && result.priceHistory.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Price History (Last 6 Months)</h4>
                     <ChartContainer config={{}} className="h-[200px] w-full">
                      <LineChart data={result.priceHistory} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <ChartTooltip
                          content={<ChartTooltipContent indicator="line" />}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="price" stroke="hsl(var(--primary))" name="Price (₹)" activeDot={{ r: 8 }} />
                      </LineChart>
                    </ChartContainer>
                  </div>
                )}
             </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
