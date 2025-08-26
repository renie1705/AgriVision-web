
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Icons } from "@/components/icons";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const seasonData: { [key: string]: { season: string; guidelines: string[]; color: string; } } = {
    '1-2024': { 
        season: 'Rabi (Winter)', 
        guidelines: [
            "Continue irrigation for standing crops.",
            "Monitor for frost and protect sensitive plants.",
            "Harvest late-sown mustard and gram."
        ],
        color: 'bg-blue-200/50 dark:bg-blue-800/50'
    },
    '2-2024': { 
        season: 'Rabi (Harvest)', 
        guidelines: [
            "Harvesting of wheat, barley, and gram begins.",
            "Prepare for Zaid crop sowing.",
            "Ensure proper drying of harvested produce."
        ],
        color: 'bg-yellow-200/50 dark:bg-yellow-800/50'
    },
    '3-2024': { 
        season: 'Zaid (Summer)', 
        guidelines: [
            "Sowing of summer vegetables, moong, and urad.",
            "Frequent irrigation is necessary due to heat.",
            "Land preparation for the upcoming Kharif season."
        ],
        color: 'bg-orange-200/50 dark:bg-orange-800/50'
    },
    '4-2024': { 
        season: 'Zaid (Summer)', 
        guidelines: [
            "Harvesting of winter wheat completes.",
            "Continue care for Zaid crops.",
            "Monitor for pests attracted by rising temperatures."
        ],
        color: 'bg-orange-200/50 dark:bg-orange-800/50'
    },
    '5-2024': { 
        season: 'Zaid (Harvest)', 
        guidelines: [
            "Harvesting of Zaid crops.",
            "Begin deep ploughing of fields for Kharif.",
            "Prepare seedbeds for rice."
        ],
        color: 'bg-yellow-200/50 dark:bg-yellow-800/50'
    },
    '6-2024': { 
        season: 'Kharif (Monsoon)', 
        guidelines: [
            "Sowing of rice, cotton, and maize with monsoon onset.",
            "Ensure proper drainage in fields.",
            "Monitor for early pests and diseases."
        ],
        color: 'bg-green-300/50 dark:bg-green-800/50'
    },
    '7-2024': { 
        season: 'Kharif (Monsoon)', 
        guidelines: [
            "Continue sowing for late varieties.",
            "Weeding and fertilizer application.",
            "Water management is crucial."
        ],
        color: 'bg-green-300/50 dark:bg-green-800/50'
    },
    '8-2024': { 
        season: 'Kharif (Monsoon)', 
        guidelines: [
            "Top-dressing of urea for standing crops.",
            "Vigilance for pests like stem borer in rice.",
            "Inter-cultural operations."
        ],
        color: 'bg-green-300/50 dark:bg-green-800/50'
    },
    '9-2024': { 
        season: 'Kharif (Harvest)', 
        guidelines: [
            "Harvesting of early maturing crops like bajra.",
            "Prepare for Rabi crop sowing.",
            "Select good quality seeds for next season."
        ],
        color: 'bg-yellow-200/50 dark:bg-yellow-800/50'
    },
    '10-2024': { 
        season: 'Rabi (Winter)', 
        guidelines: [
            "Sowing of wheat, barley, and mustard.",
            "Harvesting of paddy and other Kharif crops.",
            "Manage crop residue effectively."
        ],
        color: 'bg-blue-200/50 dark:bg-blue-800/50'
    },
    '11-2024': { 
        season: 'Rabi (Winter)', 
        guidelines: [
            "First irrigation for wheat crop is critical.",
            "Weed control in early-sown crops.",
            "Protect young plants from pests."
        ],
        color: 'bg-blue-200/50 dark:bg-blue-800/50'
    },
    '12-2024': { 
        season: 'Rabi (Winter)', 
        guidelines: [
            "Second irrigation and fertilizer application.",
            "Monitor for yellow rust in wheat.",
            "Maintain proper soil moisture."
        ],
        color: 'bg-blue-200/50 dark:bg-blue-800/50'
    },
};


function getSeasonForDate(date: Date) {
    const monthKey = `${date.getMonth() + 1}-${date.getFullYear()}`;
    return seasonData[monthKey] ?? null;
}

export function PlantingCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const seasonInfo = date ? getSeasonForDate(date) : null;
  const guidelines = seasonInfo ? seasonInfo.guidelines : ["Select a date to see seasonal guidelines."];
  
  const modifiers: any = {};
  const modifiersClassNames: Record<string, string> = {
    selected: 'bg-accent text-accent-foreground'
  };

  for (const key in seasonData) {
      const [month, year] = key.split('-').map(Number);
      const seasonInfo = seasonData[key];
      const modifierName = `season-${month}-${year}`;
      modifiers[modifierName] = {
          from: new Date(year, month - 1, 1),
          to: new Date(year, month - 1, 31)
      };
      modifiersClassNames[modifierName] = seasonInfo.color;
  }
  
  const DayWithTooltip = ({ date, ...props }: {date: Date, displayMonth: Date}) => {
    const season = getSeasonForDate(date);
    if (season) {
      return (
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="w-full h-full flex items-center justify-center">
                {props.children}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{season.season}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    return <>{props.children}</>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <Icons.calendar /> Planting Calendar
        </CardTitle>
        <CardDescription>
          Seasonal guidelines for crop management in India.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          className="rounded-md border"
          modifiers={modifiers}
          modifiersClassNames={modifiersClassNames}
          components={{
            Day: DayWithTooltip
          }}
        />
        <div className="mt-4 p-4 bg-muted/50 rounded-lg w-full text-sm">
            <h4 className="font-bold font-headline">
                {seasonInfo ? `${seasonInfo.season} Season Guidelines` : 'Guidelines'}
            </h4>
            <p className="text-xs text-muted-foreground mb-2">
                For {date?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) ?? 'the selected month'}
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground">
                {guidelines.map((guideline, index) => (
                    <li key={index}>{guideline}</li>
                ))}
            </ul>
             <div className="flex flex-wrap gap-4 mt-4 text-xs">
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-green-300/50 border"></span> Kharif</div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-orange-200/50 border"></span> Zaid</div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-yellow-200/50 border"></span> Harvest</div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-blue-200/50 border"></span> Rabi</div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
