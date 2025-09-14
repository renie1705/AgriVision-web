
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


const PriceHistoryPointSchema = z.object({
    date: z.string().describe('The date for the price point, in "MMM YYYY" format (e.g., "Jan 2023").'),
    price: z.number().describe('The market price per quintal on that date.'),
});

const MarketPriceOutputSchema = z.object({
    cropName: z.string().describe('The name of the crop.'),
    location: z.string().describe('The market location where the price was checked.'),
    price: z.string().describe('The current market price per quintal (e.g., "₹2,150").'),
    trend: z.enum(['up', 'down', 'stable']).describe('The recent price trend.'),
    analysis: z.string().describe('A brief analysis of the market price and trend.'),
    priceHistory: z.array(PriceHistoryPointSchema).describe('An array of the last 6 months of price data for the trend chart.'),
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

            Finally, provide a list of the last 6 months of historical price data for a trend chart. The date should be in "MMM YYYY" format.

            Return all data in the specified JSON format.`,
        });

        const {output} = await prompt(input);
        return output!;
    }
);
