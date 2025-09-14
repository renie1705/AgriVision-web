
'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Icons } from '@/components/icons';
import { getPersonalizedInsights } from '@/app/actions';
import type { PersonalizedInsightsOutput } from '@/ai/flows/personalized-insights';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import Image from 'next/image';
import { Skeleton } from './ui/skeleton';

export function PersonalizedInsights() {
  const [insights, setInsights] = useState<PersonalizedInsightsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dataSample, setDataSample] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            // Create a sample: header + first 5 rows
            const lines = text.split('\n');
            const sample = lines.slice(0, 6).join('\n');
            setDataSample(sample);
            setInsights(null);
            setError(null);
        };
        reader.readAsText(file);
    }
  };

  const handleAnalyzeClick = async () => {
    if (!dataSample) {
      setError('Please select a CSV file first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setInsights(null);

    try {
      const result = await getPersonalizedInsights({ dataSample });
      setInsights(result);
    } catch (err) {
      setError('Failed to analyze the dataset. The AI model may be busy. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChooseAnother = () => {
    setFileName(null);
    setDataSample(null);
    setInsights(null);
    setError(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.search className="text-primary" /> Personalized Insights
        </CardTitle>
        <CardDescription>
          Upload your own CSV dataset to get AI-powered summaries and insights.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!fileName ? (
           <div className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 text-center h-48">
            <Icons.upload className="h-10 w-10 text-muted-foreground" />
             <p className="mt-4 text-sm text-muted-foreground">
               Upload a CSV file to begin
             </p>
             <Button
               className="mt-4"
               onClick={() => fileInputRef.current?.click()}
             >
               Choose File
             </Button>
             <Input
               type="file"
               ref={fileInputRef}
               className="hidden"
               accept=".csv"
               onChange={handleFileChange}
             />
           </div>
        ) : (
            <div className="space-y-4">
                <div className="flex items-center gap-3 bg-muted p-3 rounded-md">
                    <Icons.bookText className="h-6 w-6 text-primary" />
                    <div>
                        <p className="font-medium">{fileName}</p>
                        <p className="text-sm text-muted-foreground">Using header and first 5 rows for analysis.</p>
                    </div>
                </div>
                {error && (
                    <Alert variant="destructive">
                        <AlertTitle>Analysis Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                <div className="flex gap-2">
                    <Button onClick={handleAnalyzeClick} disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Icons.spinner className="animate-spin mr-2" />
                          Analyzing...
                        </>
                      ) : (
                        'Get Insights'
                      )}
                    </Button>
                    <Button variant="outline" onClick={handleChooseAnother} disabled={isLoading}>
                      Choose Another
                    </Button>
                </div>
            </div>
        )}
      </CardContent>
      {isLoading && (
        <CardFooter className="flex flex-col items-start gap-4">
            <Skeleton className="h-5 w-1/3" />
            <div className="space-y-2 w-full">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </div>
            <Skeleton className="h-5 w-1/2" />
            <div className="space-y-2 w-full">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
            </div>
        </CardFooter>
      )}
      {insights && !error && (
        <CardFooter className="flex flex-col items-start gap-4">
            <div>
                <h4 className="font-semibold text-lg">Dataset Summary</h4>
                <p className="text-muted-foreground text-sm">{insights.datasetSummary}</p>
            </div>

            <div>
                <h4 className="font-semibold text-lg">Potential Key Insights</h4>
                <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2 text-sm">
                    {insights.keyInsights.map((insight, index) => (
                    <li key={index}>{insight}</li>
                    ))}
                </ul>
            </div>
             <div>
                <h4 className="font-semibold text-lg">Recommended Visualizations</h4>
                <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2 text-sm">
                    {insights.recommendedVisualizations.map((viz, index) => (
                    <li key={index}>{viz}</li>
                    ))}
                </ul>
            </div>
        </CardFooter>
      )}
    </Card>
  );
}
