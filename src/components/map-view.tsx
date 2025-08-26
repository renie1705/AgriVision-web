"use client";

import { useRef, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import { Badge } from "@/components/ui/badge";

// Leaflet's default icons don't work well with bundlers, so we fix the path.
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});


export function MapView() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapRef.current!).setView([34.0522, -118.2437], 10);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapInstanceRef.current);
    }

    return () => {
        if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }
    }
  }, []);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.map /> Regional Insights
        </CardTitle>
        <CardDescription>
          Aggregated crop health and yield predictions by region.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-[400px] rounded-lg overflow-hidden bg-muted">
          <div ref={mapRef} className="h-full w-full" />
          <div className="absolute top-1/4 left-1/4 z-10">
            <div className="relative">
              <div className="absolute -inset-2 bg-primary/50 rounded-full animate-ping"></div>
              <Badge variant="default" className="relative bg-primary text-primary-foreground">Region A: High Yield</Badge>
            </div>
          </div>
           <div className="absolute top-1/2 left-3/4 z-10">
            <div className="relative">
              <div className="absolute -inset-2 bg-destructive/50 rounded-full animate-ping delay-500"></div>
              <Badge variant="destructive" className="relative">Region B: Pest Alert</Badge>
            </div>
          </div>
           <div className="absolute bottom-1/4 left-1/2 z-10">
            <div className="relative">
                <div className="absolute -inset-2 bg-accent/50 rounded-full animate-ping delay-1000"></div>
                <Badge className="relative bg-accent text-accent-foreground">Region C: Needs Water</Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
