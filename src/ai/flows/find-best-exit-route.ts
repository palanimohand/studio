'use server';
/**
 * @fileOverview This file defines a Genkit flow for finding the best exit route from a given zone.
 *
 * - findBestExitRoute - A function that initiates the route finding process.
 * - FindBestExitRouteInput - The input type for the findBestExitRoute function.
 * - FindBestExitRouteOutput - The return type for the findBestExitRoute function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { Zone } from '@/lib/types';

const FindBestExitRouteInputSchema = z.object({
    currentZoneId: z.string().describe('The ID of the zone from which the user wants to exit.'),
    allZones: z.array(z.any()).describe('An array of all zone objects, including their ID, name, density, and gate type.')
});
export type FindBestExitRouteInput = z.infer<typeof FindBestExitRouteInputSchema>;

const FindBestExitRouteOutputSchema = z.object({
  recommendedRoute: z.array(z.string()).describe('An array of zone IDs representing the best route to an exit, starting from the zone after the current one.'),
  exitZoneId: z.string().describe('The ID of the final exit zone.'),
  rationale: z.string().describe('An explanation of why this route was chosen, considering factors like density and path length.'),
});
export type FindBestExitRouteOutput = z.infer<typeof FindBestExitRouteOutputSchema>;

export async function findBestExitRoute(
  input: FindBestExitRouteInput
): Promise<FindBestExitRouteOutput> {
  return findBestExitRouteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findBestExitRoutePrompt',
  input: {schema: FindBestExitRouteInputSchema},
  output: {schema: FindBestExitRouteOutputSchema},
  prompt: `You are an AI crowd control and logistics expert for a large event. Your task is to determine the absolute best (quickest and safest) exit route for a person from a given zone.

You will be given the person's current zone ID and a list of all zones at the event. Each zone has a crowd density percentage and a gateType ('none', 'entry', 'exit', 'entry-exit').

Analyze the provided data to determine the optimal path to the nearest and least congested exit.

Factors to consider:
1.  **Safety First:** Prioritize routes with lower crowd density. A slightly longer path through less crowded zones is better than a short path through a dangerously crowded one. Avoid zones with 'critical' or 'high' risk if possible.
2.  **Path of Least Resistance:** The route should consist of adjacent zones. Assume the zones are in a grid, and movement is possible to adjacent letter/number combinations (e.g., from A1 you can go to A2, B1).
3.  **Clarity:** Provide a clear, step-by-step route as an array of Zone IDs.
4.  **Rationale:** Briefly explain your choice. For example: "This route avoids the high-density Zone C3 and directs you to the less crowded Exit D2."

Current Zone ID: {{{currentZoneId}}}

All Zones Data:
{{#each allZones}}
- Zone ID: {{{this.id}}}, Name: {{{this.name}}}, Density: {{{this.density}}}%, Gate Type: {{{this.gateType}}}
{{/each}}

Please provide the output in the specified JSON format. The route should be an array of zone IDs to traverse.
  `,
});

const findBestExitRouteFlow = ai.defineFlow(
  {
    name: 'findBestExitRouteFlow',
    inputSchema: FindBestExitRouteInputSchema,
    outputSchema: FindBestExitRouteOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
