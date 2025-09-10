"use client";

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

const soilData = [
    { name: 'Nitrogen', value: 120, fill: 'hsl(var(--chart-1))' },
    { name: 'Phosphorus', value: 50, fill: 'hsl(var(--chart-2))' },
    { name: 'Potassium', value: 150, fill: 'hsl(var(--chart-4))' },
];

export function DataVisualization() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <Icons.chart /> Data Visualization
        </CardTitle>
        <CardDescription>
          Historical trends and soil composition analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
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
            <h4 className="font-headline text-lg">Soil Composition (ppm)</h4>
            <ChartContainer config={{}} className="h-[200px] w-full">
                <BarChart data={soilData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={80} />
                    <ChartTooltip
                        content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="value" layout="vertical" radius={4} />
                </BarChart>
            </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
