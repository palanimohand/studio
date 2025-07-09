'use server';
/**
 * @fileOverview This file defines a Genkit flow for identifying emerging high-risk zones based on real-time data patterns.
 *
 * - identifyHighRiskZones - A function that initiates the high-risk zone identification process.
 * - IdentifyHighRiskZonesInput - The input type for the identifyHighRiskZones function.
 * - IdentifyHighRiskZonesOutput - The return type for the identifyHighRiskZones function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyHighRiskZonesInputSchema = z.object({
  zoneData: z.array(
    z.object({
      zoneId: z.string().describe('The unique identifier for the zone.'),
      density: z.number().describe('The current crowd density in the zone.'),
      historicalData: z.array(
        z
          .number()
          .describe('Historical crowd density data points for the zone.')
      ),
    })
  ).describe('An array of zone data, including current density and historical data.'),
  eventDetails: z
    .string()
    .optional()
    .describe('Details about the event, such as type, location, and time.'),
});
export type IdentifyHighRiskZonesInput = z.infer<typeof IdentifyHighRiskZonesInputSchema>;

const IdentifyHighRiskZonesOutputSchema = z.object({
  highRiskZones: z.array(
    z.object({
      zoneId: z.string().describe('The unique identifier of the high-risk zone.'),
      riskLevel: z
        .string()
        .describe('The risk level of the zone (e.g., low, medium, high).'),
      rationale:
        z.string().describe('The rationale for identifying the zone as high-risk.'),
    })
  ).describe('An array of high-risk zones with their risk levels and rationales.'),
  summary: z.string().describe('A summary of the overall risk assessment.'),
});
export type IdentifyHighRiskZonesOutput = z.infer<typeof IdentifyHighRiskZonesOutputSchema>;

export async function identifyHighRiskZones(
  input: IdentifyHighRiskZonesInput
): Promise<IdentifyHighRiskZonesOutput> {
  return identifyHighRiskZonesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyHighRiskZonesPrompt',
  input: {schema: IdentifyHighRiskZonesInputSchema},
  output: {schema: IdentifyHighRiskZonesOutputSchema},
  prompt: `You are an AI safety expert monitoring crowd behavior at a large event.
  Your goal is to identify zones that are at high risk of a stampede or other dangerous situation.

  You are provided with real-time data about crowd density in different zones, as well as historical data.
  Use this information to identify any zones that require immediate attention. Provide a rationale for each zone you flag as high-risk.

  Consider factors such as:
  - Current density compared to historical averages.
  - Rate of change of density.
  - Proximity to exits or other critical areas.
  - Overall event details.

  Here is the zone data:
  {{#each zoneData}}
  Zone ID: {{{zoneId}}}
  Current Density: {{{density}}}
  Historical Data: {{#each historicalData}}{{{this}}}, {{/each}}
  {{/each}}

  Event Details: {{{eventDetails}}}
  Please provide the output in JSON format.  The output should be an array of high-risk zones, along with a risk level (low, medium, high) and a rationale for each zone.
  Also include a summary of the overall risk assessment.
`,
});

const identifyHighRiskZonesFlow = ai.defineFlow(
  {
    name: 'identifyHighRiskZonesFlow',
    inputSchema: IdentifyHighRiskZonesInputSchema,
    outputSchema: IdentifyHighRiskZonesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
