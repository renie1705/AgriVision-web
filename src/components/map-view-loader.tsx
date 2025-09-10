
"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "./ui/skeleton";

export const MapViewLoader = dynamic(() => import("@/components/map-view").then(mod => mod.MapView), {
    ssr: false,
    loading: () => <Skeleton className="h-[480px] w-full rounded-lg" />,
});
