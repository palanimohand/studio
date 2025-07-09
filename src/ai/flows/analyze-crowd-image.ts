'use server';
/**
 * @fileOverview This file defines a Genkit flow for analyzing an image of a crowd to assess risk.
 *
 * - analyzeCrowdImage - A function that initiates the crowd image analysis.
 * - AnalyzeCrowdImageInput - The input type for the analyzeCrowdImage function.
 * - AnalyzeCrowdImageOutput - The return type for the analyzeCrowdImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCrowdImageInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of a crowd, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  zoneId: z.string().describe('The ID of the zone where the image was taken.'),
});
export type AnalyzeCrowdImageInput = z.infer<typeof AnalyzeCrowdImageInputSchema>;

const AnalyzeCrowdImageOutputSchema = z.object({
  estimatedDensity: z
    .number()
    .describe('The estimated crowd density as a percentage (0-100).'),
  crowdState: z
    .string()
    .describe(
      "The general state of the crowd (e.g., 'calm', 'agitated', 'panicked')."
    ),
  riskLevel: z
    .enum(['low', 'medium', 'high', 'critical'])
    .describe('The assessed risk level for the crowd in the image.'),
  observations: z
    .string()
    .describe(
      'A summary of key observations from the image, including potential hazards or anomalies.'
    ),
});
export type AnalyzeCrowdImageOutput = z.infer<typeof AnalyzeCrowdImageOutputSchema>;

export async function analyzeCrowdImage(
  input: AnalyzeCrowdImageInput
): Promise<AnalyzeCrowdImageOutput> {
  return analyzeCrowdImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCrowdImagePrompt',
  input: {schema: AnalyzeCrowdImageInputSchema},
  output: {schema: AnalyzeCrowdImageOutputSchema},
  prompt: `You are an AI security expert specializing in crowd analysis for large events.
  Your task is to analyze the provided image from Zone {{{zoneId}}} and assess the situation.

  Analyze the image to determine the following:
  1.  **Estimated Crowd Density:** Estimate how crowded the area is, from 0% (empty) to 100% (dangerously packed).
  2.  **Crowd State:** Describe the overall mood and behavior of the crowd. Is it calm, agitated, moving in a specific direction, or showing signs of distress?
  3.  **Risk Level:** Based on your analysis, classify the risk level as 'low', 'medium', 'high', or 'critical'.
  4.  **Observations:** Provide a brief summary of what you see. Note any potential hazards like blockages, aggressive behavior, medical emergencies, or unusual patterns.

  Image to analyze:
  {{media url=imageDataUri}}

  Provide your analysis in the specified JSON format.
  `,
});

const analyzeCrowdImageFlow = ai.defineFlow(
  {
    name: 'analyzeCrowdImageFlow',
    inputSchema: AnalyzeCrowdImageInputSchema,
    outputSchema: AnalyzeCrowdImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
