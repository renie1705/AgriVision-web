
'use client';

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { OverviewCards } from "@/components/overview-cards";
import { DataVisualization } from "@/components/data-visualization";
import { MapViewLoader } from "@/components/map-view-loader";
import { AiBot } from "@/components/ai-bot";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpertSuggestions } from "@/components/expert-suggestions";
import { PlantHealth } from "@/components/plant-health";
import { CropSuitability } from "@/components/crop-suitability";
import type { CropSoilRecommendationsOutput } from "@/ai/flows/crop-soil-recommendations";
import { ContactSupport } from "@/components/contact-support";
import { CropPredictionTN } from "@/components/crop-prediction-tn";
import { MarketPriceTracker } from "@/components/market-price-tracker";
import { PersonalizedInsights } from "@/components/personalized-insights";
import { WhatToGrow } from "@/components/what-to-grow";


export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [cropRecommendations, setCropRecommendations] = useState<CropSoilRecommendationsOutput | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <header className="bg-card border-b border-border shadow-sm">
            <div className="mx-auto max-w-7xl w-full px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-32" />
                </div>
                <Skeleton className="h-10 w-10 rounded-full" />
            </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl w-full">
                <div className="grid gap-8">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Skeleton className="h-28" />
                        <Skeleton className="h-28" />
                        <Skeleton className="h-28" />
                        <Skeleton className="h-28" />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                        <div className="lg:col-span-2">
                          <Skeleton className="h-96" />
                        </div>
                        <div className="space-y-8">
                          <Skeleton className="h-64" />
                          <Skeleton className="h-64" />
                          <Skeleton className="h-64" />
                          <Skeleton className="h-64" />
                        </div>
                    </div>
                </div>
            </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl w-full">
          <div className="grid gap-8">
            <OverviewCards />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <WhatToGrow />
              <DataVisualization cropRecommendations={cropRecommendations} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <MarketPriceTracker />
                <CropPredictionTN />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <PlantHealth />
                <PersonalizedInsights />
            </div>
            <div className="grid grid-cols-1 gap-8">
                <ExpertSuggestions />
            </div>
            <div className="grid grid-cols-1 gap-8">
              <MapViewLoader locations={cropRecommendations?.map(r => r.location)} />
              <ContactSupport />
            </div>
          </div>
        </div>
      </main>
      <AiBot />
    </div>
  );
}
