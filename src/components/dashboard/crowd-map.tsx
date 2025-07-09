"use client";

import { cn } from "@/lib/utils";
import type { Zone } from "@/lib/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MapPin, AlertCircle } from "lucide-react";

const getRiskColor = (zone: Zone) => {
  const riskLevel = zone.predictedRiskLevel || zone.riskLevel;
  switch (riskLevel) {
    case "critical":
      return "bg-red-500/80 border-red-400";
    case "high":
      return "bg-primary/80 border-primary";
    case "medium":
      return "bg-accent/80 border-accent";
    case "low":
      return "bg-green-500/80 border-green-400";
    default:
      return "bg-muted/80 border-border";
  }
};

export default function CrowdMap({
  zones,
  onSelectZone,
  selectedZoneId,
}: {
  zones: Zone[];
  onSelectZone: (zoneId: string) => void;
  selectedZoneId?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <MapPin />
          Crowd Density Map
        </CardTitle>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="grid grid-cols-4 grid-rows-4 gap-2 aspect-square max-w-2xl mx-auto">
            {zones.map((zone, index) => (
              <Tooltip key={zone.id} delayDuration={100}>
                <TooltipTrigger asChild>
                  <div
                    onClick={() => onSelectZone(zone.id)}
                    className={cn(
                      "rounded-lg cursor-pointer transition-all duration-300 flex items-center justify-center p-2 border-2",
                      "focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-card focus:ring-blue-500",
                      getRiskColor(zone),
                      selectedZoneId === zone.id
                        ? "ring-4 ring-offset-2 ring-offset-card ring-blue-500 scale-105 shadow-2xl"
                        : "hover:scale-105 hover:shadow-lg",
                      "relative animate-in fade-in zoom-in-75"
                    )}
                    style={{ animationDelay: `${index * 30}ms`, animationFillMode: 'backwards' }}
                    tabIndex={0}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectZone(zone.id)}
                  >
                    <span className="font-bold text-lg text-white drop-shadow-md select-none">
                      {zone.id}
                    </span>
                    {zone.predictedRiskLevel && (
                      <div className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-blue-500 border-2 border-card animate-pulse" />
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-semibold">{zone.name}</p>
                  <p>Density: {zone.density}%</p>
                  {zone.predictedRiskLevel && (
                    <p className="capitalize text-blue-400 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" /> Predicted Risk:{" "}
                      {zone.predictedRiskLevel}
                    </p>
                  )}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
