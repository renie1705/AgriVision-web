import {z} from 'genkit';

export const SoilAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of soil, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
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
