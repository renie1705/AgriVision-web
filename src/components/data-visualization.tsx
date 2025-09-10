
"use client";

import type { CropSoilRecommendationsOutput } from "@/ai/flows/crop-soil-recommendations";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Icons } from "@/components/icons";
import { Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, XAxis, YAxis, Legend, ResponsiveContainer } from "recharts";


const yieldData = [
  { year: "2019", yield: 3.5 },
  { year: "2020", yield: 3.8 },
  { year: "2021", yield: 4.1 },
  { year: "2022", yield: 3.9 },
  { year: "2023", yield: 4.2 },
];

const defaultSoilData = [
    { name: 'Nitrogen', value: 120, fill: 'hsl(var(--chart-1))' },
    { name: 'Phosphorus', value: 50, fill: 'hsl(var(--chart-2))' },
    { name: 'Potassium', value: 150, fill: 'hsl(var(--chart-4))' },
];

const parseValue = (value: string) => {
    const match = value.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[0]) : 0;
}


interface DataVisualizationProps {
    cropRecommendations: CropSoilRecommendationsOutput | null;
}

export function DataVisualization({ cropRecommendations }: DataVisualizationProps) {

  const recommendationData = cropRecommendations
    ? cropRecommendations.map(rec => ({
        name: rec.location,
        Nitrogen: parseValue(rec.idealSoil.nitrogen),
        Phosphorus: parseValue(rec.idealSoil.phosphorus),
        Potassium: parseValue(rec.idealSoil.potassium),
        Moisture: parseValue(rec.idealSoil.moisture),
      }))
    : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <Icons.chart /> Data Visualization
        </CardTitle>
        <CardDescription>
          {cropRecommendations ? "Ideal soil composition and moisture for recommended locations." : "Historical trends and general soil composition."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {cropRecommendations && recommendationData.length > 0 ? (
            <div className="space-y-8">
                <div>
                    <h4 className="font-headline text-lg">Ideal Soil Nutrients (ppm)</h4>
                    <ChartContainer config={{}} className="h-[250px] w-full">
                        <BarChart data={recommendationData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Legend />
                            <Bar dataKey="Nitrogen" fill="hsl(var(--chart-1))" radius={4} />
                            <Bar dataKey="Phosphorus" fill="hsl(var(--chart-2))" radius={4} />
                            <Bar dataKey="Potassium" fill="hsl(var(--chart-4))" radius={4} />
                        </BarChart>
                    </ChartContainer>
                </div>
                 <div>
                    <h4 className="font-headline text-lg">Ideal Soil Moisture (%)</h4>
                    <ChartContainer config={{}} className="h-[250px] w-full">
                         <BarChart data={recommendationData} layout="vertical" margin={{ top: 20, right: 20, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis dataKey="name" type="category" width={80} />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Legend />
                            <Bar dataKey="Moisture" fill="hsl(var(--chart-3))" radius={4} />
                        </BarChart>
                    </ChartContainer>
                </div>
            </div>
        ) : (
            <>
                <div>
                  <h4 className="font-headline text-lg">Yield Trend (t/ha)</h4>
                  <ChartContainer config={{}} className="h-[200px] w-full">
                    <LineChart data={yieldData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis />
                      <ChartTooltip
                        content={<ChartTooltipContent indicator="line" />}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="yield" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
                    </LineChart>
                  </ChartContainer>
                </div>
                <div>
                    <h4 className="font-headline text-lg">General Soil Composition</h4>
                     <ChartContainer config={{}} className="h-[200px] w-full">
                        <PieChart>
                            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                            <Pie
                                data={defaultSoilData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={50}
                                strokeWidth={5}
                            >
                            </Pie>
                        </PieChart>
                     </ChartContainer>
                </div>
            </>
        )}
      </CardContent>
    </Card>
  );
}
