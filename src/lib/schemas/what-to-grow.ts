import {z} from 'genkit';

export const WhatToGrowInputSchema = z.object({
    nitrogen: z.number().describe('The amount of Nitrogen in the soil in kg/ha.'),
    phosphorus: z.number().describe('The amount of Phosphorus in the soil in kg/ha.'),
    potassium: z.number().describe('The amount of Potassium in the soil in kg/ha.'),
    temperature: z.number().describe('The average temperature in Celsius.'),
    humidity: z.number().describe('The relative humidity in percent.'),
    ph: z.number().describe('The pH value of the soil.'),
    rainfall: z.number().describe('The average rainfall in mm per year.'),
});
export type WhatToGrowInput = z.infer<typeof WhatToGrowInputSchema>;


export const WhatToGrowOutputSchema = z.object({
    crop: z.string().describe('The recommended crop.'),
    reasoning: z.string().describe('A brief explanation for the recommendation.'),
});
export type WhatToGrowOutput = z.infer<typeof WhatToGrowOutputSchema>;
