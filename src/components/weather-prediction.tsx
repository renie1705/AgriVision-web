
"use client";

import { useState, useRef } from "react";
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
  location: z.string(),
});

type FormData = z.infer<typeof weatherSchema>;

export function WeatherPrediction() {
  const [predictions, setPredictions] = useState<MultipleWeatherPredictionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(weatherSchema),
    defaultValues: {
      location: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    if (!data.location.trim()) return;
    handlePrediction([data.location]);
  };
  
  const handlePrediction = async (locations: string[]) => {
    setIsLoading(true);
    setError(null);
    setPredictions(null);

    try {
      const result = await getWeatherPrediction({ locations });
      setPredictions(result);
    } catch (err) {
      setError("Failed to get weather forecast. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const locations = text.split('\n').map(line => line.trim()).filter(line => line);
        if(locations.length > 0) {
            handlePrediction(locations);
        } else {
            setError("CSV file is empty or invalid.");
        }
      };
      reader.readAsText(file);
    }
    // Reset file input
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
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
          Enter a location or upload a CSV file with a list of locations.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
            <Form {...form}>
            <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex items-start gap-2 flex-1"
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
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isLoading}>
              <Icons.upload className="mr-2 h-4 w-4" /> Upload CSV
            </Button>
            <input 
              type="file" 
              ref={fileInputRef}
              className="hidden"
              accept=".csv"
              onChange={handleFileUpload}
            />
        </div>
        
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
                        <TableHead>Humidity</TableHead>
                        <TableHead>Wind</TableHead>
                        <TableHead>Recommendation</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {predictions.map((prediction) => (
                        <TableRow key={prediction.location}>
                            <TableCell className="font-medium">{prediction.location}</TableCell>
                            <TableCell>{prediction.temperature.toFixed(0)}°C</TableCell>
                            <TableCell>{prediction.conditions}</TableCell>
                            <TableCell>{prediction.humidity}%</TableCell>
                            <TableCell>{prediction.windSpeed} km/h</TableCell>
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

    