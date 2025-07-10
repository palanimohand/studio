import type { Zone, Incident, Alert } from "./types";

export const mockZones: Zone[] = [
  { id: "A1", name: "Zone A1 - Main Stage Left", density: 30, historicalData: [{ time: "10:00", density: 25 }, { time: "11:00", density: 28 }, { time: "12:00", density: 30 }], riskLevel: "low", gateType: 'none' },
  { id: "A2", name: "Zone A2 - Main Stage Center", density: 65, historicalData: [{ time: "10:00", density: 50 }, { time: "11:00", density: 60 }, { time: "12:00", density: 65 }], riskLevel: "medium", gateType: 'none' },
  { id: "A3", name: "Zone A3 - Main Stage Right", density: 35, historicalData: [{ time: "10:00", density: 28 }, { time: "11:00", density: 33 }, { time: "12:00", density: 35 }], riskLevel: "low", gateType: 'none' },
  { id: "A4", name: "Zone A4 - Backstage Access", density: 15, historicalData: [{ time: "10:00", density: 10 }, { time: "11:00", density: 12 }, { time: "12:00", density: 15 }], riskLevel: "low", gateType: 'none' },
  { id: "B1", name: "Zone B1 - Food Court 1", density: 75, historicalData: [{ time: "10:00", density: 60 }, { time: "11:00", density: 70 }, { time: "12:00", density: 75 }], riskLevel: "high", gateType: 'none' },
  { id: "B2", name: "Zone B2 - Vendor Alley", density: 50, historicalData: [{ time: "10:00", density: 45 }, { time: "11:00", density: 48 }, { time: "12:00", density: 50 }], riskLevel: "medium", gateType: 'none' },
  { id: "B3", name: "Zone B3 - Restrooms North", density: 80, historicalData: [{ time: "10:00", density: 70 }, { time: "11:00", density: 75 }, { time: "12:00", density: 80 }], riskLevel: "high", gateType: 'none' },
  { id: "B4", name: "Zone B4 - Emergency Exit Alpha", density: 20, historicalData: [{ time: "10:00", density: 15 }, { time: "11:00", density: 18 }, { time: "12:00", density: 20 }], riskLevel: "low", gateType: 'exit' },
  { id: "C1", name: "Zone C1 - Merch Tent", density: 68, historicalData: [{ time: "10:00", density: 55 }, { time: "11:00", density: 62 }, { time: "12:00", density: 68 }], riskLevel: "medium", gateType: 'none' },
  { id: "C2", name: "Zone C2 - Sound Booth", density: 25, historicalData: [{ time: "10:00", density: 20 }, { time: "11:00", density: 22 }, { time: "12:00", density: 25 }], riskLevel: "low", gateType: 'none' },
  { id: "C3", name: "Zone C3 - Second Stage", density: 95, historicalData: [{ time: "10:00", density: 80 }, { time: "11:00", density: 90 }, { time: "12:00", density: 95 }], riskLevel: "critical", gateType: 'none' },
  { id: "C4", name: "Zone C4 - Pathway Intersection", density: 70, historicalData: [{ time: "10:00", density: 60 }, { time: "11:00", density: 65 }, { time: "12:00", density: 70 }], riskLevel: "medium", gateType: 'none' },
  { id: "D1", name: "Zone D1 - Main Entrance", density: 40, historicalData: [{ time: "10:00", density: 50 }, { time: "11:00", density: 45 }, { time: "12:00", density: 40 }], riskLevel: "low", gateType: 'entry-exit' },
  { id: "D2", name: "Zone D2 - Exit Corridor Beta", density: 45, historicalData: [{ time: "10:00", density: 35 }, { time: "11:00", density: 40 }, { time: "12:00", density: 45 }], riskLevel: "low", gateType: 'exit' },
  { id: "D3", name: "Zone D3 - Food Court 2", density: 72, historicalData: [{ time: "10:00", density: 65 }, { time: "11:00", density: 68 }, { time: "12:00", density: 72 }], riskLevel: "medium", gateType: 'none' },
  { id: "D4", name: "Zone D4 - Quiet Zone", density: 10, historicalData: [{ time: "10:00", density: 8 }, { time: "11:00", density: 9 }, { time: "12:00", density: 10 }], riskLevel: "low", gateType: 'none' },
];

export const mockIncidents: Incident[] = [
  { id: "inc1", timestamp: "2024-07-28 14:35:12", zoneId: "C3", density: 92, status: "Critical Alert Resolved" },
  { id: "inc2", timestamp: "2024-07-28 13:15:45", zoneId: "B1", density: 85, status: "High Risk Threshold Breached" },
  { id: "inc3", timestamp: "2024-07-28 11:50:02", zoneId: "B4", density: 82, status: "Personnel Dispatched" },
  { id: "inc4", timestamp: "2024-07-27 21:30:00", zoneId: "A2", density: 78, status: "Crowd Dispersed" },
];

export const mockAlerts: Alert[] = [
  { id: "alert1", zoneId: "C3", message: "Critical density reached! Immediate action required.", riskLevel: "critical", timestamp: new Date(Date.now() - 1 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
  { id: "alert2", zoneId: "B4", message: "Density rapidly increasing near exit.", riskLevel: "high", timestamp: new Date(Date.now() - 3 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
  { id: "alert3", zoneId: "B1", message: "High density at Food Court 1.", riskLevel: "high", timestamp: new Date(Date.now() - 5 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
  { id: "alert4", zoneId: "B3", message: "Potential bottleneck forming near restrooms.", riskLevel: "medium", timestamp: new Date(Date.now() - 10 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
];
