
'use server';

/**
 * @fileOverview Recommends a crop based on specific environmental factors.
 *
 * - recommendCrop - A function that returns a crop recommendation.
 * - WhatToGrowInput - The input type for the recommendCrop function.
 * - WhatToGrowOutput - The return type for the recommendCrop function.
 */

import {ai} from '@/ai/genkit';
import { WhatToGrowInputSchema, WhatToGrowOutputSchema, type WhatToGrowInput, type WhatToGrowOutput } from '@/lib/schemas/what-to-grow';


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
