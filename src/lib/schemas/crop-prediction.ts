
import {z} from 'zod';

export const CropPredictionInputSchema = z.object({
    district: z.string().describe('The district in Tamil Nadu.'),
    soilType: z.string().describe('The type of soil (e.g., "Red Loam", "Black Clay").'),
    temperature: z.number().describe('The average temperature in Celsius.'),
    rainfall: z.number().describe('The average annual rainfall in mm.'),
});
export type CropPredictionInput = z.infer<typeof CropPredictionInputSchema>;

const CropPredictionResultSchema = z.object({
    cropName: z.string().describe('The name of the predicted suitable crop.'),
    suitabilityScore: z.number().min(1).max(10).describe('A score from 1 (least suitable) to 10 (most suitable).'),
    reasoning: z.string().describe('A brief explanation for why the crop is suitable for the given conditions.'),
});

export const CropPredictionOutputSchema = z.array(CropPredictionResultSchema);
export type CropPredictionOutput = z.infer<typeof CropPredictionOutputSchema>;
