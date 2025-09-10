
'use server';

/**
 * @fileOverview Predicts suitable crops for a given district in Tamil Nadu based on environmental factors.
 *
 * - predictCropInTamilNadu - A function that returns crop predictions.
 */

import {ai} from '@/ai/genkit';
import { CropPredictionInputSchema, CropPredictionOutputSchema, type CropPredictionInput, type CropPredictionOutput } from '@/lib/schemas/crop-prediction';

export async function predictCropInTamilNadu(input: CropPredictionInput): Promise<CropPredictionOutput> {
    return cropPredictionFlow(input);
}


const cropPredictionFlow = ai.defineFlow(
    {
      name: 'cropPredictionTNRFlow',
      inputSchema: CropPredictionInputSchema,
      outputSchema: CropPredictionOutputSchema,
    },
    async (input) => {

        const prompt = ai.definePrompt({
            name: 'cropPredictionTNPrompt',
            input: {schema: CropPredictionInputSchema},
            output: {schema: CropPredictionOutputSchema},
            prompt: `You are an expert agricultural ML model trained on data for Tamil Nadu, India. 
            
            Your task is to predict the top 3 most suitable crops for cultivation in the specified district based on the given environmental factors.

            District: {{district}}
            Soil Type: {{soilType}}
            Average Temperature: {{temperature}}°C
            Annual Rainfall: {{rainfall}} mm

            Provide a suitability score from 1 to 10 for each crop, and a brief reasoning for your prediction. Present the results in the specified JSON format.`,
        });

        const {output} = await prompt(input);
        return output!;
    }
);
