import { z } from "zod";

export const yieldPredictionSchema = z.object({
  cropType: z.string().min(1, "Crop type is required"),
  soilPh: z.coerce.number().min(0).max(14, "pH must be between 0 and 14"),
  soilNitrogen: z.coerce.number().min(0, "Nitrogen cannot be negative"),
  soilPhosphorus: z.coerce.number().min(0, "Phosphorus cannot be negative"),
  soilPotassium: z.coerce.number().min(0, "Potassium cannot be negative"),
  soilMoisture: z.coerce.number().min(0).max(100, "Moisture must be between 0 and 100"),
  weatherTemperature: z.coerce.number(),
  weatherRainfall: z.coerce.number().min(0, "Rainfall cannot be negative"),
  weatherHumidity: z.coerce.number().min(0).max(100, "Humidity must be between 0 and 100"),
  weatherWindSpeed: z.coerce.number().min(0, "Wind speed cannot be negative"),
  historicalCropYield: z.coerce.number().min(0, "Historical yield cannot be negative"),
});
