
import {z} from 'genkit';

export const LocationDataInputSchema = z.object({
  location: z.string().optional().describe('The geographical location (e.g., "Punjab, India").'),
  latitude: z.number().optional().describe('The latitude.'),
  longitude: z.number().optional().describe('The longitude.'),
}).refine(data => data.location || (data.latitude !== undefined && data.longitude !== undefined), {
    message: "Either location or both latitude and longitude must be provided."
});
export type LocationDataInput = z.infer<typeof LocationDataInputSchema>;

export const LocationDataOutputSchema = z.object({
  location: z.string().optional().describe('The name of the location (e.g. State, City, Region) that was identified.'),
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
