import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileClock } from "lucide-react";
import type { Incident } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

export default function IncidentLog({ incidents }: { incidents: Incident[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2">
        <FileClock className="h-5 w-5" />
        <CardTitle className="text-xl">Incident Log</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Timestamp</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Density</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incidents.map((incident) => (
                <TableRow key={incident.id}>
                  <TableCell className="font-medium">
                    {incident.timestamp}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{incident.zoneId}</Badge>
                  </TableCell>
                  <TableCell>{incident.density}%</TableCell>
                  <TableCell>
                    <Badge variant="outline">{incident.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
