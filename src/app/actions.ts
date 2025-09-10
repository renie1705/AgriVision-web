'use server';

import { predictYield as predictYieldFlow, PredictYieldInput } from "@/ai/flows/yield-prediction";
import { getPersonalizedInsights as getPersonalizedInsightsFlow, PersonalizedInsightsInput } from "@/ai/flows/personalized-insights";
import { chat as chatFlow, ChatInput } from "@/ai/flows/chat";
import { predictWeather as predictWeatherFlow, WeatherPredictionInput } from "@/ai/flows/weather-prediction";
import { yieldPredictionSchema } from "@/lib/schemas";
import { z } from "zod";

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

    