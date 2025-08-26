import { Header } from "@/components/header";
import { OverviewCards } from "@/components/overview-cards";
import { YieldPrediction } from "@/components/yield-prediction";
import { DataVisualization } from "@/components/data-visualization";
import dynamic from "next/dynamic";
import { PlantingCalendar } from "@/components/planting-calendar";

const MapView = dynamic(() => import("@/components/map-view").then(mod => mod.MapView), {
  ssr: false,
  loading: () => <div className="h-[480px] w-full rounded-lg bg-muted animate-pulse" />,
});


export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl w-full">
          <div className="grid gap-8">
            <OverviewCards />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-2">
                <YieldPrediction />
              </div>
              <div className="space-y-8">
                <DataVisualization />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-2">
                <MapView />
              </div>
              <div>
                <PlantingCalendar />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
