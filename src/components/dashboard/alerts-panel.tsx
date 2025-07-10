import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, AlertTriangle, ShieldCheck, Siren, Ambulance, ShieldAlert as CrowdControlIcon } from "lucide-react";
import type { Alert, RiskLevel, DeployedResource } from "@/lib/types";
import { cn } from "@/lib/utils";

const riskIcons: Record<RiskLevel, React.ReactNode> = {
  critical: <AlertTriangle className="h-5 w-5 text-red-500" />,
  high: <AlertTriangle className="h-5 w-5 text-primary" />,
  medium: <AlertTriangle className="h-5 w-5 text-accent" />,
  low: <ShieldCheck className="h-5 w-5 text-green-500" />,
};

const resourceIcons: Record<DeployedResource, React.ReactNode> = {
  'Medical': <Ambulance className="h-4 w-4" />,
  'Fire': <Siren className="h-4 w-4" />,
  'Crowd Control': <CrowdControlIcon className="h-4 w-4" />,
};

const riskColors: Record<RiskLevel, string> = {
  critical: "border-l-4 border-red-500",
  high: "border-l-4 border-primary",
  medium: "border-l-4 border-accent",
  low: "border-l-4 border-green-500",
};

export default function AlertsPanel({ alerts }: { alerts: Alert[] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center gap-2">
        <Bell className="h-5 w-5" />
        <CardTitle className="text-xl">Real-Time Alerts</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto">
        <div className="space-y-4">
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  "p-3 rounded-lg bg-card-foreground/5 flex flex-col gap-2 animate-in fade-in-50 slide-in-from-bottom-2"
                )}
              >
                <div className="flex gap-3">
                  <div
                    className={cn(
                      "flex-shrink-0 w-1 rounded-l-full",
                      riskColors[alert.riskLevel]
                    )}
                  ></div>
                  <div className="flex-shrink-0 pt-1">
                    {riskIcons[alert.riskLevel]}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Zone {alert.zoneId}</p>
                    <p className="text-sm text-muted-foreground">
                      {alert.message}
                    </p>
                    <p className="text-xs text-muted-foreground/80 pt-1">
                      {alert.timestamp}
                    </p>
                  </div>
                </div>
                {alert.deployedResources && alert.deployedResources.length > 0 && (
                  <div className="pl-4 ml-3 border-l-2 border-border/50">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Deployed Resources:</p>
                    <div className="flex flex-wrap gap-2">
                      {alert.deployedResources.map(resource => (
                        <div key={resource} className="flex items-center gap-1.5 text-xs bg-secondary text-secondary-foreground py-1 px-2 rounded-md">
                          {resourceIcons[resource]}
                          <span>{resource}</span>
                        </div>
                      ))}
                    </div>
                     {alert.deploymentRationale && <p className="text-xs italic text-muted-foreground/80 mt-2">"{alert.deploymentRationale}"</p>}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center text-muted-foreground py-10 h-full flex flex-col justify-center items-center">
              <ShieldCheck className="h-10 w-10 text-green-500 mb-4" />
              <p className="font-semibold">No Active Alerts</p>
              <p className="text-sm">All zones are currently stable.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
