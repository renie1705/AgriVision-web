
"use client";

import { useRef, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import cropImageData from '@/lib/placeholder-images.json';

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
            L.marker([state.lat, state.lng]).addTo(mapInstanceRef.current!)
                .bindPopup(`<b>${state.name}</b>`);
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
          Highest produced and cultivating crops by region in India. Markers indicate all states and union territories.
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
