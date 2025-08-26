
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Icons } from "@/components/icons";

const plantingData = {
    '6-2024': {
        preparation: { start: new Date(2024, 5, 1), end: new Date(2024, 5, 10) },
        planting: { start: new Date(2024, 5, 11), end: new Date(2024, 5, 20) },
        harvesting: { start: new Date(2024, 8, 15), end: new Date(2024, 8, 30) },
    },
    '7-2024': {
        planting: { start: new Date(2024, 6, 5), end: new Date(2024, 6, 15) },
    }
}

function getGuidelinesForDate(date: Date) {
    const monthKey = `${date.getMonth() + 1}-${date.getFullYear()}`;
    const data = plantingData[monthKey as keyof typeof plantingData];
    if (!data) return ["No specific guidelines for this month."];

    if (date >= data.preparation?.start && date <= data.preparation?.end) {
        return [
            "Soil Preparation Phase.",
            "Enrich soil with compost and organic matter.",
            "Test soil pH and adjust if necessary.",
        ];
    }
    if (date >= data.planting?.start && date <= data.planting?.end) {
        return [
            "Optimal Planting Window.",
            "Sow seeds at the recommended depth.",
            "Ensure proper spacing between seeds/plants.",
            "Water thoroughly after planting."
        ];
    }
    if (date >= data.harvesting?.start && date <= data.harvesting?.end) {
        return [
            "Harvesting Period.",
            "Harvest crops at peak maturity.",
            "Handle produce carefully to avoid damage.",
        ];
    }

    return ["Select a date to see specific guidelines."];
}


export function PlantingCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const modifiers = {
      preparation: plantingData['6-2024'].preparation,
      planting: plantingData['6-2024'].planting,
      harvesting: plantingData['6-2024'].harvesting,
      ...plantingData['7-2024'],
  };

  const guidelines = date ? getGuidelinesForDate(date) : ["Select a date to see guidelines."];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <Icons.calendar /> Planting Calendar
        </CardTitle>
        <CardDescription>
          Dynamic planting guidelines based on predictions.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className="rounded-md border"
          modifiers={modifiers}
          modifiersClassNames={{
            preparation: 'bg-yellow-200/50 dark:bg-yellow-800/50',
            planting: 'bg-primary/20 dark:bg-primary/50',
            harvesting: 'bg-green-300/50 dark:bg-green-800/50',
            selected: 'bg-accent text-accent-foreground'
          }}
        />
        <div className="mt-4 p-4 bg-muted/50 rounded-lg w-full text-sm">
            <h4 className="font-bold font-headline">Guidelines for {date?.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) ?? 'Today'}</h4>
            <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground">
                {guidelines.map((guideline, index) => (
                    <li key={index}>{guideline}</li>
                ))}
            </ul>
             <div className="flex flex-wrap gap-4 mt-4 text-xs">
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-yellow-200/50 border"></span> Preparation</div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-primary/20 border"></span> Planting</div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-green-300/50 border"></span> Harvesting</div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
