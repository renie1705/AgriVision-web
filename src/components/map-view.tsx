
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
        mapInstanceRef.current = L.map(mapRef.current!).setView([28, 0], 2.5);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapInstanceRef.current);

        // World Markers
        L.marker([34, 113]).addTo(mapInstanceRef.current)
            .bindPopup('<b>China (East)</b><br>Major producer of Rice, Wheat, and Corn.');
        L.marker([41, -99]).addTo(mapInstanceRef.current)
            .bindPopup('<b>USA (Midwest)</b><br>Major producer of Corn and Soybeans.');
        L.marker([-14, -51]).addTo(mapInstanceRef.current)
            .bindPopup('<b>Brazil</b><br>Major producer of Soybeans and Sugarcane.');
        L.marker([60, 105]).addTo(mapInstanceRef.current)
            .bindPopup('<b>Russia</b><br>Major producer of Wheat and Barley.');

        // Indian markers
        L.marker([30.7333, 76.7794]).addTo(mapInstanceRef.current)
            .bindPopup('<b>Punjab, India</b><br>High cultivation of Wheat and Rice.').openPopup();
        L.marker([22, 79]).addTo(mapInstanceRef.current)
            .bindPopup('<b>Central India</b><br>High cultivation of Soybeans and Cotton.');
        L.marker([19.0760, 72.8777]).addTo(mapInstanceRef.current)
            .bindPopup('<b>Maharashtra, India</b><br>High cultivation of Sugarcane and Cotton.');
        L.marker([14, 77]).addTo(mapInstanceRef.current)
            .bindPopup('<b>Southern India</b><br>High cultivation of Rice, Spices, and Coconut.');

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
          <Icons.map /> Global & Local Crop Cultivation
        </CardTitle>
        <CardDescription>
          Highest produced and cultivating crops by region.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-[400px] rounded-lg overflow-hidden bg-muted">
          <div ref={mapRef} className="h-full w-full" />
        </div>
      </CardContent>
    </Card>
  );
}
