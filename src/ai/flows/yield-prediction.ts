'use server';

/**
 * @fileOverview Predicts crop yield based on agricultural data.
 *
 * - predictYield - A function that handles the crop yield prediction process.
 * - PredictYieldInput - The input type for the predictYield function.
 * - PredictYieldOutput - The return type for the predictYield function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictYieldInputSchema = z.object({
  cropType: z.string().describe('The type of crop.'),
  soilPh: z.number().describe('The pH of the soil.'),
  soilNitrogen: z.number().describe('The nitrogen content of the soil.'),
  soilPhosphorus: z.number().describe('The phosphorus content of the soil.'),
  soilPotassium: z.number().describe('The potassium content of the soil.'),
  soilMoisture: z.number().describe('The moisture content of the soil.'),
  weatherTemperature: z.number().describe('The temperature of the weather.'),
  weatherRainfall: z.number().describe('The rainfall amount.'),
  weatherHumidity: z.number().describe('The humidity of the weather.'),
  weatherWindSpeed: z.number().describe('The wind speed of the weather.'),
  historicalCropYield: z.number().describe('The historical crop yield.'),
});
export type PredictYieldInput = z.infer<typeof PredictYieldInputSchema>;

const PredictYieldOutputSchema = z.object({
  predictedCropYield: z.number().describe('The predicted crop yield.'),
  recommendations: z.string().describe('Recommendations for the farmer based on the prediction.'),
});
export type PredictYieldOutput = z.infer<typeof PredictYieldOutputSchema>;

export async function predictYield(input: PredictYieldInput): Promise<PredictYieldOutput> {
  return predictYieldFlow(input);
}

const predictYieldPrompt = ai.definePrompt({
  name: 'predictYieldPrompt',
  input: {schema: PredictYieldInputSchema},
  output: {schema: PredictYieldOutputSchema},
  prompt: `You are an AI assistant that helps farmers predict crop yield and provides recommendations.

  Given the following agricultural data, predict the crop yield and provide recommendations for the farmer.

  Crop Type: {{{cropType}}}
  Soil pH: {{{soilPh}}}
  Soil Nitrogen: {{{soilNitrogen}}}
  Soil Phosphorus: {{{soilPhosphorus}}}
  Soil Potassium: {{{soilPotassium}}}
  Soil Moisture: {{{soilMoisture}}}
  Weather Temperature: {{{weatherTemperature}}}
  Weather Rainfall: {{{weatherRainfall}}}
  Weather Humidity: {{{weatherHumidity}}}
  Weather Wind Speed: {{{weatherWindSpeed}}}
  Historical Crop Yield: {{{historicalCropYield}}}
  `,
});

const predictYieldFlow = ai.defineFlow(
  {
    name: 'predictYieldFlow',
    inputSchema: PredictYieldInputSchema,
    outputSchema: PredictYieldOutputSchema,
  },
  async input => {
    const {output} = await predictYieldPrompt(input);
    return output!;
  }
);
