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
import {
  deployResources,
  type DeployResourcesInput,
  type DeployResourcesOutput,
} from "@/ai/flows/deploy-resources";
import type { Alert, Incident, DeployedResource } from "@/lib/types";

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
): Promise<{ analysis: AnalyzeCrowdImageOutput, deployment?: DeployResourcesOutput }> {
  try {
    const analysisResult = await analyzeCrowdImage(input);

    // If the risk is high or critical, automatically trigger resource deployment
    if (analysisResult.riskLevel === 'high' || analysisResult.riskLevel === 'critical') {
      const deploymentResult = await deployResources({
        zoneId: input.zoneId,
        alertType: 'Vision Analysis',
        riskLevel: analysisResult.riskLevel,
        details: analysisResult.observations,
      });
      return { analysis: analysisResult, deployment: deploymentResult };
    }

    return { analysis: analysisResult };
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

export async function triggerManualAlertAndDeploy(
  details: string,
  zoneId: string,
  riskLevel: "high" | "critical"
): Promise<{ newAlert: Alert, newIncident: Incident, deployment: DeployResourcesOutput }> {
  try {
    const deploymentResult = await deployResources({
      zoneId,
      alertType: 'Manual Report',
      riskLevel,
      details,
    });

    const newAlert: Alert = {
      id: `alert-${Date.now()}`,
      zoneId,
      message: details,
      riskLevel,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      deployedResources: deploymentResult.deployedResources,
      deploymentRationale: deploymentResult.deploymentRationale
    };

    const newIncident: Incident = {
        id: `inc-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        zoneId,
        density: -1, // N/A for manual alerts
        status: `Manual Alert: ${deploymentResult.deployedResources.join(', ')} Deployed`
    };

    return { newAlert, newIncident, deployment: deploymentResult };
  } catch (error) {
    console.error("Error triggering manual alert:", error);
    throw new Error("Failed to trigger manual alert due to a server error.");
  }
}
