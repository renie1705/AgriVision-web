"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Icons } from "@/components/icons";

export function PlantingCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  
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
          modifiers={{
            plantingWindow: [new Date(2024, 5, 12), new Date(2024, 5, 20)],
          }}
          modifiersStyles={{
            plantingWindow: {
              backgroundColor: 'hsl(var(--primary) / 0.2)',
              color: 'hsl(var(--primary-foreground))',
            },
          }}
        />
        <div className="mt-4 p-4 bg-muted/50 rounded-lg w-full text-sm">
            <h4 className="font-bold font-headline">Guidelines for {date?.toLocaleDateString('en-US', { month: 'long' })}</h4>
            <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground">
                <li><span className="font-bold text-primary">Green area:</span> Optimal planting window.</li>
                <li>Prepare soil by adding compost.</li>
                <li>Ensure proper irrigation post-sowing.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
