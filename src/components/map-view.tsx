
"use client";

import { useRef, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import { getLocationData } from "@/app/actions";
import type { LocationDataOutput } from "@/lib/schemas/location-data";

// Leaflet's default icons don't work well with bundlers, so we fix the path.
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const worldCountries = [
    { lat: 35.8617, lng: 104.1954, name: 'China' },
    { lat: 20.5937, lng: 78.9629, name: 'India' },
    { lat: 38.9637, lng: 35.2433, name: 'Turkey' },
    { lat: 33.8232, lng: -116.5453, name: 'United States' },
    { lat: 23.6345, lng: -102.5528, name: 'Mexico' },
    { lat: -14.2350, lng: -51.9253, name: 'Brazil' },
    { lat: 61.5240, lng: 105.3188, name: 'Russia' },
    { lat: -25.2744, lng: 133.7751, name: 'Australia' },
    { lat: 51.1657, lng: 10.4515, name: 'Germany' },
    { lat: 55.3781, lng: -3.4360, name: 'United Kingdom' },
    { lat: 46.2276, lng: 2.2137, name: 'France' },
    { lat: 36.2048, lng: 138.2529, name: 'Japan' },
    { lat: 35.9078, lng: 127.7669, name: 'South Korea' },
    { lat: 28.0339, lng: 1.6596, name: 'Algeria' },
    { lat: -30.5595, lng: 22.9375, name: 'South Africa' },
    { lat: 23.8859, lng: 45.0792, name: 'Saudi Arabia' },
    { lat: -12.0464, lng: -77.0428, name: 'Peru' },
    { lat: -38.4161, lng: -63.6167, name: 'Argentina' },
    { lat: 56.1304, lng: -106.3468, name: 'Canada' },
    { lat: 6.6111, lng: 20.9394, name: 'Central African Republic' },
    { lat: 9.0820, lng: 8.6753, name: 'Nigeria' },
    { lat: 26.8206, lng: 30.8025, name: 'Egypt' },
    { lat: 39.0742, lng: 21.8243, name: 'Greece' },
    { lat: 60.1282, lng: 18.6435, name: 'Sweden' },
    { lat: 40.4637, lng: -3.7492, name: 'Spain' },
    { lat: 41.8719, lng: 12.5674, name: 'Italy' },
    { lat: 48.3794, lng: 31.1656, name: 'Ukraine' },
    { lat: 51.5072, lng: -0.1276, name: 'United Kingdom' },
    { lat: 25.276987, lng: 55.296249, name: 'United Arab Emirates' },
    { lat: -33.9249, lng: 18.4241, name: 'South Africa' },
    { lat: 1.3521, lng: 103.8198, name: 'Singapore' },
    { lat: -40.9006, lng: 174.8860, name: 'New Zealand' },
];


const createPopupContent = (title: string, data: LocationDataOutput | null, isLoading: boolean) => {
    if (isLoading) {
        return `
            <div class="w-48">
                <h3 class="font-headline text-lg mb-2">${title}</h3>
                <div class="space-y-2">
                    <div class="h-4 bg-muted rounded-md animate-pulse w-3/4"></div>
                    <div class="h-4 bg-muted rounded-md animate-pulse w-1/2"></div>
                    <div class="h-4 bg-muted rounded-md animate-pulse w-full"></div>
                </div>
            </div>
        `;
    }

    if (!data) {
         return `
            <h3 class="font-headline text-lg">${title}</h3>
            <p>Click to fetch data.</p>
        `;
    }

    return `
        <div class="w-64 space-y-2">
            <h3 class="font-headline text-lg text-primary">${title}</h3>
            <div class="text-sm">
                <p><strong>Weather:</strong> ${data.weather.conditions}, ${data.weather.temperature.toFixed(0)}°C</p>
                <p><strong>Rainfall:</strong> ${data.rainfall} mm</p>
                <p><strong>Soil:</strong> ${data.soil.type}, pH ${data.soil.ph.toFixed(1)}</p>
                <p class="mt-2 pt-2 border-t border-border"><strong>Suggestion:</strong> ${data.cropSuggestion}</p>
            </div>
        </div>
    `;
};


export function MapView() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapRef.current!).setView([20, 0], 2);

        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        }).addTo(mapInstanceRef.current);

        worldCountries.forEach(country => {
            const marker = L.marker([country.lat, country.lng]).addTo(mapInstanceRef.current!);
            
            const popup = L.popup({ minWidth: 200 }).setContent(createPopupContent(country.name, null, false));
            marker.bindPopup(popup);

            marker.on('click', async () => {
                popup.setContent(createPopupContent(country.name, null, true));
                popup.update();

                try {
                    const data = await getLocationData({ location: country.name });
                    popup.setContent(createPopupContent(country.name, data, false));
                    popup.update();
                } catch (error) {
                    console.error("Failed to get location data:", error);
                    popup.setContent(`<h3 class="font-headline text-lg">${country.name}</h3><p class="text-destructive">Could not load data.</p>`);
                    popup.update();
                }
            });
        });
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
          <Icons.globe /> Satellite World Map
        </CardTitle>
        <CardDescription>
          Explore the world with satellite imagery. Click on a country marker for agricultural data.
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
