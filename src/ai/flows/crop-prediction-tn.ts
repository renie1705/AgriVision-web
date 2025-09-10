'use server';

/**
 * @fileOverview Predicts suitable crops for a given district in Tamil Nadu based on environmental factors.
 *
 * - predictCropInTamilNadu - A function that returns crop predictions.
 * - CropPredictionInput - The input type for the function.
 * - CropPredictionOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const CropPredictionInputSchema = z.object({
    district: z.string().describe('The district in Tamil Nadu.'),
    soilType: z.string().describe('The type of soil (e.g., "Red Loam", "Black Clay").'),
    temperature: z.number().describe('The average temperature in Celsius.'),
    rainfall: z.number().describe('The average annual rainfall in mm.'),
});
export type CropPredictionInput = z.infer<typeof CropPredictionInputSchema>;

const CropPredictionResultSchema = z.object({
    cropName: z.string().describe('The name of the predicted suitable crop.'),
    suitabilityScore: z.number().min(1).max(10).describe('A score from 1 (least suitable) to 10 (most suitable).'),
    reasoning: z.string().describe('A brief explanation for why the crop is suitable for the given conditions.'),
});

export const CropPredictionOutputSchema = z.array(CropPredictionResultSchema);
export type CropPredictionOutput = z.infer<typeof CropPredictionOutputSchema>;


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
