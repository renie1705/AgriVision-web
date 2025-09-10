
'use client';

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import { getLocationData } from "@/app/actions";
import type { LocationDataOutput } from "@/lib/schemas/location-data";
import { Skeleton } from "./ui/skeleton";
import { useToast } from "@/hooks/use-toast";

type OverviewData = {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
};

export function OverviewCards() {
  const [data, setData] = useState<OverviewData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchLocationAndData = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            await fetchData(`Your Location`, { latitude, longitude });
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
    };

    const fetchData = async (locationName: string, coords?: { latitude: number; longitude: number; }) => {
      try {
        setLoading(true);
        const locationData: LocationDataOutput = await getLocationData(
            coords ? { latitude: coords.latitude, longitude: coords.longitude } : { location: locationName }
        );
        
        const overviewData: OverviewData[] = [
          {
            title: "Crop Suggestion",
            value: locationData.cropSuggestion,
            icon: <Icons.sprout className="h-6 w-6 text-primary" />,
            description: `For ${locationName}`,
          },
          {
            title: "Soil Health",
            value: locationData.soil.type,
            icon: <Icons.leaf className="h-6 w-6 text-primary" />,
            description: `Avg. pH: ${locationData.soil.ph.toFixed(1)}`,
          },
          {
            title: "Weather Outlook",
            value: locationData.weather.conditions,
            icon: <Icons.sun className="h-6 w-6 text-primary" />,
            description: `Temp: ${locationData.weather.temperature.toFixed(0)}°C`,
          },
          {
            title: "Annual Rainfall",
            value: `${locationData.rainfall} mm`,
            icon: <Icons.rain className="h-6 w-6 text-primary" />,
            description: "Average for the region",
          },
        ];
        setData(overviewData);
      } catch (error) {
        console.error("Failed to fetch overview data:", error);
        setData([
            { title: "Avg. Yield", value: "N/A", icon: <Icons.sprout className="h-6 w-6 text-primary" />, description: "Could not load data" },
            { title: "Soil Health", value: "N/A", icon: <Icons.leaf className="h-6 w-6 text-primary" />, description: "Could not load data" },
            { title: "Weather Outlook", value: "N/A", icon: <Icons.sun className="h-6 w-6 text-primary" />, description: "Could not load data" },
            { title: "Watering Needs", value: "N/A", icon: <Icons.rain className="h-6 w-6 text-primary" />, description: "Could not load data" },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchLocationAndData();
  }, [toast]);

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

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {data?.map((item) => (
        <Card key={item.title}>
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
      ))}
    </div>
  );
}
