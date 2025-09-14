
"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { getExpertSuggestions } from "@/app/actions";
import type { ExpertSuggestionsOutput } from "@/ai/flows/expert-suggestions";
import { Icons } from "./icons";
import { Skeleton } from "./ui/skeleton";
import Autoplay from "embla-carousel-autoplay";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Button } from "./ui/button";


export function ExpertSuggestions() {
    const [suggestions, setSuggestions] = useState<ExpertSuggestionsOutput | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [api, setApi] = useState<CarouselApi>()
    const [current, setCurrent] = useState(0)

    const fetchSuggestions = useCallback(async (retries = 3) => {
        setLoading(true);
        setError(null);
        try {
            const result = await getExpertSuggestions();
            setSuggestions(result);
        } catch (err: any) {
            if (retries > 0) {
                console.warn(`Failed to fetch suggestions, retrying... (${retries} retries left)`);
                // Wait for a short moment before retrying
                await new Promise(res => setTimeout(res, 1000));
                fetchSuggestions(retries - 1);
            } else {
                console.error("Failed to fetch expert suggestions:", err);
                setError("Could not load suggestions. The AI model may be busy. Please try again.");
                setLoading(false);
            }
        } finally {
            // Only stop loading if we are not in a retry loop that succeeded
            if (retries === 0 || !suggestions) {
                 setLoading(false);
            }
        }
    }, [suggestions]);

    useEffect(() => {
        fetchSuggestions();
    }, []);

    useEffect(() => {
        if (!api) {
          return
        }
     
        setCurrent(api.selectedScrollSnap())
     
        api.on("select", () => {
          setCurrent(api.selectedScrollSnap())
        })
      }, [api])

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-full" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10" />
                        <div className="space-y-2 flex-1">
                            <Skeleton className="h-5 w-1/2" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                    </div>
                    <div className="flex justify-center gap-2 mt-2">
                        <Skeleton className="h-2 w-8" />
                        <Skeleton className="h-2 w-8" />
                        <Skeleton className="h-2 w-8" />
                    </div>
                </CardContent>
            </Card>
        )
    }

    if (error) {
        return (
            <Card>
                 <CardHeader>
                    <CardTitle className="font-headline text-2xl flex items-center gap-2">
                        <Icons.bot /> Top Expert Suggestions
                    </CardTitle>
                    <CardDescription>
                        Actionable tips from our AI agricultural expert.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Alert variant="destructive">
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                    <Button onClick={() => fetchSuggestions()} className="mt-4">Retry</Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                    <Icons.bot /> Top Expert Suggestions
                </CardTitle>
                <CardDescription>
                    Actionable tips from our AI agricultural expert.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {suggestions && suggestions.length > 0 ? (
                    <>
                    <Carousel 
                        setApi={setApi}
                        plugins={[
                            Autoplay({
                              delay: 5000,
                              stopOnInteraction: true,
                            }),
                        ]}
                    >
                        <CarouselContent>
                            {suggestions?.map((suggestion, index) => {
                                const Icon = Icons[suggestion.icon as keyof typeof Icons] || Icons.leaf;
                                return (
                                    <CarouselItem key={index}>
                                        <div className="flex items-start gap-4 p-1">
                                            <Icon className="h-10 w-10 text-primary mt-1 flex-shrink-0" />
                                            <div className="flex-1">
                                                <h4 className="font-bold font-headline text-lg">{suggestion.title}</h4>
                                                <p className="text-muted-foreground text-sm">{suggestion.suggestion}</p>
                                            </div>
                                        </div>
                                    </CarouselItem>
                                )
                            })}
                        </CarouselContent>
                    </Carousel>
                    <div className="flex justify-center gap-2 mt-4">
                        {suggestions?.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => api?.scrollTo(i)}
                                className={`h-2 w-8 rounded-full ${i === current ? 'bg-primary' : 'bg-muted'}`}
                            />
                        ))}
                    </div>
                    </>
                ) : (
                    <div className="text-center text-muted-foreground py-8">
                        <Icons.bot className="mx-auto h-12 w-12" />
                        <p className="mt-4">No suggestions available right now.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
