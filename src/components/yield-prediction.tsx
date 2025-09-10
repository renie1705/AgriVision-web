
"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { predictYield, getPersonalizedInsights, analyzeSoilFromPhoto } from "@/app/actions";
import type { PredictYieldOutput } from "@/ai/flows/yield-prediction";
import type { PersonalizedInsightsOutput } from "@/ai/flows/personalized-insights";
import { yieldPredictionSchema } from "@/lib/schemas";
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
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "./ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";


type FormData = z.infer<typeof yieldPredictionSchema>;

export function YieldPrediction() {
  const [prediction, setPrediction] = useState<PredictYieldOutput | null>(null);
  const [insights, setInsights] = useState<PersonalizedInsightsOutput | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzingSoil, setIsAnalyzingSoil] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const soilPhotoInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(yieldPredictionSchema),
    defaultValues: {
      cropType: "Corn",
      soilPh: 6.5,
      soilNitrogen: 120,
      soilPhosphorus: 50,
      soilPotassium: 150,
      soilMoisture: 60,
      weatherTemperature: 25,
      weatherRainfall: 500,
      weatherHumidity: 70,
      weatherWindSpeed: 10,
      historicalCropYield: 4.0,
    },
  });

  const handleSoilPhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsAnalyzingSoil(true);
    setError(null);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const photoDataUri = reader.result as string;
        const soilData = await analyzeSoilFromPhoto({ photoDataUri });
        form.setValue("soilPh", soilData.soilPh);
        form.setValue("soilNitrogen", soilData.soilNitrogen);
        form.setValue("soilPhosphorus", soilData.soilPhosphorus);
        form.setValue("soilPotassium", soilData.soilPotassium);
        form.setValue("soilMoisture", soilData.soilMoisture);
        toast({
            title: "Soil Analysis Complete",
            description: "The soil data has been filled in automatically.",
        });
      } catch (err) {
        setError("Failed to analyze soil photo. Please try again.");
        console.error(err);
      } finally {
        setIsAnalyzingSoil(false);
        if (soilPhotoInputRef.current) {
            soilPhotoInputRef.current.value = "";
        }
      }
    };
    reader.onerror = (error) => {
        setError("Failed to read file.");
        console.error(error);
        setIsAnalyzingSoil(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setPrediction(null);
    setInsights(null);

    try {
      const [predictionResult, insightsResult] = await Promise.all([
        predictYield(data),
        getPersonalizedInsights(data),
      ]);
      setPrediction(predictionResult);
      setInsights(insightsResult);
      setChartData([
        { name: 'Yield', 'Historical': data.historicalCropYield, 'Predicted': predictionResult.predictedCropYield },
      ]);
    } catch (err) {
      setError("Failed to get predictions. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const ResultSkeleton = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-6 w-3/4" />
      </div>
      <Separator />
      <div className="space-y-4">
        <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
        </div>
      </div>
    </div>
  );

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.chart /> Yield Prediction & Insights
        </CardTitle>
        <CardDescription>
          Enter your farm's data to predict crop yield and receive personalized
          recommendations. You can also analyze a soil photo to pre-fill the form.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="cropType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Crop Type</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="historicalCropYield"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel tooltip="Tonnes per hectare. A measure of land productivity.">Historical Yield (t/ha)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="flex justify-between items-center pt-2">
                    <h3 className="font-headline text-lg">Soil Features</h3>
                    <Button type="button" variant="outline" size="sm" onClick={() => soilPhotoInputRef.current?.click()} disabled={isAnalyzingSoil}>
                        {isAnalyzingSoil ? <Icons.spinner className="mr-2 animate-spin" /> : <Icons.upload className="mr-2" />}
                        Analyze Photo
                    </Button>
                    <input
                      type="file"
                      ref={soilPhotoInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handleSoilPhotoUpload}
                    />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {Object.keys(yieldPredictionSchema.shape).map(key => {
                        if (key.startsWith('soil')) {
                            return (
                                <FormField
                                    control={form.control}
                                    name={key as keyof FormData}
                                    key={key}
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs capitalize">{key.replace('soil', '')} {key.includes('Ph') ? '' : key.includes('Moisture') ? '(%)' : ''}</FormLabel>
                                        <FormControl>
                                        <Input type="number" {...field} disabled={isAnalyzingSoil}/>
                                        </FormControl>
                                    </FormItem>
                                    )}
                                />
                            )
                        }
                        return null;
                    })}
                </div>
                
                <h3 className="font-headline text-lg pt-2">Weather Features</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {Object.keys(yieldPredictionSchema.shape).map(key => {
                        if (key.startsWith('weather')) {
                            return (
                                <FormField
                                    control={form.control}
                                    name={key as keyof FormData}
                                    key={key}
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs capitalize">{key.replace('weather', '')}</FormLabel>
                                        <FormControl>
                                        <Input type="number" {...field} />
                                        </FormControl>
                                    </FormItem>
                                    )}
                                />
                            )
                        }
                        return null;
                    })}
                </div>

                <div className="flex flex-wrap gap-4 pt-4">
                    <Button type="submit" disabled={isLoading || isAnalyzingSoil} className="bg-primary hover:bg-primary/90">
                        {isLoading ? (
                            <>
                            <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                            Analyzing...
                            </>
                        ) : (
                            <>
                            <Icons.sprout className="mr-2 h-4 w-4" /> Get Predictions
                            </>
                        )}
                    </Button>
                </div>
              </form>
            </Form>
          </div>
          <div className="border-l border-border pl-8">
            <h3 className="font-headline text-xl mb-4">Results</h3>
            {(isLoading || isAnalyzingSoil) && <ResultSkeleton />}
            {error && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {!isLoading && !isAnalyzingSoil && !error && !prediction && !insights && (
                <div className="text-center text-muted-foreground py-16">
                    <Icons.leaf className="mx-auto h-12 w-12" />
                    <p className="mt-4">Your prediction results will appear here.</p>
                </div>
            )}
            {prediction && insights && (
              <div className="space-y-6">
                 <div>
                  <h4 className="font-headline text-primary text-lg">Yield Comparison (t/ha)</h4>
                   <ChartContainer config={{}} className="h-[200px] w-full">
                        <BarChart data={chartData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Legend />
                            <Bar dataKey="Historical" fill="hsl(var(--muted-foreground))" radius={4} />
                            <Bar dataKey="Predicted" fill="hsl(var(--primary))" radius={4} />
                        </BarChart>
                    </ChartContainer>
                  <p className="text-sm text-muted-foreground mt-2">{prediction.recommendations}</p>
                </div>
                <Separator />
                <div>
                   <h4 className="font-headline text-primary text-lg">Personalized Insights</h4>
                    <div className="space-y-2 mt-2">
                        <Card className="bg-card/50">
                            <CardHeader className="flex-row items-center gap-4 p-4">
                                <Icons.sprout className="h-8 w-8 text-accent flex-shrink-0" />
                                <div>
                                    <CardTitle className="text-base font-bold">Crop Choice</CardTitle>
                                    <CardDescription className="text-sm">{insights.cropRecommendation}</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                        <Card className="bg-card/50">
                            <CardHeader className="flex-row items-center gap-4 p-4">
                                <Icons.rain className="h-8 w-8 text-accent flex-shrink-0" />
                                <div>
                                    <CardTitle className="text-base font-bold">Irrigation Plan</CardTitle>
                                    <CardDescription className="text-sm">{insights.irrigationPlan}</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                         <Card className="bg-card/50">
                            <CardHeader className="flex-row items-center gap-4 p-4">
                                <Icons.testTube className="h-8 w-8 text-accent flex-shrink-0" />
                                <div>
                                    <CardTitle className="text-base font-bold">Fertilizer Use</CardTitle>
                                    <CardDescription className="text-sm">{insights.fertilizerUse}</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                         <Card className="bg-card/50">
                            <CardHeader className="flex-row items-center gap-4 p-4">
                                <Icons.calendar className="h-8 w-8 text-accent flex-shrink-0" />
                                <div>
                                    <CardTitle className="text-base font-bold">Sowing Time</CardTitle>
                                    <CardDescription className="text-sm">{insights.sowingTime}</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                    </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
