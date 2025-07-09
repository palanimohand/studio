"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, CartesianGrid } from "recharts";
import type { Zone, RiskLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Activity, AlertTriangle } from "lucide-react";

const riskBadgeColors: Record<RiskLevel, string> = {
  critical: "bg-red-500 hover:bg-red-500/80 text-white",
  high: "bg-primary hover:bg-primary/80 text-primary-foreground",
  medium: "bg-accent hover:bg-accent/80 text-accent-foreground",
  low: "bg-green-500 hover:bg-green-500/80 text-white",
};

export default function ZoneDetails({
  zone,
  open,
  onOpenChange,
}: {
  zone: Zone;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const chartConfig = {
    density: {
      label: "Density",
      color: "hsl(var(--accent))",
    },
  } satisfies ChartConfig;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="p-6 pb-4">
          <SheetTitle className="text-2xl">{zone.name}</SheetTitle>
          <SheetDescription>
            Live statistics and historical data for Zone {zone.id}.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 space-y-6 pb-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Risk Level</span>
                <Badge className={cn("capitalize", riskBadgeColors[zone.riskLevel])}>
                  {zone.riskLevel}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Crowd Density</span>
                <span className="font-bold text-lg">{zone.density}%</span>
              </div>
            </CardContent>
          </Card>

          {zone.predictedRiskLevel && (
            <Card className="border-blue-500/50 bg-blue-950/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-blue-300">
                  <AlertTriangle />
                  AI Risk Prediction
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Predicted Risk</span>
                  <Badge className="bg-blue-500 hover:bg-blue-500/80 text-white capitalize">
                    {zone.predictedRiskLevel}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">
                    Rationale
                  </span>
                  <p className="text-sm">{zone.predictedRationale}</p>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity />
                Historical Density
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-48 w-full">
                <BarChart
                  data={zone.historicalData}
                  margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                  accessibilityLayer
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    unit="%"
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar
                    dataKey="density"
                    fill="hsl(var(--accent))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
        <SheetFooter className="p-6 mt-auto bg-background border-t">
          <p className="text-xs text-muted-foreground text-center w-full">
            Last updated: {new Date().toLocaleTimeString()}
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
