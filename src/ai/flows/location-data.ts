'use server';
/**
 * @fileOverview An AI flow to get weather, soil, and crop data for a specific location.
 *
 * - getLocationData - A function that fetches data for a given location.
 * - LocationDataInput - The input type for the getLocationData function.
 * - LocationDataOutput - The return type for the getLocationData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const LocationDataInputSchema = z.object({
  location: z.string().describe('The geographical location (e.g., "Punjab, India").'),
});
export type LocationDataInput = z.infer<typeof LocationDataInputSchema>;

export const LocationDataOutputSchema = z.object({
  weather: z.object({
    temperature: z.number().describe('The current temperature in Celsius.'),
    conditions: z.string().describe('The current weather conditions (e.g., Sunny, Cloudy, Rain).'),
  }),
  soil: z.object({
    ph: z.number().describe('The estimated soil pH.'),
    type: z.string().describe('The common soil type in the region (e.g., Alluvial, Black Soil).'),
  }),
  rainfall: z.number().describe('The average annual rainfall in millimeters.'),
  cropSuggestion: z.string().describe('A suitable crop to cultivate based on the conditions.'),
});
export type LocationDataOutput = z.infer<typeof LocationDataOutputSchema>;

export async function getLocationData(input: LocationDataInput): Promise<LocationDataOutput> {
  return locationDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'locationDataPrompt',
  input: {schema: LocationDataInputSchema},
  output: {schema: LocationDataOutputSchema},
  prompt: `You are an agricultural and meteorological expert for India.
  
  For the given location, provide a concise report containing:
  1. Current weather (temperature and conditions).
  2. Common soil type and its average pH.
  3. Average annual rainfall.
  4. A primary crop suggestion suitable for these conditions.

  Location: {{{location}}}`,
});

const locationDataFlow = ai.defineFlow(
  {
    name: 'locationDataFlow',
    inputSchema: LocationDataInputSchema,
    outputSchema: LocationDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
