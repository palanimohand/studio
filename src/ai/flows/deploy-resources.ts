'use server';
/**
 * @fileOverview This file defines a Genkit flow for deploying the correct resources based on an alert.
 *
 * - deployResources - A function that initiates the resource deployment process.
 * - DeployResourcesInput - The input type for the deployResources function.
 * - DeployResourcesOutput - The return type for the deployResources function.
 */

import {ai} from '@/ai/genkit';
import {
  DeployResourcesInputSchema,
  DeployResourcesOutputSchema,
  type DeployResourcesInput,
  type DeployResourcesOutput,
} from '@/lib/types';

export async function deployResources(
  input: DeployResourcesInput
): Promise<DeployResourcesOutput> {
  return deployResourcesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'deployResourcesPrompt',
  input: {schema: DeployResourcesInputSchema},
  output: {schema: DeployResourcesOutputSchema},
  prompt: `You are an AI-powered emergency dispatcher for a large event. Your task is to determine the appropriate resources to deploy based on an incoming alert. The available resource types are "Medical", "Fire", and "Crowd Control".

Analyze the alert details below and decide which resources are necessary.

- **Zone ID:** {{{zoneId}}}
- **Alert Type:** {{{alertType}}}
- **Risk Level:** {{{riskLevel}}}
- **Details:** {{{details}}}

**Decision Logic:**
- If the details mention fire, smoke, or explosions, always deploy "Fire".
- If the details mention injuries, medical emergencies, or people falling, always deploy "Medical".
- If the details mention panic, stampedes, fighting, aggressive behavior, or overcrowding, always deploy "Crowd Control".
- For "critical" risk levels, always deploy "Crowd Control" and "Medical" as a precaution.
- You can deploy multiple resource types if the situation warrants it (e.g., a fire causing injuries would require "Fire" and "Medical").
- Provide a clear and concise rationale for your decision.

Based on this, provide your deployment recommendation in the specified JSON format.
`,
});

const deployResourcesFlow = ai.defineFlow(
  {
    name: 'deployResourcesFlow',
    inputSchema: DeployResourcesInputSchema,
    outputSchema: DeployResourcesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
