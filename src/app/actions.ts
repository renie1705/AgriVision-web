
'use server';

import { chat as chatFlow } from "@/ai/flows/chat";
import { textToSpeech as textToSpeechFlow, TextToSpeechInput } from "@/ai/flows/tts";
import { getLocationData as getLocationDataFlow } from "@/ai/flows/location-data";
import { getExpertSuggestions as getExpertSuggestionsFlow } from "@/ai/flows/expert-suggestions";
import { analyzePlantHealth as analyzePlantHealthFlow, PlantHealthInput } from "@/ai/flows/plant-diagnosis";
import { getCropSoilRecommendations as getCropSoilRecommendationsFlow, CropSoilRecommendationsInput } from "@/ai/flows/crop-soil-recommendations";
import { predictCropInTamilNadu as predictCropInTamilNaduFlow } from "@/ai/flows/crop-prediction-tn";
import { getMarketPrice as getMarketPriceFlow, MarketPriceInput } from "@/ai/flows/market-price";
import { getPersonalizedInsights as getPersonalizedInsightsFlow, PersonalizedInsightsInput } from "@/ai/flows/personalized-insights";
import { recommendCrop as recommendCropFlow, WhatToGrowInput } from "@/ai/flows/what-to-grow";
import { z } from "zod";
import { LocationDataInputSchema, type LocationDataInput } from "@/lib/schemas/location-data";
import { CropPredictionInput, CropPredictionInputSchema } from "@/lib/schemas/crop-prediction";
import { type ChatInput, ChatInputSchema } from "@/lib/schemas/chat";

export async function chat(input: ChatInput) {
    const parsedInput = ChatInputSchema.safeParse(input);
    if (!parsedInput.success) {
        throw new Error("Invalid input for chat");
    }
    return await chatFlow(parsedInput.data);
}

export async function textToSpeech(input: TextToSpeechInput) {
    if (!input) {
        throw new Error("Input text is required");
    }
    return await textToSpeechFlow(input);
}

export async function getLocationData(input: LocationDataInput) {
    const parsedInput = LocationDataInputSchema.safeParse(input);
    if (!parsedInput.success) {
        throw new Error("Invalid input");
    }
    return await getLocationDataFlow(parsedInput.data);
}

export async function getExpertSuggestions() {
    return await getExpertSuggestionsFlow();
}

export async function analyzePlantHealth(input: PlantHealthInput) {
    if (!input.photoDataUri) {
        throw new Error("Photo data URI is required");
    }
    return await analyzePlantHealthFlow(input);
}


const cropSoilRecommendationsSchema = z.object({
    cropType: z.string().min(1, "Crop type is required"),
    locations: z.array(z.string().min(1, "Location is required")).min(1, "At least one location is required"),
});

export async function getCropSoilRecommendations(input: CropSoilRecommendationsInput) {
    const parsedInput = cropSoilRecommendationsSchema.safeParse(input);
    if (!parsedInput.success) {
        throw new Error("Invalid input");
    }
    return await getCropSoilRecommendationsFlow(parsedInput.data);
}


export async function predictCropInTamilNadu(input: CropPredictionInput) {
    const parsedInput = CropPredictionInputSchema.safeParse(input);
    if (!parsedInput.success) {
        // Construct a user-friendly error message from Zod errors
        const errorMessages = parsedInput.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        throw new Error(`Invalid input: ${errorMessages}`);
    }
    return await predictCropInTamilNaduFlow(parsedInput.data);
}

const marketPriceSchema = z.object({
    cropName: z.string().min(1, "Crop name is required"),
    location: z.string().min(1, "Location is required"),
});

export async function getMarketPrice(input: MarketPriceInput) {
    const parsedInput = marketPriceSchema.safeParse(input);
    if (!parsedInput.success) {
        const errorMessages = parsedInput.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        throw new Error(`Invalid input: ${errorMessages}`);
    }
    return await getMarketPriceFlow(parsedInput.data);
}


const personalizedInsightsSchema = z.object({
    dataSample: z.string().min(1, "Data sample is required"),
});

export async function getPersonalizedInsights(input: PersonalizedInsightsInput) {
    const parsedInput = personalizedInsightsSchema.safeParse(input);
    if (!parsedInput.success) {
        throw new Error("Invalid input");
    }
    return await getPersonalizedInsightsFlow(parsedInput.data);
}

const whatToGrowSchema = z.object({
    nitrogen: z.number(),
    phosphorus: z.number(),
    potassium: z.number(),
    temperature: z.number(),
    humidity: z.number(),
    ph: z.number(),
    rainfall: z.number(),
});

export async function recommendCrop(input: WhatToGrowInput) {
    const parsedInput = whatToGrowSchema.safeParse(input);
    if (!parsedInput.success) {
        const errorMessages = parsedInput.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        throw new Error(`Invalid input: ${errorMessages}`);
    }
    return await recommendCropFlow(parsedInput.data);
}
