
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


const indiaStates = [
    { lat: 34.0836, lng: 74.7973, name: 'Jammu and Kashmir' },
    { lat: 31.1048, lng: 77.1734, name: 'Himachal Pradesh' },
    { lat: 30.7333, lng: 76.7794, name: 'Chandigarh' },
    { lat: 30.9010, lng: 75.8573, name: 'Punjab' },
    { lat: 29.9700, lng: 78.1600, name: 'Uttarakhand' },
    { lat: 29.3578, lng: 76.9935, name: 'Haryana' },
    { lat: 28.7041, lng: 77.1025, name: 'Delhi' },
    { lat: 27.1767, lng: 78.0081, name: 'Uttar Pradesh' },
    { lat: 26.9124, lng: 75.7873, name: 'Rajasthan' },
    { lat: 23.0225, lng: 72.5714, name: 'Gujarat' },
    { lat: 23.2599, lng: 77.4126, name: 'Madhya Pradesh' },
    { lat: 21.2787, lng: 81.8661, name: 'Chhattisgarh' },
    { lat: 25.5941, lng: 85.1376, name: 'Bihar' },
    { lat: 23.6102, lng: 85.2799, name: 'Jharkhand' },
    { lat: 22.5726, lng: 88.3639, name: 'West Bengal' },
    { lat: 27.5330, lng: 88.5122, name: 'Sikkim' },
    { lat: 26.1445, lng: 91.7362, name: 'Assam' },
    { lat: 27.0259, lng: 93.6136, name: 'Arunachal Pradesh' },
    { lat: 25.9304, lng: 93.9363, name: 'Nagaland' },
    { lat: 25.6737, lng: 94.1149, name: 'Manipur' },
    { lat: 23.8361, lng: 92.7129, name: 'Mizoram' },
    { lat: 23.7104, lng: 91.8338, name: 'Tripura' },
    { lat: 25.5788, lng: 91.8933, name: 'Meghalaya' },
    { lat: 20.9517, lng: 85.0985, name: 'Odisha' },
    { lat: 19.0760, lng: 72.8777, name: 'Maharashtra' },
    { lat: 18.5204, lng: 73.8567, name: 'Pune' },
    { lat: 17.3850, lng: 78.4867, name: 'Telangana' },
    { lat: 15.2993, lng: 74.1240, name: 'Goa' },
    { lat: 12.9716, lng: 77.5946, name: 'Karnataka' },
    { lat: 15.9129, lng: 79.7400, name: 'Andhra Pradesh' },
    { lat: 10.8505, lng: 76.2711, name: 'Kerala' },
    { lat: 11.9416, lng: 79.8083, name: 'Puducherry' },
    { lat: 13.0827, lng: 80.2707, name: 'Tamil Nadu' },
    { lat: 11.6234, lng: 92.7265, name: 'Andaman and Nicobar Islands' },
    { lat: 10.5937, lng: 72.6417, name: 'Lakshadweep' },
    { lat: 34.1526, lng: 77.5771, name: 'Ladakh' },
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

interface MapViewProps {
    locations?: string[];
}

export function MapView({ locations }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const specialMarkersRef = useRef<L.Marker[]>([]);

  // Initialize map
  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapRef.current!).setView([22.5937, 78.9629], 5);

        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        }).addTo(mapInstanceRef.current);

        const newMarkers: L.Marker[] = [];
        indiaStates.forEach(state => {
            const icon = L.divIcon({
              className: 'custom-div-icon',
              html: `<div class="font-bold text-white" style="text-shadow: 0 0 3px black, 0 0 3px black;">${state.name}</div><img src="https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png" class="leaflet-marker-icon">`,
              iconSize: [25, 41],
              iconAnchor: [12, 41],
            });

            const marker = L.marker([state.lat, state.lng], { icon }).addTo(mapInstanceRef.current!);
            newMarkers.push(marker);
            
            const popup = L.popup({ minWidth: 200 }).setContent(createPopupContent(state.name, null, false));
            marker.bindPopup(popup);

            marker.on('click', async () => {
                popup.setContent(createPopupContent(state.name, null, true));
                popup.update();

                try {
                    const data = await getLocationData({ location: state.name });
                    popup.setContent(createPopupContent(state.name, data, false));
                    popup.update();
                } catch (error) {
                    console.error("Failed to get location data:", error);
                    popup.setContent(`<h3 class="font-headline text-lg">${state.name}</h3><p class="text-destructive">Could not load data.</p>`);
                    popup.update();
                }
            });
        });
        markersRef.current = newMarkers;
    }

    return () => {
        if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }
    }
  }, []);

  // Handle location updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear previous special markers
    specialMarkersRef.current.forEach(marker => map.removeLayer(marker));
    specialMarkersRef.current = [];

    if (locations && locations.length > 0) {
      const locationStates = indiaStates.filter(state => 
        locations.some(loc => state.name.toLowerCase().includes(loc.toLowerCase()))
      );

      if (locationStates.length > 0) {
        const bounds = L.latLngBounds(locationStates.map(s => [s.lat, s.lng]));
        map.fitBounds(bounds, { padding: [50, 50] });

        const specialIcon = L.icon({
            iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41],
            className: 'hue-rotate-[240deg] saturate-200'
        });

        locationStates.forEach(state => {
            const marker = L.marker([state.lat, state.lng], { icon: specialIcon }).addTo(map);
            marker.bindPopup(`<b>${state.name}</b><br>Recommended for cultivation.`);
            specialMarkersRef.current.push(marker);
        });
      }
    }

  }, [locations]);


  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.globe /> Satellite Map of India
        </CardTitle>
        <CardDescription>
          Explore India with satellite imagery. Click on a state marker for agricultural data or use Crop Suitability to highlight regions.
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
