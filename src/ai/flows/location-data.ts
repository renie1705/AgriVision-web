
'use server';
/**
 * @fileOverview An AI flow to get weather, soil, and crop data for a specific location.
 *
 * - getLocationData - A function that fetches data for a given location.
 */

import {ai} from '@/ai/genkit';
import {LocationDataInputSchema, LocationDataOutputSchema, type LocationDataInput, type LocationDataOutput} from '@/lib/schemas/location-data';


export async function getLocationData(input: LocationDataInput): Promise<LocationDataOutput> {
  return locationDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'locationDataPrompt',
  input: {schema: LocationDataInputSchema},
  output: {schema: LocationDataOutputSchema},
  prompt: `You are an agricultural and meteorological expert for India.
  
  For the given location, provide a concise report containing:
  1. The name of the location (e.g. state or major city).
  2. Current weather (temperature and conditions).
  3. Common soil type and its average pH.
  4. Average annual rainfall.
  5. A primary crop suggestion suitable for these conditions.

  {{#if location}}
  Location: {{{location}}}
  {{else}}
  {{#if latitude}}
  Location: at latitude {{{latitude}}} and longitude {{{longitude}}}
  {{/if}}
  {{/if}}
  `,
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
