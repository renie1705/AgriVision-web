/**
 * @fileOverview Predicts weather for a list of locations and suggests a crop.
 *
 * - predictWeather - A function that handles weather prediction for multiple locations.
 * - WeatherPredictionInput - The input type for the predictWeather function.
 * - WeatherPredictionOutput - The return type for the predictWeather function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const WeatherPredictionInputSchema = z.object({
  locations: z.array(z.string()).describe('The list of locations for the weather forecast (e.g., ["San Francisco, CA", "London, UK"]).'),
});
export type WeatherPredictionInput = z.infer<typeof WeatherPredictionInputSchema>;

export const WeatherPredictionOutputSchema = z.object({
  location: z.string().describe('The location of the forecast.'),
  temperature: z.number().describe('The predicted temperature in Celsius.'),
  conditions: z.string().describe('The predicted weather conditions (e.g., Sunny, Cloudy, Rain).'),
  humidity: z.number().describe('The predicted humidity percentage.'),
  windSpeed: z.number().describe('The predicted wind speed in km/h.'),
  recommendation: z.string().describe('A recommendation for farmers based on the weather forecast.'),
  cropSuggestion: z.string().describe('A suitable crop to cultivate based on the weather forecast.'),
});

export const MultipleWeatherPredictionOutputSchema = z.array(WeatherPredictionOutputSchema);
export type MultipleWeatherPredictionOutput = z.infer<typeof MultipleWeatherPredictionOutputSchema>;


export async function predictWeather(input: WeatherPredictionInput): Promise<MultipleWeatherPredictionOutput> {
  return weatherPredictionFlow(input);
}

const weatherPredictionPrompt = ai.definePrompt({
  name: 'weatherPredictionPrompt',
  input: {schema: z.object({location: z.string()})},
  output: {schema: WeatherPredictionOutputSchema},
  prompt: `You are a weather forecasting AI for agricultural purposes. Provide a weather forecast for the given location. Include farming-specific recommendations and suggest a suitable crop for cultivation based on the weather.

Location: {{{location}}}
`,
});

const weatherPredictionFlow = ai.defineFlow(
  {
    name: 'weatherPredictionFlow',
    inputSchema: WeatherPredictionInputSchema,
    outputSchema: MultipleWeatherPredictionOutputSchema,
  },
  async input => {
    const promises = input.locations.map(location => weatherPredictionPrompt({location}));
    const results = await Promise.all(promises);
    return results.map(result => result.output!);
  }
);

    