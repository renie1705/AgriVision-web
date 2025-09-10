'use server';

/**
 * @fileOverview Generates a list of expert agricultural suggestions.
 *
 * - getExpertSuggestions - A function that returns a list of tips.
 * - ExpertSuggestionsOutput - The return type for the getExpertSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExpertSuggestionSchema = z.object({
  title: z.string().describe('The concise title of the suggestion.'),
  suggestion: z.string().describe('The detailed suggestion or tip.'),
  icon: z.enum(["leaf", "sprout", "sun", "rain", "wind", "testTube"]).describe("An appropriate icon name for the suggestion."),
});

export type ExpertSuggestionsOutput = z.infer<typeof ExpertSuggestionSchema>[];

export async function getExpertSuggestions(): Promise<ExpertSuggestionsOutput> {
  return expertSuggestionsFlow();
}

const expertSuggestionsFlow = ai.defineFlow(
  {
    name: 'expertSuggestionsFlow',
    outputSchema: z.array(ExpertSuggestionSchema),
  },
  async () => {
    const prompt = ai.definePrompt({
      name: 'expertSuggestionsPrompt',
      output: {schema: z.array(ExpertSuggestionSchema)},
      prompt: `You are a world-renowned agricultural expert with 50 years of experience.
      
      Generate a list of 5 unique, insightful, and actionable tips for farmers. 
      Each tip should have a short title, a detailed suggestion, and a relevant icon.
      The tips should cover a range of topics like soil health, water management, pest control, and new technologies.
      Ensure the suggestions are practical and easy to implement.
      `,
    });

    const {output} = await prompt();
    return output!;
  }
);
