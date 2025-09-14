
'use server';

/**
 * @fileOverview Recommends a crop based on specific environmental factors.
 *
 * - recommendCrop - A function that returns a crop recommendation.
 * - WhatToGrowInput - The input type for the recommendCrop function.
 * - WhatToGrowOutput - The return type for the recommendCrop function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

export const WhatToGrowInputSchema = z.object({
    nitrogen: z.number().describe('The amount of Nitrogen in the soil in kg/ha.'),
    phosphorus: z.number().describe('The amount of Phosphorus in the soil in kg/ha.'),
    potassium: z.number().describe('The amount of Potassium in the soil in kg/ha.'),
    temperature: z.number().describe('The average temperature in Celsius.'),
    humidity: z.number().describe('The relative humidity in percent.'),
    ph: z.number().describe('The pH value of the soil.'),
    rainfall: z.number().describe('The average rainfall in mm per year.'),
});
export type WhatToGrowInput = z.infer<typeof WhatToGrowInputSchema>;


export const WhatToGrowOutputSchema = z.object({
    crop: z.string().describe('The recommended crop.'),
    reasoning: z.string().describe('A brief explanation for the recommendation.'),
});
export type WhatToGrowOutput = z.infer<typeof WhatToGrowOutputSchema>;


export async function recommendCrop(input: WhatToGrowInput): Promise<WhatToGrowOutput> {
  return whatToGrowFlow(input);
}


const whatToGrowFlow = ai.defineFlow(
    {
      name: 'whatToGrowFlow',
      inputSchema: WhatToGrowInputSchema,
      outputSchema: WhatToGrowOutputSchema,
    },
    async (input) => {

        const prompt = ai.definePrompt({
            name: 'whatToGrowPrompt',
            input: {schema: WhatToGrowInputSchema},
            output: {schema: WhatToGrowOutputSchema},
            prompt: `You are an expert agronomist. Based on the following environmental factors, recommend the single most suitable crop to grow.

            - Nitrogen (N): {{nitrogen}} kg/ha
            - Phosphorus (P): {{phosphorus}} kg/ha
            - Potassium (K): {{potassium}} kg/ha
            - Temperature: {{temperature}} °C
            - Humidity: {{humidity}}%
            - Soil pH: {{ph}}
            - Rainfall: {{rainfall}} mm

            Provide the single best crop recommendation and a brief, one-sentence reasoning for your choice.`,
        });

        const {output} = await prompt(input);
        return output!;
    }
);
