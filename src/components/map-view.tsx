
"use client";

import { useRef, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import cropImageData from '@/lib/placeholder-images.json';
import { getLocationData } from "@/app/actions";
import type { LocationDataOutput } from "@/ai/flows/location-data";

// Leaflet's default icons don't work well with bundlers, so we fix the path.
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});


const createCropIcon = (imageUrl: string) => {
    return L.icon({
      iconUrl: imageUrl,
      iconSize: [40, 40], // size of the icon
      iconAnchor: [20, 40], // point of the icon which will correspond to marker's location
      popupAnchor: [0, -40], // point from which the popup should open relative to the iconAnchor
      className: 'rounded-full border-2 border-primary shadow-lg'
    });
};

const indianStates = [
    { lat: 28.6139, lng: 77.2090, name: 'Delhi' },
    { lat: 19.0760, lng: 72.8777, name: 'Maharashtra' },
    { lat: 28.6692, lng: 77.4538, name: 'Uttar Pradesh' },
    { lat: 22.5726, lng: 88.3639, name: 'West Bengal' },
    { lat: 26.8467, lng: 80.9462, name: 'Rajasthan' },
    { lat: 23.0225, lng: 72.5714, name: 'Gujarat' },
    { lat: 12.9716, lng: 77.5946, name: 'Karnataka' },
    { lat: 25.0961, lng: 85.3131, name: 'Bihar' },
    { lat: 17.3850, lng: 78.4867, name: 'Telangana' },
    { lat: 13.0827, lng: 80.2707, name: 'Tamil Nadu' },
    { lat: 23.2599, lng: 77.4126, name: 'Madhya Pradesh' },
    { lat: 8.5241, lng: 76.9366, name: 'Kerala' },
    { lat: 30.7333, lng: 76.7794, name: 'Punjab' },
    { lat: 29.9457, lng: 78.1642, name: 'Haryana' },
    { lat: 17.9689, lng: 79.5941, name: 'Andhra Pradesh' },
    { lat: 20.2961, lng: 85.8245, name: 'Odisha' },
    { lat: 23.8315, lng: 91.2868, name: 'Tripura' },
    { lat: 34.0837, lng: 74.7973, name: 'Jammu and Kashmir' },
    { lat: 26.1445, lng: 91.7362, name: 'Assam' },
    { lat: 23.7104, lng: 92.7176, name: 'Mizoram' },
    { lat: 31.1048, lng: 77.1734, name: 'Himachal Pradesh' },
    { lat: 30.0668, lng: 79.0193, name: 'Uttarakhand' },
    { lat: 21.2787, lng: 81.8661, name: 'Chhattisgarh' },
    { lat: 23.6102, lng: 85.2799, name: 'Jharkhand' },
    { lat: 24.6637, lng: 93.9063, name: 'Manipur' },
    { lat: 25.5764, lng: 91.8933, name: 'Meghalaya' },
    { lat: 27.0259, lng: 93.5982, name: 'Arunachal Pradesh' },
    { lat: 25.6750, lng: 94.1116, name: 'Nagaland' },
    { lat: 27.5330, lng: 88.5122, name: 'Sikkim' },
    { lat: 15.2993, lng: 74.1240, name: 'Goa' },
    { lat: 11.9416, lng: 79.8083, name: 'Puducherry' },
    { lat: 10.5937, lng: 72.6417, name: 'Lakshadweep' },
    { lat: 11.7401, lng: 92.6586, name: 'Andaman and Nicobar Islands' },
    { lat: 30.7333, lng: 76.7794, name: 'Chandigarh' },
    { lat: 20.4283, lng: 85.9821, name: 'Dadra and Nagar Haveli and Daman and Diu' },
    { lat: 34.1678, lng: 77.5771, name: 'Ladakh' },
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
        mapInstanceRef.current = L.map(mapRef.current!).setView([22.5937, 78.9629], 4.5);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapInstanceRef.current);

        indianStates.forEach(state => {
            const marker = L.marker([state.lat, state.lng]).addTo(mapInstanceRef.current!);
            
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

        // Highlight a few key regions with crop images
        const wheatIcon = createCropIcon(cropImageData.wheat.src);
        L.marker([30.7333, 76.7794], {icon: wheatIcon}).addTo(mapInstanceRef.current!)
            .bindPopup('<b>Punjab</b><br>High cultivation of Wheat and Rice.').openPopup();

        const soybeanIcon = createCropIcon(cropImageData.soybean.src);
        L.marker([22, 79], {icon: soybeanIcon}).addTo(mapInstanceRef.current!)
            .bindPopup('<b>Central India</b><br>High cultivation of Soybeans and Cotton.');

        const sugarcaneIcon = createCropIcon(cropImageData.sugarcane.src);
        L.marker([19.0760, 72.8777], {icon: sugarcaneIcon}).addTo(mapInstanceRef.current!)
            .bindPopup('<b>Maharashtra</b><br>High cultivation of Sugarcane and Cotton.');

        const coconutIcon = createCropIcon(cropImageData.coconut.src);
        L.marker([14, 77], {icon: coconutIcon}).addTo(mapInstanceRef.current!)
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
          <Icons.map /> India Crop Cultivation
        </CardTitle>
        <CardDescription>
          Click on a state marker to see live weather, soil conditions, and crop suggestions.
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
