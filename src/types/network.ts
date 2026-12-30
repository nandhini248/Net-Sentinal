/**
 * NetSentinel core TypeScript domain models.
 * All records in this frontend represent safe, clearly labelled simulated data
 * designed for educational ARP spoofing and MitM detection demonstrations.
 */

export type NavSection =
  | 'overview'
  | 'simulation'
  | 'topology'
  | 'devices'
  | 'alerts'
  | 'prevention'
  | 'backend';

export type SimulationState = 'normal' | 'spoofing' | 'benign_change';

export type TimeRange = '1h' | '6h' | '24h';

export type DeviceRole =
  | 'gateway'
  | 'victim'
  | 'attacker'
  | 'workstation'
  | 'mobile'
  | 'iot';

export type DeviceStatus =
  | 'normal'
  | 'suspicious'
  | 'review'
  | 'passive';

export interface DeviceNode {
  id: string;
  name: string;
  ip: string;
  baselineMac: string;
  observedMac: string;
  vendor: string;
  role: DeviceRole;
  status: DeviceStatus;
  lastSeen: string;
  isGateway?: boolean;
  isSimulatedAttacker?: boolean;
  note?: string;
}

export type AlertSeverity = 'High' | 'Medium' | 'Low';

export type AlertClassification =
  | 'probable_spoofing'
  | 'duplicate_mapping'
  | 'needs_verification'
  | 'new_device';

export interface SecurityAlert {
  id: string;
  title: string;
  detectedIp: string;
  originalMac: string;
  newMac: string;
  detectedAt: string;
  severity: AlertSeverity;
  classification: AlertClassification;
  description: string;
  mitigation: string;
  isMaliciousConfirmed: boolean;
  status: 'Active' | 'Investigating' | 'Resolved' | 'False Positive';
  packetType: 'ARP Reply (Gratuitous)' | 'ARP Reply' | 'ARP Request';
}

export interface ArpEvent {
  id: string;
  timestamp: string;
  sourceIp: string;
  claimedMac: string;
  targetIp: string;
  opcode: 'who-has' | 'is-at';
  isGratuitous: boolean;
  verdict: 'normal' | 'suspicious' | 'review' | 'info';
  reason: string;
}

export interface TrafficPoint {
  label: string;
  arpPackets: number;
  networkTraffic: number;
  suspiciousEvents: number;
}

export interface EvaluationResult {
  verdict: 'normal' | 'suspicious' | 'review' | 'info';
  reason: string;
  alert?: SecurityAlert;
  updatedDeviceStatus?: DeviceStatus;
}
