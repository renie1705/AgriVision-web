
'use server';

/**
 * @fileOverview Fetches and analyzes the market price for a given crop in a specific location.
 *
 * - getMarketPrice - A function that returns market price information.
 * - MarketPriceInput - The input type for the function.
 * - MarketPriceOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MarketPriceInputSchema = z.object({
    cropName: z.string().describe('The name of the crop to look up.'),
    location: z.string().describe('The market location (e.g., city or state in India).'),
});
export type MarketPriceInput = z.infer<typeof MarketPriceInputSchema>;


const MarketPriceOutputSchema = z.object({
    cropName: z.string().describe('The name of the crop.'),
    location: z.string().describe('The market location where the price was checked.'),
    price: z.string().describe('The current market price per quintal (e.g., "₹2,150").'),
    trend: z.enum(['up', 'down', 'stable']).describe('The recent price trend.'),
    analysis: z.string().describe('A brief analysis of the market price and trend.'),
});
export type MarketPriceOutput = z.infer<typeof MarketPriceOutputSchema>;


export async function getMarketPrice(input: MarketPriceInput): Promise<MarketPriceOutput> {
  return marketPriceFlow(input);
}

const marketPriceFlow = ai.defineFlow(
    {
      name: 'marketPriceFlow',
      inputSchema: MarketPriceInputSchema,
      outputSchema: MarketPriceOutputSchema,
    },
    async (input) => {

        const prompt = ai.definePrompt({
            name: 'marketPricePrompt',
            input: {schema: MarketPriceInputSchema},
            output: {schema: MarketPriceOutputSchema},
            prompt: `You are an expert agricultural market analyst for India.

            Provide the current market price for "{{cropName}}" in the "{{location}}" market.
            The price should be per quintal (100 kg).

            Also, analyze the recent trend (is the price going up, down, or is it stable?) and provide a brief, one-sentence analysis of the current market situation for that crop.

            Return the data in the specified JSON format.`,
        });

        const {output} = await prompt(input);
        return output!;
    }
);
