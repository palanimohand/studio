"use server";

import {
  identifyHighRiskZones,
  type IdentifyHighRiskZonesInput,
  type IdentifyHighRiskZonesOutput,
} from "@/ai/flows/identify-high-risk-zones";

export async function analyzeRisk(
  input: IdentifyHighRiskZonesInput
): Promise<IdentifyHighRiskZonesOutput> {
  // Artificial delay for a better user experience, showing the loading state.
  await new Promise((resolve) => setTimeout(resolve, 1500));

  try {
    const result = await identifyHighRiskZones(input);
    return result;
  } catch (error) {
    console.error("Error calling identifyHighRiskZones flow:", error);
    throw new Error("Failed to analyze risk due to a server error.");
  }
}
