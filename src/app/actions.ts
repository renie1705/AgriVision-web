
'use server';

import { predictYield as predictYieldFlow, PredictYieldInput } from "@/ai/flows/yield-prediction";
import { getPersonalizedInsights as getPersonalizedInsightsFlow, PersonalizedInsightsInput } from "@/ai/flows/personalized-insights";
import { chat as chatFlow, ChatInput } from "@/ai/flows/chat";
import { predictWeather as predictWeatherFlow, WeatherPredictionInput } from "@/ai/flows/weather-prediction";
import { textToSpeech as textToSpeechFlow, TextToSpeechInput } from "@/ai/flows/tts";
import { analyzeSoilFromPhoto as analyzeSoilFromPhotoFlow } from "@/ai/flows/soil-analysis";
import { getLocationData as getLocationDataFlow } from "@/ai/flows/location-data";
import { getExpertSuggestions as getExpertSuggestionsFlow } from "@/ai/flows/expert-suggestions";
import { analyzePlantHealth as analyzePlantHealthFlow, PlantHealthInput } from "@/ai/flows/plant-diagnosis";
import { getCropSoilRecommendations as getCropSoilRecommendationsFlow, CropSoilRecommendationsInput } from "@/ai/flows/crop-soil-recommendations";
import { yieldPredictionSchema } from "@/lib/schemas";
import { z } from "zod";
import type { SoilAnalysisInput } from "@/lib/schemas/soil-analysis";
import { LocationDataInputSchema, type LocationDataInput } from "@/lib/schemas/location-data";

export async function predictYield(input: PredictYieldInput) {
    const parsedInput = yieldPredictionSchema.safeParse(input);
    if (!parsedInput.success) {
        throw new Error("Invalid input");
    }
    return await predictYieldFlow(parsedInput.data);
}


export async function getPersonalizedInsights(input: PersonalizedInsightsInput) {
     const parsedInput = yieldPredictionSchema.safeParse(input);
    if (!parsedInput.success) {
        throw new Error("Invalid input");
    }
    return await getPersonalizedInsightsFlow(parsedInput.data);
}

export async function chat(input: ChatInput) {
    return await chatFlow(input);
}

const weatherPredictionRequestSchema = z.object({
  locations: z.array(z.string().min(1, "Location is required")),
});

export async function getWeatherPrediction(input: WeatherPredictionInput) {
  const parsedInput = weatherPredictionRequestSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error("Invalid input");
  }
  return await predictWeatherFlow(parsedInput.data);
}

export async function textToSpeech(input: TextToSpeechInput) {
    if (!input) {
        throw new Error("Input text is required");
    }
    return await textToSpeechFlow(input);
}

export async function analyzeSoilFromPhoto(input: SoilAnalysisInput) {
    if (!input.photoDataUri) {
        throw new Error("Photo data URI is required");
    }
    return await analyzeSoilFromPhotoFlow(input);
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
