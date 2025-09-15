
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
import { useToast } from '@/hooks/use-toast';

export function PlantHealth() {
  const [analysis, setAnalysis] = useState<PlantHealthOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPasting, setIsPasting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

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

  const handlePasteClick = async () => {
    setIsPasting(true);
    setError(null);
    try {
        const permission = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
        if (permission.state === 'denied') {
            toast({
                title: 'Clipboard Access Denied',
                description: "Please grant access for this website to read from the clipboard in your browser settings.",
                variant: 'destructive',
            });
            return;
        }

        const clipboardItems = await navigator.clipboard.read();
        const imageItem = clipboardItems.find(item => item.types.some(type => type.startsWith('image/')));

        if (imageItem) {
            const imageType = imageItem.types.find(type => type.startsWith('image/'))!;
            const blob = await imageItem.getType(imageType);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result as string);
                setAnalysis(null);
            };
            reader.readAsDataURL(blob);
        } else {
            toast({
                title: 'No Image in Clipboard',
                description: "Couldn't find an image in your clipboard. Please copy an image first.",
                variant: 'destructive',
            });
        }
    } catch (err: any) {
        console.error('Failed to read from clipboard:', err);
        setError('Failed to read from clipboard. Please make sure you have granted permission.');
    } finally {
        setIsPasting(false);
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
               Upload a photo or paste an image to begin
             </p>
             <div className="flex gap-2 mt-4">
                <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isPasting}
                >
                    Choose Image
                </Button>
                <Button
                    variant="outline"
                    onClick={handlePasteClick}
                    disabled={isPasting}
                >
                    {isPasting ? <Icons.spinner className="animate-spin" /> : 'Paste Image'}
                </Button>
             </div>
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
