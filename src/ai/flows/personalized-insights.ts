'use server';

/**
 * @fileOverview Personalized insights AI agent for farmers.
 *
 * - getPersonalizedInsights - A function that provides personalized recommendations to farmers.
 * - PersonalizedInsightsInput - The input type for the getPersonalizedInsights function.
 * - PersonalizedInsightsOutput - The return type for the getPersonalizedInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedInsightsInputSchema = z.object({
  cropType: z.string().describe('The type of crop being grown.'),
  soilPh: z.number().describe('The pH of the soil.'),
  soilNitrogen: z.number().describe('The nitrogen content of the soil (in ppm).'),
  soilPhosphorus: z.number().describe('The phosphorus content of the soil (in ppm).'),
  soilPotassium: z.number().describe('The potassium content of the soil (in ppm).'),
  soilMoisture: z.number().describe('The moisture content of the soil (percentage).'),
  weatherTemperature: z.number().describe('The average temperature (in Celsius).'),
  weatherRainfall: z.number().describe('The amount of rainfall (in mm).'),
  weatherHumidity: z.number().describe('The humidity (percentage).'),
  weatherWindSpeed: z.number().describe('The wind speed (in km/h).'),
  historicalCropYield: z.number().describe('The historical crop yield (in kg/hectare).'),
});
export type PersonalizedInsightsInput = z.infer<typeof PersonalizedInsightsInputSchema>;

const PersonalizedInsightsOutputSchema = z.object({
  cropRecommendation: z.string().describe('Recommended crop choice.'),
  irrigationPlan: z.string().describe('Recommended irrigation plan.'),
  fertilizerUse: z.string().describe('Recommended fertilizer use.'),
  sowingTime: z.string().describe('Recommended sowing time.'),
});
export type PersonalizedInsightsOutput = z.infer<typeof PersonalizedInsightsOutputSchema>;

export async function getPersonalizedInsights(input: PersonalizedInsightsInput): Promise<PersonalizedInsightsOutput> {
  return personalizedInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedInsightsPrompt',
  input: {schema: PersonalizedInsightsInputSchema},
  output: {schema: PersonalizedInsightsOutputSchema},
  prompt: `You are an expert agricultural advisor providing personalized recommendations to farmers based on their specific data.

  Based on the following information, provide recommendations for crop choice, irrigation plan, fertilizer use, and sowing time.

  Crop Type: {{{cropType}}}
  Soil pH: {{{soilPh}}}
  Soil Nitrogen: {{{soilNitrogen}}} ppm
  Soil Phosphorus: {{{soilPhosphorus}}} ppm
  Soil Potassium: {{{soilPotassium}}} ppm
  Soil Moisture: {{{soilMoisture}}}%
  Weather Temperature: {{{weatherTemperature}}} °C
  Weather Rainfall: {{{weatherRainfall}}} mm
  Weather Humidity: {{{weatherHumidity}}}%
  Weather Wind Speed: {{{weatherWindSpeed}}} km/h
  Historical Crop Yield: {{{historicalCropYield}}} kg/hectare`,
});

const personalizedInsightsFlow = ai.defineFlow(
  {
    name: 'personalizedInsightsFlow',
    inputSchema: PersonalizedInsightsInputSchema,
    outputSchema: PersonalizedInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
