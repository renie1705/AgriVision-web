/**
 * @fileOverview Predicts weather based on location.
 *
 * - predictWeather - A function that handles weather prediction.
 * - WeatherPredictionInput - The input type for the predictWeather function.
 * - WeatherPredictionOutput - The return type for the predictWeather function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const WeatherPredictionInputSchema = z.object({
  location: z.string().describe('The location for the weather forecast (e.g., "San Francisco, CA").'),
});
export type WeatherPredictionInput = z.infer<typeof WeatherPredictionInputSchema>;

export const WeatherPredictionOutputSchema = z.object({
  location: z.string().describe('The location of the forecast.'),
  temperature: z.number().describe('The predicted temperature in Celsius.'),
  conditions: z.string().describe('The predicted weather conditions (e.g., Sunny, Cloudy, Rain).'),
  humidity: z.number().describe('The predicted humidity percentage.'),
  windSpeed: z.number().describe('The predicted wind speed in km/h.'),
  recommendation: z.string().describe('A recommendation for farmers based on the weather forecast.'),
});
export type WeatherPredictionOutput = z.infer<typeof WeatherPredictionOutputSchema>;

export async function predictWeather(input: WeatherPredictionInput): Promise<WeatherPredictionOutput> {
  return weatherPredictionFlow(input);
}

const weatherPredictionPrompt = ai.definePrompt({
  name: 'weatherPredictionPrompt',
  input: {schema: WeatherPredictionInputSchema},
  output: {schema: WeatherPredictionOutputSchema},
  prompt: `You are a weather forecasting AI for agricultural purposes. Provide a weather forecast for the given location. Include farming-specific recommendations.

Location: {{{location}}}
`,
});

const weatherPredictionFlow = ai.defineFlow(
  {
    name: 'weatherPredictionFlow',
    inputSchema: WeatherPredictionInputSchema,
    outputSchema: WeatherPredictionOutputSchema,
  },
  async input => {
    const {output} = await weatherPredictionPrompt(input);
    return output!;
  }
);
