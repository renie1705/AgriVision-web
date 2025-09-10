
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getWeatherPrediction } from "@/app/actions";
import type { MultipleWeatherPredictionOutput } from "@/ai/flows/weather-prediction";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const weatherSchema = z.object({
  location: z.string().min(1, "Location is required"),
});

type FormData = z.infer<typeof weatherSchema>;

export function WeatherPrediction() {
  const [predictions, setPredictions] = useState<MultipleWeatherPredictionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(weatherSchema),
    defaultValues: {
      location: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setPredictions(null);

    try {
      const result = await getWeatherPrediction({ locations: [data.location] });
      setPredictions(result);
      form.reset();
    } catch (err) {
      setError("Failed to get weather forecast. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const ResultSkeleton = () => (
    <div className="space-y-4 mt-4">
      <div className="space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.sun className="text-primary" /> Weather Forecast
        </CardTitle>
        <CardDescription>
          Enter a location to get the current weather forecast.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex items-start gap-2 mb-4"
          >
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input placeholder="Enter a location..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} size="icon">
              {isLoading ? (
                <Icons.spinner className="animate-spin" />
              ) : (
                <Icons.send />
              )}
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
          {!isLoading && !error && !predictions && (
            <div className="text-center text-muted-foreground py-8">
              <Icons.sun className="mx-auto h-12 w-12" />
              <p className="mt-4">
                Your weather forecast will appear here.
              </p>
            </div>
          )}
          {predictions && predictions.length > 0 && (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Location</TableHead>
                        <TableHead>Temp.</TableHead>
                        <TableHead>Conditions</TableHead>
                        <TableHead>Crop Suggestion</TableHead>
                        <TableHead>Recommendation</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {predictions.map((prediction) => (
                        <TableRow key={prediction.location}>
                            <TableCell className="font-medium">{prediction.location}</TableCell>
                            <TableCell>{prediction.temperature.toFixed(0)}°C</TableCell>
                            <TableCell>{prediction.conditions}</TableCell>
                            <TableCell>{prediction.cropSuggestion}</TableCell>
                            <TableCell>{prediction.recommendation}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
