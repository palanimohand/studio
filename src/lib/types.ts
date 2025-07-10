import { z } from 'genkit';

export type RiskLevel = "low" | "medium" | "high" | "critical";
export type GateType = "none" | "entry" | "exit" | "entry-exit";

export const DeployedResourceSchema = z.enum(['Medical', 'Fire', 'Crowd Control']);
export type DeployedResource = z.infer<typeof DeployedResourceSchema>;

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
