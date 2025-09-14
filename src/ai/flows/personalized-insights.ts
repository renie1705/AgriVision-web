
'use server';

/**
 * @fileOverview Generates personalized insights from a sample of a user's dataset.
 *
 * - getPersonalizedInsights - A function that returns AI-generated insights.
 * - PersonalizedInsightsInput - The input type for the function.
 * - PersonalizedInsightsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedInsightsInputSchema = z.object({
  dataSample: z.string().describe('A string containing a sample of the dataset, including the header and a few rows.'),
});
export type PersonalizedInsightsInput = z.infer<typeof PersonalizedInsightsInputSchema>;

const PersonalizedInsightsOutputSchema = z.object({
  datasetSummary: z.string().describe("A brief, high-level summary of what the dataset is about based on the headers and sample rows."),
  keyInsights: z.array(z.string()).describe("A list of 3-4 potential key questions or insights someone could derive from analyzing this full dataset."),
  recommendedVisualizations: z.array(z.string()).describe("A list of 2-3 chart or graph types that would be effective for visualizing the data."),
});
export type PersonalizedInsightsOutput = z.infer<typeof PersonalizedInsightsOutputSchema>;


export async function getPersonalizedInsights(input: PersonalizedInsightsInput): Promise<PersonalizedInsightsOutput> {
  return personalizedInsightsFlow(input);
}


const personalizedInsightsFlow = ai.defineFlow(
    {
      name: 'personalizedInsightsFlow',
      inputSchema: PersonalizedInsightsInputSchema,
      outputSchema: PersonalizedInsightsOutputSchema,
    },
    async (input) => {
        const prompt = ai.definePrompt({
            name: 'personalizedInsightsPrompt',
            input: {schema: PersonalizedInsightsInputSchema},
            output: {schema: PersonalizedInsightsOutputSchema},
            prompt: `You are a data scientist. A user has uploaded a sample of their dataset. 
            
            Your task is to provide a brief analysis of this data sample. Based on the columns and sample values, generate a summary and suggest potential insights and visualizations that could be derived from the complete dataset.

            Here is the data sample:
            """
            {{dataSample}}
            """

            Provide your analysis in the specified JSON format. The summary should be concise, and you should suggest 3-4 key insights and 2-3 relevant visualization types.`,
        });

        const {output} = await prompt(input);
        return output!;
    }
);
