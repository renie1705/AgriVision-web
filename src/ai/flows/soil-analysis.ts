'use server';
/**
 * @fileOverview An AI flow to analyze soil from an image.
 *
 * - analyzeSoilFromPhoto - A function that analyzes soil composition from a photo.
 * - SoilAnalysisInput - The input type for the analyzeSoilFromPhoto function.
 * - SoilAnalysisOutput - The return type for the analyzeSoilFromPhoto function.
 */

import {ai} from '@/ai/genkit';
import { SoilAnalysisInputSchema, SoilAnalysisOutputSchema, type SoilAnalysisInput, type SoilAnalysisOutput } from '@/lib/schemas/soil-analysis';


export async function analyzeSoilFromPhoto(input: SoilAnalysisInput): Promise<SoilAnalysisOutput> {
  return soilAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'soilAnalysisPrompt',
  input: {schema: SoilAnalysisInputSchema},
  output: {schema: SoilAnalysisOutputSchema},
  prompt: `You are an expert soil scientist. Analyze the provided image of a soil sample and estimate its properties.

Based on the visual characteristics in the photo (color, texture, etc.), estimate the soil pH, nitrogen (ppm), phosphorus (ppm), potassium (ppm), and moisture (%).

Return your analysis in the specified JSON format.

Photo: {{media url=photoDataUri}}`,
});

const soilAnalysisFlow = ai.defineFlow(
  {
    name: 'soilAnalysisFlow',
    inputSchema: SoilAnalysisInputSchema,
    outputSchema: SoilAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
