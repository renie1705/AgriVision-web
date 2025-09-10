'use server';

/**
 * @fileOverview Provides ideal soil feature recommendations for a given crop across multiple locations.
 *
 * - getCropSoilRecommendations - A function that returns soil recommendations.
 * - CropSoilRecommendationsInput - The input type for the function.
 * - CropSoilRecommendationsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CropSoilRecommendationsInputSchema = z.object({
    cropType: z.string().describe('The type of crop to get recommendations for.'),
    locations: z.array(z.string()).describe('A list of locations (regions or states in India).'),
});
export type CropSoilRecommendationsInput = z.infer<typeof CropSoilRecommendationsInputSchema>;


const SoilRecommendationSchema = z.object({
    location: z.string().describe('The location for which the recommendation is provided.'),
    idealSoil: z.object({
        ph: z.string().describe('The ideal pH range for the soil (e.g., "6.0-7.5").'),
        nitrogen: z.string().describe('The ideal nitrogen content in ppm or kg/ha (e.g., "100-150 ppm").'),
        phosphorus: z.string().describe('The ideal phosphorus content in ppm or kg/ha (e.g., "40-60 ppm").'),
        potassium: z.string().describe('The ideal potassium content in ppm or kg/ha (e.g., "150-200 ppm").'),
        moisture: z.string().describe('The ideal soil moisture percentage (e.g., "60-75%").'),
    }),
    notes: z.string().describe('Any additional notes or specific advice for the location.'),
});

const CropSoilRecommendationsOutputSchema = z.array(SoilRecommendationSchema);
export type CropSoilRecommendationsOutput = z.infer<typeof CropSoilRecommendationsOutputSchema>;


export async function getCropSoilRecommendations(input: CropSoilRecommendationsInput): Promise<CropSoilRecommendationsOutput> {
  return cropSoilRecommendationsFlow(input);
}


const cropSoilRecommendationsFlow = ai.defineFlow(
    {
      name: 'cropSoilRecommendationsFlow',
      inputSchema: CropSoilRecommendationsInputSchema,
      outputSchema: CropSoilRecommendationsOutputSchema,
    },
    async (input) => {

        const prompt = ai.definePrompt({
            name: 'cropSoilRecommendationsPrompt',
            input: {schema: CropSoilRecommendationsInputSchema},
            output: {schema: CropSoilRecommendationsOutputSchema},
            prompt: `You are an expert agronomist specializing in Indian agriculture.
            
            For the crop "{{cropType}}", provide the ideal soil feature recommendations for cultivating a high-quality yield in the following locations in India: {{#each locations}}"{{this}}"{{#unless @last}}, {{/unless}}{{/each}}.

            For each location, specify the ideal ranges for:
            - Soil pH
            - Nitrogen
            - Phosphorus
            - Potassium
            - Soil Moisture

            Also, provide brief notes or specific advice for each region. Present the results in the specified JSON format.`,
        });

        const {output} = await prompt(input);
        return output!;
    }
);
