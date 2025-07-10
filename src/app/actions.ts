"use server";

import {
  identifyHighRiskZones,
  type IdentifyHighRiskZonesInput,
  type IdentifyHighRiskZonesOutput,
} from "@/ai/flows/identify-high-risk-zones";
import {
  analyzeCrowdImage,
  type AnalyzeCrowdImageInput,
  type AnalyzeCrowdImageOutput,
} from "@/ai/flows/analyze-crowd-image";
import {
  findBestExitRoute,
  type FindBestExitRouteInput,
  type FindBestExitRouteOutput,
} from "@/ai/flows/find-best-exit-route";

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

export async function analyzeCrowdWithVision(
  input: AnalyzeCrowdImageInput
): Promise<AnalyzeCrowdImageOutput> {
  try {
    const result = await analyzeCrowdImage(input);
    return result;
  } catch (error) {
    console.error("Error calling analyzeCrowdImage flow:", error);
    throw new Error("Failed to analyze image due to a server error.");
  }
}

export async function getBestExitRoute(
  input: FindBestExitRouteInput
): Promise<FindBestExitRouteOutput> {
  try {
    const result = await findBestExitRoute(input);
    return result;
  } catch (error) {
    console.error("Error calling findBestExitRoute flow:", error);
    throw new Error("Failed to find exit route due to a server error.");
  }
}
