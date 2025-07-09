import Dashboard from "@/components/dashboard/dashboard";
import { mockZones, mockIncidents, mockAlerts } from "@/lib/mock-data";

export default function Home() {
  return (
    <main>
      <Dashboard
        initialZones={mockZones}
        initialIncidents={mockIncidents}
        initialAlerts={mockAlerts}
      />
    </main>
  );
}
