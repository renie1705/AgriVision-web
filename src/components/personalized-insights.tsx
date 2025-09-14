
'use client';

import { useState, useRef } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icons } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Skeleton } from './ui/skeleton';
import { getPersonalizedInsights } from '@/app/actions';
import type { PersonalizedInsightsOutput } from '@/ai/flows/personalized-insights';

const MAX_SAMPLE_ROWS = 10;

export function PersonalizedInsights() {
  const [insights, setInsights] = useState<PersonalizedInsightsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        setFileName(file.name);
        setInsights(null);
        setError(null);

        const reader = new FileReader();
        reader.onload = async (e) => {
            const text = e.target?.result as string;
            // Get header and first few rows
            const lines = text.trim().split('\n');
            const sample = lines.slice(0, MAX_SAMPLE_ROWS + 1).join('\n');
            
            setIsLoading(true);
            try {
                const result = await getPersonalizedInsights({ dataSample: sample });
                setInsights(result);
            } catch (err: any) {
                setError(err.message || "Failed to get insights. The AI model may be busy.");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        reader.onerror = () => {
            setError("Failed to read the file.");
            setIsLoading(false);
        }
        reader.readAsText(file);
    }
  };

  const handleChooseAnother = () => {
    setFileName(null);
    setInsights(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const ResultSkeleton = () => (
    <div className="space-y-6">
        <div>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6 mt-1" />
        </div>
        <div>
            <Skeleton className="h-6 w-40 mb-2" />
            <Skeleton className="h-4 w-full mt-1" />
            <Skeleton className="h-4 w-full mt-1" />
        </div>
         <div>
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-full mt-1" />
            <Skeleton className="h-4 w-full mt-1" />
        </div>
    </div>
  );


  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.bot className="text-primary" /> Personalized Insights
        </CardTitle>
        <CardDescription>
          Upload a CSV to get AI-powered summaries and visualization ideas.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!fileName ? (
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 text-center h-48">
            <Icons.upload className="h-10 w-10 text-muted-foreground" />
            <p className="mt-4 text-sm text-muted-foreground">Upload a CSV file to begin</p>
            <Button className="mt-4" onClick={() => fileInputRef.current?.click()}>
              Choose File
            </Button>
            <Input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileChange} />
          </div>
        ) : (
            <div className="space-y-4">
                <div className="flex items-center gap-3 bg-muted p-3 rounded-md">
                    <Icons.bookText className="h-6 w-6 text-primary" />
                    <div>
                        <p className="font-medium">{fileName}</p>
                        <p className="text-xs text-muted-foreground">Analyzed header and first {MAX_SAMPLE_ROWS} rows.</p>
                    </div>
                </div>
                <Button variant="outline" onClick={handleChooseAnother} disabled={isLoading}>
                    Choose Another File
                </Button>
            </div>
        )}
      </CardContent>
      {(isLoading || error || insights) && (
        <CardFooter className="flex flex-col items-start gap-4">
            {isLoading && <ResultSkeleton />}
            {error && (
                <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            {insights && (
                 <div className="space-y-6 w-full">
                    <div>
                        <h4 className="font-semibold text-lg font-headline">Dataset Summary</h4>
                        <p className="text-muted-foreground text-sm">{insights.datasetSummary}</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-lg font-headline">Potential Key Insights</h4>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2 text-sm">
                            {insights.keyInsights.map((insight, i) => <li key={i}>{insight}</li>)}
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-semibold text-lg font-headline">Recommended Visualizations</h4>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2 text-sm">
                            {insights.recommendedVisualizations.map((viz, i) => <li key={i}>{viz}</li>)}
                        </ul>
                    </div>
                </div>
            )}
        </CardFooter>
      )}
    </Card>
  );
}
