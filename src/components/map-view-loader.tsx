"use client";

import dynamic from "next/dynamic";

export const MapViewLoader = dynamic(() => import("@/components/map-view").then(mod => mod.MapView), {
    ssr: false,
    loading: () => <div className="h-[480px] w-full rounded-lg bg-muted animate-pulse" />,
});
