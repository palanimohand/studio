"use client";

import { useState } from "react";
import type { Zone, Incident, Alert, RiskLevel } from "@/lib/types";
import CrowdMap from "./crowd-map";
import AlertsPanel from "./alerts-panel";
import IncidentLog from "./incident-log";
import ZoneDetails from "./zone-details";
import { Button } from "@/components/ui/button";
import { BarChart, Flame, Map, FileClock, ShieldAlert } from "lucide-react";
import { analyzeRisk } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

interface DashboardProps {
  initialZones: Zone[];
  initialIncidents: Incident[];
  initialAlerts: Alert[];
}

export default function Dashboard({
  initialZones,
  initialIncidents,
  initialAlerts,
}: DashboardProps) {
  const [zones, setZones] = useState<Zone[]>(initialZones);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const handleSelectZone = (zoneId: string) => {
    const zone = zones.find((z) => z.id === zoneId) || null;
    setSelectedZone(zone);
  };

  const handleAnalyzeRisk = async () => {
    setIsAnalyzing(true);
    try {
      const zoneDataForAI = zones.map((z) => ({
        zoneId: z.id,
        density: z.density,
        historicalData: z.historicalData.map((hd) => hd.density),
      }));

      const result = await analyzeRisk({
        zoneData: zoneDataForAI,
        eventDetails: "Large music festival, evening peak hours.",
      });

      const updatedZones = zones.map((zone) => {
        const riskInfo = result.highRiskZones.find(
          (rz) => rz.zoneId === zone.id
        );
        return {
          ...zone,
          predictedRiskLevel: riskInfo
            ? (riskInfo.riskLevel.toLowerCase() as RiskLevel)
            : undefined,
          predictedRationale: riskInfo ? riskInfo.rationale : undefined,
        };
      });
      setZones(updatedZones);

      toast({
        title: "Risk Analysis Complete",
        description: result.summary,
      });
    } catch (error) {
      console.error("Risk analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to perform risk analysis.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-background">
      <aside className="w-16 flex-shrink-0 border-r border-border flex flex-col items-center py-4 space-y-6 bg-card/50">
        <Flame className="h-8 w-8 text-primary" />
        <nav className="flex flex-col items-center space-y-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:bg-accent/50 hover:text-foreground h-10 w-10"
          >
            <Map />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:bg-accent/50 hover:text-foreground h-10 w-10"
          >
            <ShieldAlert />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:bg-accent/50 hover:text-foreground h-10 w-10"
          >
            <FileClock />
          </Button>
        </nav>
      </aside>

      <div className="flex flex-1 p-4 lg:p-6 gap-4 lg:gap-6 overflow-hidden">
        <div className="flex flex-col gap-4 lg:gap-6 w-full lg:w-2/3 overflow-y-auto pr-2">
          <header className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold font-headline">
                CrowdLead Dashboard
              </h1>
              <p className="text-muted-foreground">Live Crowd Monitoring</p>
            </div>
            <Button
              onClick={handleAnalyzeRisk}
              disabled={isAnalyzing}
              size="lg"
            >
              {isAnalyzing ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>
                  <BarChart className="mr-2 h-4 w-4" />
                  Predict Risk
                </>
              )}
            </Button>
          </header>
          <CrowdMap
            zones={zones}
            onSelectZone={handleSelectZone}
            selectedZoneId={selectedZone?.id}
          />
          <IncidentLog incidents={initialIncidents} />
        </div>

        <aside className="hidden lg:flex flex-col gap-4 lg:gap-6 w-full lg:w-1/3 overflow-y-auto pr-2">
          <AlertsPanel alerts={initialAlerts} />
        </aside>
      </div>

      {selectedZone && (
        <ZoneDetails
          zone={selectedZone}
          open={!!selectedZone}
          onOpenChange={() => setSelectedZone(null)}
        />
      )}
    </div>
  );
}
