
'use client';

import { useEffect, useState, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import { getLocationData } from "@/app/actions";
import type { LocationDataOutput } from "@/lib/schemas/location-data";
import { Skeleton } from "./ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { OverviewBrief } from "./overview-brief";


type OverviewCardType = "crop" | "soil" | "weather" | "rainfall";
type OverviewData = {
  id: OverviewCardType;
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
};

export function OverviewCards() {
  const [data, setData] = useState<OverviewData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchData = useCallback(async (locationName: string, coords?: { latitude: number; longitude: number; }) => {
    setLoading(true);
    setError(null);
    try {
      const locationData: LocationDataOutput = await getLocationData(
          coords ? { latitude: coords.latitude, longitude: coords.longitude } : { location: locationName }
      );
      
      const overviewData: OverviewData[] = [
        {
          id: "crop",
          title: "Crop Suggestion",
          value: locationData.cropSuggestion,
          icon: <Icons.sprout className="h-6 w-6 text-primary" />,
          description: `For ${locationData.location}`,
        },
        {
          id: "soil",
          title: "Soil Health",
          value: locationData.soil.type,
          icon: <Icons.leaf className="h-6 w-6 text-primary" />,
          description: `Avg. pH: ${locationData.soil.ph.toFixed(1)}`,
        },
        {
          id: "weather",
          title: "Weather Outlook",
          value: locationData.weather.conditions,
          icon: <Icons.sun className="h-6 w-6 text-primary" />,
          description: `Temp: ${locationData.weather.temperature.toFixed(0)}°C`,
        },
        {
          id: "rainfall",
          title: "Annual Rainfall",
          value: `${locationData.rainfall} mm`,
          icon: <Icons.rain className="h-6 w-6 text-primary" />,
          description: "Average for the region",
        },
      ];
      setData(overviewData);
    } catch (err) {
      console.error("Failed to fetch overview data:", err);
      setError("The AI model is currently overloaded. Please try again in a moment.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLocationAndData = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          // Use a default name, the flow will override it.
          await fetchData(`your location`, { latitude, longitude });
        },
        (error) => {
          console.warn(`Geolocation error: ${error.message}`);
          toast({
            title: "Location Access Denied",
            description: "Showing data for Delhi, India instead.",
            variant: "destructive"
          });
          fetchData("Delhi, India");
        }
      );
    } else {
      console.warn("Geolocation is not supported by this browser.");
      fetchData("Delhi, India");
    }
  }, [fetchData, toast]);

  useEffect(() => {
    fetchLocationAndData();
  }, [fetchLocationAndData]);

  if (loading) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array(4).fill(0).map((_, index) => (
                <Card key={index}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <Skeleton className="h-5 w-20" />
                        <Skeleton className="h-6 w-6" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-7 w-28 mb-1" />
                        <Skeleton className="h-4 w-32" />
                    </CardContent>
                </Card>
            ))}
        </div>
    );
  }

  if (error) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
         {Array(4).fill(0).map((_, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                 <CardTitle className="text-sm font-medium font-body">
                  Data Error
                </CardTitle>
                <Icons.leaf className="h-6 w-6 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-sm text-destructive">{error}</div>
                 <Button variant="link" className="p-0 h-auto mt-2 text-primary" onClick={fetchLocationAndData}>Retry</Button>
              </CardContent>
            </Card>
         ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {data?.map((item) => (
        <Dialog key={item.title}>
            <DialogTrigger asChild>
                <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium font-body">
                        {item.title}
                        </CardTitle>
                        {item.icon}
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">{item.value}</div>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                    </CardContent>
                </Card>
            </DialogTrigger>
            <OverviewBrief cardType={item.id} />
        </Dialog>
      ))}
    </div>
  );
}
