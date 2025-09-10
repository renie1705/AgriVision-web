'use server';
/**
 * @fileOverview An AI flow to analyze soil from an image.
 *
 * - analyzeSoilFromPhoto - A function that analyzes soil composition from a photo.
 * - SoilAnalysisInput - The input type for the analyzeSoilFromPhoto function.
 * - SoilAnalysisOutput - The return type for the analyzeSoilFromPhoto function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SoilAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of soil, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SoilAnalysisInput = z.infer<typeof SoilAnalysisInputSchema>;

export const SoilAnalysisOutputSchema = z.object({
  soilPh: z.number().describe('The estimated pH of the soil.'),
  soilNitrogen: z.number().describe('The estimated nitrogen content of the soil (in ppm).'),
  soilPhosphorus: z.number().describe('The estimated phosphorus content of the soil (in ppm).'),
  soilPotassium: z.number().describe('The estimated potassium content of the soil (in ppm).'),
  soilMoisture: z.number().describe('The estimated moisture content of the soil (percentage).'),
});
export type SoilAnalysisOutput = z.infer<typeof SoilAnalysisOutputSchema>;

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
