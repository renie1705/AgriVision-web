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
