
'use client';

import { useState, useRef, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icons } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, ScatterChart, Scatter, ZAxis, Tooltip as RechartsTooltip } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui/chart';
import { Skeleton } from './ui/skeleton';

// Define a type for our data records
type DataRecord = { [key: string]: any };

export function DatasetVisualizer() {
  const [data, setData] = useState<DataRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);
      setFileName(file.name);
      setError(null);
      setData(null);

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.trim().split('\n');
          const header = lines[0].split(',').map(h => h.trim());
          const records: DataRecord[] = [];

          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            if (values.length === header.length) {
              const record: DataRecord = {};
              header.forEach((h, index) => {
                const value = values[index];
                // Attempt to convert to number if it's not empty and is a valid number
                record[h] = !isNaN(parseFloat(value)) && isFinite(Number(value)) ? parseFloat(value) : value;
              });
              records.push(record);
            }
          }
          setData(records);
        } catch (err) {
          console.error(err);
          setError("Failed to parse the CSV file. Please ensure it is correctly formatted.");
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
    setData(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const { categoryKey, numericKeys } = useMemo(() => {
    if (!data || data.length === 0) return { categoryKey: null, numericKeys: [] };
    const keys = Object.keys(data[0]);
    const catKey = keys.find(key => typeof data[0][key] === 'string' && key.toLowerCase().includes('label')) || keys.find(key => typeof data[0][key] === 'string');
    const numKeys = keys.filter(key => typeof data[0][key] === 'number' && key !== catKey);
    return { categoryKey: catKey, numericKeys: numKeys };
  }, [data]);


  const aggregatedData = useMemo(() => {
    if (!data || !categoryKey || numericKeys.length < 1) return [];
    
    const numericKey = numericKeys.find(k => k.toLowerCase().includes('rain')) || numericKeys[0];
    if (!numericKey) return [];


    const aggregation: { [key: string]: { sum: number, count: number } } = {};

    data.forEach(record => {
      const category = record[categoryKey];
      const value = record[numericKey];

      if (category && typeof value === 'number') {
        if (!aggregation[category]) {
          aggregation[category] = { sum: 0, count: 0 };
        }
        aggregation[category].sum += value;
        aggregation[category].count += 1;
      }
    });

    return Object.keys(aggregation).map(category => ({
      [categoryKey]: category,
      [numericKey]: aggregation[category].sum / aggregation[category].count,
    }));

  }, [data, categoryKey, numericKeys]);

  const scatterData = useMemo(() => {
     if (!data || !categoryKey || numericKeys.length < 2) return null;
     const xKey = numericKeys.find(k => k.toLowerCase().includes('temp')) || numericKeys[0];
     const yKey = numericKeys.find(k => k.toLowerCase().includes('hum')) || numericKeys[1];
     return { data, xKey, yKey, categoryKey };
  }, [data, categoryKey, numericKeys]);


  const colorPalette = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.chart className="text-primary" /> Dataset Visualizer
        </CardTitle>
        <CardDescription>
          Upload a CSV file (like Crop_recommendation.csv) to automatically generate visualizations.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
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
                </div>
            </div>
            {error && <Alert variant="destructive"><AlertTitle>Error</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
            <Button variant="outline" onClick={handleChooseAnother} disabled={isLoading}>
                Choose Another File
            </Button>
          </div>
        )}
      </CardContent>
        {isLoading && (
            <CardFooter>
                <div className="w-full space-y-4">
                    <Skeleton className="h-8 w-1/3" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </CardFooter>
        )}
      {data && !isLoading && !error && (
        <CardFooter className="flex flex-col items-start gap-6">
          {aggregatedData.length > 0 && categoryKey && (
            <div className="w-full">
              <h4 className="font-semibold text-lg mb-2">Average '{numericKeys.find(k => k.toLowerCase().includes('rain')) || numericKeys[0]}' per '{categoryKey}'</h4>
              <ChartContainer config={{}} className="h-[250px] w-full">
                <BarChart data={aggregatedData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey={categoryKey} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey={numericKeys.find(k => k.toLowerCase().includes('rain')) || numericKeys[0]} fill="hsl(var(--chart-1))" radius={4} />
                </BarChart>
              </ChartContainer>
            </div>
          )}

          {scatterData && (
             <div className="w-full">
                <h4 className="font-semibold text-lg mb-2">'{scatterData.xKey}' vs. '{scatterData.yKey}'</h4>
                <ChartContainer config={{}} className="h-[250px] w-full">
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -10 }}>
                        <CartesianGrid />
                        <XAxis type="number" dataKey={scatterData.xKey} name={scatterData.xKey} />
                        <YAxis type="number" dataKey={scatterData.yKey} name={scatterData.yKey} />
                        <ZAxis dataKey={scatterData.categoryKey} name={scatterData.categoryKey} />
                        <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                        <Legend />
                        {Array.from(new Set(data.map(d => d[scatterData.categoryKey]))).filter(c => c).map((category, i) => (
                           <Scatter 
                            key={String(category)} 
                            name={String(category)} 
                            data={data.filter(d => d[scatterData.categoryKey] === category)} 
                            fill={colorPalette[i % colorPalette.length]} />
                        ))}
                    </ScatterChart>
                </ChartContainer>
            </div>
          )}
           {!aggregatedData.length && !scatterData && (
                 <Alert>
                    <AlertTitle>No Visualizations</AlertTitle>
                    <AlertDescription>Could not automatically generate visualizations. Please ensure your CSV has at least one text/category column (like 'label') and two numeric columns (like 'temperature', 'rainfall').</AlertDescription>
                </Alert>
           )}
        </CardFooter>
      )}
    </Card>
  );
}
