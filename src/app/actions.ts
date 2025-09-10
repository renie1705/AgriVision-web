
'use server';

import { chat as chatFlow, ChatInput } from "@/ai/flows/chat";
import { textToSpeech as textToSpeechFlow, TextToSpeechInput } from "@/ai/flows/tts";
import { getLocationData as getLocationDataFlow } from "@/ai/flows/location-data";
import { getExpertSuggestions as getExpertSuggestionsFlow } from "@/ai/flows/expert-suggestions";
import { analyzePlantHealth as analyzePlantHealthFlow, PlantHealthInput } from "@/ai/flows/plant-diagnosis";
import { getCropSoilRecommendations as getCropSoilRecommendationsFlow, CropSoilRecommendationsInput } from "@/ai/flows/crop-soil-recommendations";
import { predictCropInTamilNadu as predictCropInTamilNaduFlow, CropPredictionInput } from "@/ai/flows/crop-prediction-tn";
import { z } from "zod";
import { LocationDataInputSchema, type LocationDataInput } from "@/lib/schemas/location-data";

export async function chat(input: ChatInput) {
    return await chatFlow(input);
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

const cropPredictionSchema = z.object({
    district: z.string().min(1, "District is required"),
    soilType: z.string().min(1, "Soil type is required"),
    temperature: z.coerce.number().min(-50, "Temperature seems too low").max(100, "Temperature seems too high"),
    rainfall: z.coerce.number().min(0, "Rainfall cannot be negative"),
});

export async function predictCropInTamilNadu(input: CropPredictionInput) {
    const parsedInput = cropPredictionSchema.safeParse(input);
    if (!parsedInput.success) {
        // Construct a user-friendly error message from Zod errors
        const errorMessages = parsedInput.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        throw new Error(`Invalid input: ${errorMessages}`);
    }
    return await predictCropInTamilNaduFlow(parsedInput.data);
}
