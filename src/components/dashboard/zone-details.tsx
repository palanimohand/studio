"use client";

import { useState, useRef, useEffect } from "react";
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
import type { Zone, RiskLevel, CrowdAnalysis, ExitRoute, Alert as AlertType, Incident } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  Camera,
  BrainCircuit,
  Footprints,
  Route,
  Siren,
} from "lucide-react";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { analyzeCrowdWithVision, getBestExitRoute, triggerManualAlertAndDeploy } from "@/app/actions";
import { Alert, AlertTitle, AlertDescription } from "../ui/alert";
import { Skeleton } from "../ui/skeleton";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";

const riskBadgeColors: Record<RiskLevel, string> = {
  critical: "bg-red-500 hover:bg-red-500/80 text-white",
  high: "bg-primary hover:bg-primary/80 text-primary-foreground",
  medium: "bg-accent hover:bg-accent/80 text-accent-foreground",
  low: "bg-green-500 hover:bg-green-500/80 text-white",
};

export default function ZoneDetails({
  zone,
  allZones,
  open,
  onOpenChange,
  onNewAlertAndIncident
}: {
  zone: Zone;
  allZones: Zone[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewAlertAndIncident: (newAlert: AlertType, newIncident: Incident) => void;
}) {
  const chartConfig = {
    density: {
      label: "Density",
      color: "hsl(var(--accent))",
    },
  } satisfies ChartConfig;

  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<
    boolean | null
  >(null);
  const [isAnalyzingVision, setIsAnalyzingVision] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<CrowdAnalysis | null>(
    null
  );
  const [isFindingRoute, setIsFindingRoute] = useState(false);
  const [exitRoute, setExitRoute] = useState<ExitRoute | null>(null);

  // Manual Alert State
  const [isTriggeringAlert, setIsTriggeringAlert] = useState(false);
  const [manualAlertDetails, setManualAlertDetails] = useState("");
  const [manualAlertRiskLevel, setManualAlertRiskLevel] = useState<"high" | "critical">("high");

  useEffect(() => {
    // Reset state when sheet opens for a new zone
    setAnalysisResult(null);
    setIsAnalyzingVision(false);
    setExitRoute(null);
    setIsFindingRoute(false);
    setManualAlertDetails("");
    setIsTriggeringAlert(false);

    if (open) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
          });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error("Error accessing camera:", error);
          setHasCameraPermission(false);
          toast({
            variant: "destructive",
            title: "Camera Access Denied",
            description:
              "Please enable camera permissions in your browser settings.",
          });
        }
      };
      getCameraPermission();
    }

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, [open, zone.id, toast]);

  const handleCaptureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsAnalyzingVision(true);
    setAnalysisResult(null);

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (context) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageDataUri = canvas.toDataURL("image/jpeg");

      try {
        const { analysis, deployment } = await analyzeCrowdWithVision({
          imageDataUri,
          zoneId: zone.id,
        });
        setAnalysisResult(analysis);
        toast({
          title: "Analysis Complete",
          description: `Vision AI analysis for Zone ${zone.id} is complete.`,
        });

        if (deployment) {
            const newAlert: AlertType = {
                id: `alert-${Date.now()}`,
                zoneId: zone.id,
                message: analysis.observations,
                riskLevel: analysis.riskLevel,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                deployedResources: deployment.deployedResources,
                deploymentRationale: deployment.deploymentRationale
            };

            const newIncident: Incident = {
                id: `inc-${Date.now()}`,
                timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
                zoneId: zone.id,
                density: analysis.estimatedDensity,
                status: `Vision Alert: ${deployment.deployedResources.join(', ')} Deployed`
            };
            onNewAlertAndIncident(newAlert, newIncident);
            toast({
                title: "Resources Deployed!",
                description: deployment.deploymentRationale
            });
        }
      } catch (error) {
        console.error("Vision analysis failed:", error);
        toast({
          variant: "destructive",
          title: "Analysis Error",
          description: "Could not analyze the image. Please try again.",
        });
      } finally {
        setIsAnalyzingVision(false);
      }
    } else {
      setIsAnalyzingVision(false);
    }
  };
  
  const handleFindExitRoute = async () => {
    setIsFindingRoute(true);
    setExitRoute(null);
    try {
      const result = await getBestExitRoute({
        currentZoneId: zone.id,
        allZones: allZones,
      });
      setExitRoute(result);
      toast({
        title: "Exit Route Found",
        description: `AI has calculated the best exit route from Zone ${zone.id}.`,
      });
    } catch (error) {
      console.error("Exit route finding failed:", error);
      toast({
        variant: "destructive",
        title: "Routing Error",
        description: "Could not find an exit route. Please try again.",
      });
    } finally {
      setIsFindingRoute(false);
    }
  };

  const handleManualAlert = async () => {
    if (!manualAlertDetails) {
        toast({
            variant: "destructive",
            title: "Missing Details",
            description: "Please describe the situation before triggering an alert."
        });
        return;
    }
    setIsTriggeringAlert(true);
    try {
        const { newAlert, newIncident, deployment } = await triggerManualAlertAndDeploy(
            manualAlertDetails,
            zone.id,
            manualAlertRiskLevel
        );
        onNewAlertAndIncident(newAlert, newIncident);
        toast({
            title: "Manual Alert Sent & Resources Deployed!",
            description: deployment.deploymentRationale
        });
        setManualAlertDetails(""); // Clear form
    } catch (error) {
      console.error("Manual alert failed:", error);
      toast({
        variant: "destructive",
        title: "Alert Error",
        description: "Could not trigger the manual alert. Please try again.",
      });
    } finally {
        setIsTriggeringAlert(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col">
        <SheetHeader className="p-6 pb-4">
          <SheetTitle className="text-2xl">{zone.name}</SheetTitle>
          <SheetDescription>
            Live statistics, vision analysis, and historical data for Zone{" "}
            {zone.id}.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 space-y-6 pb-6">
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Siren />
                Manual Alert & Dispatch
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="alert-details">Situation Details</Label>
                <Textarea 
                    id="alert-details"
                    placeholder="e.g., 'Reports of a fire near the food vendor.' or 'A person has collapsed.'"
                    value={manualAlertDetails}
                    onChange={(e) => setManualAlertDetails(e.target.value)}
                    disabled={isTriggeringAlert}
                />
              </div>
              <div>
                <Label>Risk Level</Label>
                 <RadioGroup
                  value={manualAlertRiskLevel}
                  onValueChange={(value: "high" | "critical") => setManualAlertRiskLevel(value)}
                  className="flex items-center gap-4 pt-2"
                  disabled={isTriggeringAlert}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="high" id="r-high" />
                    <Label htmlFor="r-high">High</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="critical" id="r-critical" />
                    <Label htmlFor="r-critical">Critical</Label>
                  </div>
                </RadioGroup>
              </div>
              <Button
                onClick={handleManualAlert}
                disabled={isTriggeringAlert || !manualAlertDetails}
                className="w-full"
                variant="destructive"
              >
                {isTriggeringAlert ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" > <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" ></circle> <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" ></path> </svg>
                    Triggering Alert...
                  </>
                ) : (
                  <>
                    <Siren />
                    Trigger Manual Alert
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Footprints />
                Safe Exit Routing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleFindExitRoute}
                disabled={isFindingRoute}
                className="w-full"
              >
                {isFindingRoute ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" > <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" ></circle> <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" ></path> </svg>
                    Finding Route...
                  </>
                ) : (
                  <>
                    <Route />
                    Find Quickest Exit
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {(isFindingRoute || exitRoute) && (
             <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Route />
                  Recommended Exit Route
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isFindingRoute && <Skeleton className="h-20 w-full" />}
                {exitRoute && (
                  <div>
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <Badge variant="secondary">{zone.id}</Badge>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        {exitRoute.recommendedRoute.map((zoneId, index) => (
                          <>
                           <div key={`${zoneId}-${index}-dot1`} className="h-1 w-1 bg-muted-foreground rounded-full animate-pulse" style={{animationDelay: `${index * 200}ms`}}/>
                           <div key={`${zoneId}-${index}-dot2`} className="h-1 w-1 bg-muted-foreground rounded-full animate-pulse" style={{animationDelay: `${index * 200 + 100}ms`}}/>
                          </>
                        ))}
                      </div>
                      {exitRoute.recommendedRoute.map((zoneId) => (
                        <Badge key={zoneId} variant="outline">
                          {zoneId}
                        </Badge>
                      ))}
                      <Badge key={exitRoute.exitZoneId} className="bg-green-500 text-white">
                        {exitRoute.exitZoneId}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-sm">
                        Rationale
                      </span>
                      <p className="text-sm">{exitRoute.rationale}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Camera />
                Live Camera Feed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border bg-muted overflow-hidden aspect-video flex items-center justify-center">
                <video
                  ref={videoRef}
                  className={cn("w-full h-full object-cover", {
                    hidden: hasCameraPermission === false,
                  })}
                  autoPlay
                  muted
                  playsInline
                />
                <canvas ref={canvasRef} className="hidden" />
                {hasCameraPermission === null && (
                  <div className="text-muted-foreground p-4 text-center">
                    <Camera className="mx-auto h-8 w-8 mb-2 animate-pulse" />
                    Requesting camera access...
                  </div>
                )}
                {hasCameraPermission === false && (
                  <Alert variant="destructive" className="m-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Camera Access Denied</AlertTitle>
                    <AlertDescription>
                      Enable camera permissions to use this feature.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
              <Button
                onClick={handleCaptureAndAnalyze}
                disabled={isAnalyzingVision || !hasCameraPermission}
                className="w-full"
              >
                {isAnalyzingVision ? (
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
                    <BrainCircuit />
                    Capture & Analyze with Vision AI
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {(isAnalyzingVision || analysisResult) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BrainCircuit />
                  Vision AI Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isAnalyzingVision && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-5 w-24" />
                      <Skeleton className="h-6 w-20" />
                    </div>
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-5 w-28" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-5 w-24" />
                      <Skeleton className="h-5 w-16" />
                    </div>
                    <div>
                      <Skeleton className="h-5 w-24 mb-2" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  </div>
                )}
                {analysisResult && (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Risk Level</span>
                      <Badge
                        className={cn(
                          "capitalize",
                          riskBadgeColors[analysisResult.riskLevel]
                        )}
                      >
                        {analysisResult.riskLevel}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">
                        Estimated Density
                      </span>
                      <span className="font-bold text-lg">
                        {analysisResult.estimatedDensity}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">
                        Crowd State
                      </span>
                      <span className="font-semibold capitalize">
                        {analysisResult.crowdState}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-sm">
                        Observations
                      </span>
                      <p className="text-sm">{analysisResult.observations}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Risk Level</span>
                <Badge
                  className={cn("capitalize", riskBadgeColors[zone.riskLevel])}
                >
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
                  AI Risk Prediction (Data-based)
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
