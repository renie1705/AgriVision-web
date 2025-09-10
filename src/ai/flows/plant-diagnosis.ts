
'use server';
/**
 * @fileOverview An AI flow to diagnose plant health from an image.
 *
 * - analyzePlantHealth - A function that analyzes a plant photo.
 * - PlantHealthInput - The input type for the analyzePlantHealth function.
 * - PlantHealthOutput - The return type for the analyzePlantHealth function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const PlantHealthInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type PlantHealthInput = z.infer<typeof PlantHealthInputSchema>;

export const PlantHealthOutputSchema = z.object({
  plantName: z.string().describe('The common name of the plant.'),
  isHealthy: z.boolean().describe('Whether the plant appears to be healthy.'),
  diseaseName: z.string().optional().describe('The name of the disease, if the plant is not healthy.'),
  description: z.string().describe('A brief explanation of the plant\'s condition or the disease.'),
  recoverySteps: z.array(z.string()).describe('A list of steps to take to help the plant recover, if it is not healthy.'),
});
export type PlantHealthOutput = z.infer<typeof PlantHealthOutputSchema>;

export async function analyzePlantHealth(input: PlantHealthInput): Promise<PlantHealthOutput> {
  return plantDiagnosisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'plantDiagnosisPrompt',
  input: { schema: PlantHealthInputSchema },
  output: { schema: PlantHealthOutputSchema },
  prompt: `You are an expert botanist and plant pathologist. Analyze the provided image of a plant.

1.  Identify the plant species.
2.  Determine if the plant is healthy or if it has a disease.
3.  If it has a disease, identify the disease.
4.  Provide a clear, concise description of the plant's condition. If it's diseased, explain what the disease is and its common symptoms.
5.  If the plant is not healthy, provide a list of actionable recovery steps.

Return your analysis in the specified JSON format. If the plant is healthy, the diseaseName can be omitted and recoverySteps can be an empty array.

Photo: {{media url=photoDataUri}}`,
});

const plantDiagnosisFlow = ai.defineFlow(
  {
    name: 'plantDiagnosisFlow',
    inputSchema: PlantHealthInputSchema,
    outputSchema: PlantHealthOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
