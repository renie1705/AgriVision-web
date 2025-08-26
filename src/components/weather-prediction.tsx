"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getWeatherPrediction } from "@/app/actions";
import type { WeatherPredictionOutput } from "@/ai/flows/weather-prediction";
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
  const [prediction, setPrediction] = useState<WeatherPredictionOutput | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(weatherSchema),
    defaultValues: {
      location: "San Francisco, CA",
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const result = await getWeatherPrediction(data);
      setPrediction(result);
    } catch (err) {
      setError("Failed to get weather forecast. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const ResultSkeleton = () => (
    <div className="space-y-4">
      <Skeleton className="h-6 w-3/4" />
      <div className="flex justify-between items-center">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-10" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
      </div>
      <Skeleton className="h-12 w-full" />
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.sun className="text-primary" /> Weather Forecast
        </CardTitle>
        <CardDescription>
          Get the latest weather forecast for your location.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex items-end gap-2 mb-4"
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
          {!isLoading && !error && !prediction && (
            <div className="text-center text-muted-foreground py-8">
              <Icons.sun className="mx-auto h-12 w-12" />
              <p className="mt-4">
                Your weather forecast will appear here.
              </p>
            </div>
          )}
          {prediction && (
            <div className="space-y-4">
              <h3 className="font-bold text-lg">{prediction.location}</h3>
              <div className="flex justify-between items-center">
                <p className="text-4xl font-bold">
                  {prediction.temperature.toFixed(0)}°C
                </p>
                <p className="text-lg capitalize text-muted-foreground">{prediction.conditions}</p>
              </div>
              <div className="grid grid-cols-2 text-sm text-muted-foreground">
                <p>Humidity: {prediction.humidity}%</p>
                <p>Wind: {prediction.windSpeed} km/h</p>
              </div>
              <Alert>
                <Icons.leaf className="h-4 w-4" />
                <AlertTitle>Farming Tip</AlertTitle>
                <AlertDescription>
                  {prediction.recommendation}
                </AlertDescription>
              </Alert>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
