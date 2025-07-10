import { z } from 'genkit';

export type RiskLevel = "low" | "medium" | "high" | "critical";
export type GateType = "none" | "entry" | "exit" | "entry-exit";

export const DeployedResourceSchema = z.enum(['Medical', 'Fire', 'Crowd Control']);
export type DeployedResource = z.infer<typeof DeployedResourceSchema>;

export const DeployResourcesInputSchema = z.object({
  zoneId: z.string().describe('The ID of the zone where the alert originated.'),
  alertType: z.string().describe("The type of alert (e.g., 'Vision Analysis', 'Manual Report')."),
  riskLevel: z.string().describe("The risk level of the alert ('low', 'medium', 'high', 'critical')."),
  details: z.string().describe('A description of the situation, including observations or manual report notes.'),
});
export type DeployResourcesInput = z.infer<typeof DeployResourcesInputSchema>;

export const DeployResourcesOutputSchema = z.object({
  deployedResources: z.array(DeployedResourceSchema).describe('A list of the resources that should be deployed.'),
  deploymentRationale: z.string().describe('An explanation for why these specific resources were chosen.'),
});
export type DeployResourcesOutput = z.infer<typeof DeployResourcesOutputSchema>;


export interface Zone {
  id: string;
  name: string;
  density: number; // 0-100
  historicalData: { time: string; density: number }[];
  riskLevel: RiskLevel;
  gateType: GateType;
  predictedRiskLevel?: RiskLevel;
  predictedRationale?: string;
}

export interface Incident {
  id: string;
  timestamp: string;
  zoneId: string;
  density: number;
  status: string;
}

export interface Alert {
  id: string;
  zoneId: string;
  message: string;
  riskLevel: RiskLevel;
  timestamp: string;
  deployedResources?: DeployedResource[];
  deploymentRationale?: string;
}

export interface CrowdAnalysis {
  estimatedDensity: number;
  crowdState: string;
  riskLevel: RiskLevel;
  observations: string;
}

export interface ExitRoute {
  recommendedRoute: string[];
  exitZoneId: string;
  rationale: string;
}
