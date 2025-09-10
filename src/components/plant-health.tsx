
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
import { analyzePlantHealth } from '@/app/actions';
import type { PlantHealthOutput } from '@/ai/flows/plant-diagnosis';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Badge } from './ui/badge';
import Image from 'next/image';
import { Skeleton } from './ui/skeleton';

export function PlantHealth() {
  const [analysis, setAnalysis] = useState<PlantHealthOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
        setAnalysis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeClick = async () => {
    if (!previewImage) {
      setError('Please select an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await analyzePlantHealth({ photoDataUri: previewImage });
      setAnalysis(result);
    } catch (err) {
      setError('Failed to analyze the plant image. The AI model may be busy. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChooseAnother = () => {
    setPreviewImage(null);
    setAnalysis(null);
    setError(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.leaf className="text-primary" /> Plant Health Analysis
        </CardTitle>
        <CardDescription>
          Upload a photo of a plant to check its health and get recovery advice.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!previewImage ? (
           <div className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 text-center h-48">
            <Icons.upload className="h-10 w-10 text-muted-foreground" />
             <p className="mt-4 text-sm text-muted-foreground">
               Upload a photo to begin
             </p>
             <Button
               className="mt-4"
               onClick={() => fileInputRef.current?.click()}
             >
               Choose Image
             </Button>
             <Input
               type="file"
               ref={fileInputRef}
               className="hidden"
               accept="image/*"
               onChange={handleFileChange}
             />
           </div>
        ) : (
            <div className="space-y-4">
                <div className="relative w-full aspect-video rounded-lg overflow-hidden">
                    <Image src={previewImage} alt="Plant preview" fill style={{ objectFit: 'cover' }} />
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
                        'Analyze Plant Health'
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
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-5 w-1/4" />
            <div className="space-y-2 w-full">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </div>
            <Skeleton className="h-5 w-1/3" />
            <div className="space-y-2 w-full">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </div>
        </CardFooter>
      )}
      {analysis && !error && (
        <CardFooter className="flex flex-col items-start gap-4">
            <div className='flex items-center gap-4'>
                <h3 className="font-headline text-2xl">{analysis.plantName}</h3>
                <Badge variant={analysis.isHealthy ? 'default' : 'destructive'}>
                    {analysis.isHealthy ? 'Healthy' : `Unhealthy: ${analysis.diseaseName}`}
                </Badge>
            </div>
          
            <div>
                <h4 className="font-semibold text-lg">Explanation</h4>
                <p className="text-muted-foreground">{analysis.description}</p>
            </div>

            {!analysis.isHealthy && analysis.recoverySteps.length > 0 && (
                 <div>
                    <h4 className="font-semibold text-lg">Recovery Steps</h4>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2">
                        {analysis.recoverySteps.map((step, index) => (
                        <li key={index}>{step}</li>
                        ))}
                    </ul>
                </div>
            )}
        </CardFooter>
      )}
    </Card>
  );
}
