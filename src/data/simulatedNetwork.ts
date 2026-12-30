import {
  ArpEvent,
  DeviceNode,
  SecurityAlert,
  TrafficPoint,
} from '../types/network';

/**
 * Simulated educational LAN environment (192.168.1.0/24).
 * NOTE: These are fictional sample records used purely inside the browser
 * to teach how ARP mapping and anomaly detection work. No real network
 * scanning or packet capture occurs here.
 */

export const GATEWAY_IP = '192.168.1.1';
export const GATEWAY_BASELINE_MAC = '00:1A:2B:3C:4D:01';
export const VICTIM_IP = '192.168.1.10';
export const VICTIM_BASELINE_MAC = 'AA:BB:CC:11:22:33';
export const ATTACKER_IP = '192.168.1.99';
export const ATTACKER_MAC = 'DE:AD:BE:EF:13:37';

export const INITIAL_DEVICES: DeviceNode[] = [
  {
    id: 'dev-gateway',
    name: 'Router / Gateway',
    ip: GATEWAY_IP,
    baselineMac: GATEWAY_BASELINE_MAC,
    observedMac: GATEWAY_BASELINE_MAC,
    vendor: 'NetCore Systems (Simulated)',
    role: 'gateway',
    status: 'normal',
    lastSeen: 'Just now',
    isGateway: true,
    note: 'Default LAN gateway responsible for routing external traffic.',
  },
  {
    id: 'dev-victim',
    name: 'Student Laptop (Victim)',
    ip: VICTIM_IP,
    baselineMac: VICTIM_BASELINE_MAC,
    observedMac: VICTIM_BASELINE_MAC,
    vendor: 'ThinkLab Workstation',
    role: 'victim',
    status: 'normal',
    lastSeen: 'Just now',
    note: 'Primary demonstration host whose ARP cache is targeted in the simulation.',
  },
  {
    id: 'dev-phone',
    name: 'Analyst Phone',
    ip: '192.168.1.15',
    baselineMac: 'AA:BB:CC:44:55:66',
    observedMac: 'AA:BB:CC:44:55:66',
    vendor: 'Mobile Device (Simulated)',
    role: 'mobile',
    status: 'normal',
    lastSeen: '2 min ago',
  },
  {
    id: 'dev-desktop',
    name: 'Desktop-PC',
    ip: '192.168.1.20',
    baselineMac: 'AA:BB:CC:77:88:99',
    observedMac: 'AA:BB:CC:77:88:99',
    vendor: 'Intel NIC (Simulated)',
    role: 'workstation',
    status: 'normal',
    lastSeen: '4 min ago',
  },
  {
    id: 'dev-tv',
    name: 'Conference Display',
    ip: '192.168.1.25',
    baselineMac: 'AA:BB:CC:AA:BB:CC',
    observedMac: 'AA:BB:CC:AA:BB:CC',
    vendor: 'SmartDisplay (Simulated)',
    role: 'iot',
    status: 'normal',
    lastSeen: '6 min ago',
  },
  {
    id: 'dev-camera',
    name: 'Lab Security Camera',
    ip: '192.168.1.30',
    baselineMac: 'AA:BB:CC:DD:EE:FF',
    observedMac: 'AA:BB:CC:DD:EE:FF',
    vendor: 'VisionIoT (Simulated)',
    role: 'iot',
    status: 'normal',
    lastSeen: '8 min ago',
  },
  {
    id: 'dev-printer',
    name: 'Office Printer',
    ip: '192.168.1.45',
    baselineMac: '00:24:D7:19:82:10',
    observedMac: '00:24:D7:19:82:10',
    vendor: 'PrintJet Corp (Simulated)',
    role: 'iot',
    status: 'normal',
    lastSeen: '11 min ago',
  },
  {
    id: 'dev-attacker',
    name: 'Attacker Node (Simulated)',
    ip: ATTACKER_IP,
    baselineMac: ATTACKER_MAC,
    observedMac: ATTACKER_MAC,
    vendor: 'Isolated Lab Host',
    role: 'attacker',
    status: 'passive',
    lastSeen: 'Standby',
    isSimulatedAttacker: true,
    note: 'Safe software actor used to demonstrate forged ARP replies inside the simulator.',
  },
];

/**
 * Initial historical sample alerts showcasing how the engine differentiates
 * between suspicious mapping changes and low-severity review items.
 */
export const INITIAL_ALERTS: SecurityAlert[] = [
  {
    id: 'ALT-1002',
    title: 'Duplicate IP-to-MAC Observation',
    detectedIp: '192.168.1.20',
    originalMac: 'AA:BB:CC:77:88:99',
    newMac: 'AA:BB:CC:77:88:A2',
    detectedAt: '09:12:44',
    severity: 'Low',
    classification: 'needs_verification',
    description:
      'Desktop-PC briefly advertised a second MAC address following a simulated Wi-Fi dock reconnect. Flagged for verification rather than confirmed as malicious.',
    mitigation:
      'Verify with the asset owner or DHCP lease logs whether a USB Ethernet adapter or Wi-Fi roaming caused the MAC change before blocking.',
    isMaliciousConfirmed: false,
    status: 'Investigating',
    packetType: 'ARP Reply',
  },
  {
    id: 'ALT-1001',
    title: 'Previously Resolved Printer Rebind',
    detectedIp: '192.168.1.45',
    originalMac: '00:24:D7:19:80:04',
    newMac: '00:24:D7:19:82:10',
    detectedAt: '08:41:10',
    severity: 'Low',
    classification: 'needs_verification',
    description:
      'Scheduled hardware swap updated the network interface card on the simulated Office Printer. Baseline entry was updated after manual confirmation.',
    mitigation:
      'No action required. Maintain change-management records for legitimate hardware replacements so detection teams avoid false-positive fatigue.',
    isMaliciousConfirmed: false,
    status: 'Resolved',
    packetType: 'ARP Request',
  },
];

export const INITIAL_EVENTS: ArpEvent[] = [
  {
    id: 'EVT-904',
    timestamp: '09:23:18',
    sourceIp: GATEWAY_IP,
    claimedMac: GATEWAY_BASELINE_MAC,
    targetIp: VICTIM_IP,
    opcode: 'is-at',
    isGratuitous: false,
    verdict: 'normal',
    reason: 'Matches trusted baseline entry for default gateway.',
  },
  {
    id: 'EVT-903',
    timestamp: '09:22:55',
    sourceIp: VICTIM_IP,
    claimedMac: VICTIM_BASELINE_MAC,
    targetIp: GATEWAY_IP,
    opcode: 'who-has',
    isGratuitous: false,
    verdict: 'normal',
    reason: 'Standard ARP resolution request matching baseline mapping.',
  },
  {
    id: 'EVT-902',
    timestamp: '09:21:40',
    sourceIp: '192.168.1.25',
    claimedMac: 'AA:BB:CC:AA:BB:CC',
    targetIp: GATEWAY_IP,
    opcode: 'is-at',
    isGratuitous: false,
    verdict: 'normal',
    reason: 'Conference Display mapping confirmed against baseline.',
  },
  {
    id: 'EVT-901',
    timestamp: '09:12:44',
    sourceIp: '192.168.1.20',
    claimedMac: 'AA:BB:CC:77:88:A2',
    targetIp: '192.168.1.20',
    opcode: 'is-at',
    isGratuitous: false,
    verdict: 'review',
    reason:
      'MAC differs from baseline on a non-gateway host with low packet rate. Queued for human review.',
  },
];

export const INITIAL_TRAFFIC_BY_RANGE: Record<'1h' | '6h' | '24h', TrafficPoint[]> = {
  '24h': [
    { label: '12AM', arpPackets: 24, networkTraffic: 42, suspiciousEvents: 0 },
    { label: '2AM', arpPackets: 32, networkTraffic: 56, suspiciousEvents: 0 },
    { label: '4AM', arpPackets: 26, networkTraffic: 48, suspiciousEvents: 1 },
    { label: '6AM', arpPackets: 42, networkTraffic: 72, suspiciousEvents: 2 },
    { label: '8AM', arpPackets: 28, networkTraffic: 50, suspiciousEvents: 0 },
    { label: '10AM', arpPackets: 36, networkTraffic: 64, suspiciousEvents: 1 },
    { label: '12PM', arpPackets: 31, networkTraffic: 58, suspiciousEvents: 0 },
    { label: '2PM', arpPackets: 35, networkTraffic: 63, suspiciousEvents: 0 },
    { label: '4PM', arpPackets: 44, networkTraffic: 78, suspiciousEvents: 2 },
    { label: '6PM', arpPackets: 38, networkTraffic: 67, suspiciousEvents: 1 },
    { label: '8PM', arpPackets: 47, networkTraffic: 82, suspiciousEvents: 3 },
    { label: '10PM', arpPackets: 39, networkTraffic: 68, suspiciousEvents: 1 },
  ],
  '6h': [
    { label: '04:00', arpPackets: 29, networkTraffic: 51, suspiciousEvents: 0 },
    { label: '05:00', arpPackets: 34, networkTraffic: 59, suspiciousEvents: 0 },
    { label: '06:00', arpPackets: 41, networkTraffic: 68, suspiciousEvents: 1 },
    { label: '07:00', arpPackets: 37, networkTraffic: 62, suspiciousEvents: 0 },
    { label: '08:00', arpPackets: 44, networkTraffic: 74, suspiciousEvents: 1 },
    { label: '09:00', arpPackets: 48, networkTraffic: 79, suspiciousEvents: 1 },
  ],
  '1h': [
    { label: '08:30', arpPackets: 36, networkTraffic: 61, suspiciousEvents: 0 },
    { label: '08:40', arpPackets: 42, networkTraffic: 68, suspiciousEvents: 1 },
    { label: '08:50', arpPackets: 39, networkTraffic: 64, suspiciousEvents: 0 },
    { label: '09:00', arpPackets: 46, networkTraffic: 72, suspiciousEvents: 0 },
    { label: '09:10', arpPackets: 51, networkTraffic: 79, suspiciousEvents: 1 },
    { label: '09:20', arpPackets: 44, networkTraffic: 70, suspiciousEvents: 0 },
  ],
};

export interface PreventionTopic {
  id: string;
  title: string;
  layer: string;
  summary: string;
  howItHelps: string;
  tradeoffs: string;
  exampleLabel?: string;
  exampleCode?: string;
  keyPoints: string[];
}

export const PREVENTION_TOPICS: PreventionTopic[] = [
  {
    id: 'static-arp',
    title: 'Static ARP Entries',
    layer: 'Host / Endpoint Layer',
    summary:
      'Manually lock critical IP-to-MAC mappings—especially the default gateway—inside the operating system ARP cache so dynamic ARP replies cannot overwrite them.',
    howItHelps:
      'Prevents an attacker from poisoning the victim’s view of the router with unsolicited forged ARP replies.',
    tradeoffs:
      'High maintenance overhead on large or DHCP-driven networks whenever hardware or routers are replaced.',
    exampleLabel: 'Example command (reference only)',
    exampleCode: 'arp -s 192.168.1.1 00:1A:2B:3C:4D:01',
    keyPoints: [
      'Best suited for small labs, servers, and critical default gateways.',
      'Must be documented so planned router swaps do not cause outages.',
      'Combine with automated configuration management at scale.',
    ],
  },
  {
    id: 'dai',
    title: 'Dynamic ARP Inspection (DAI)',
    layer: 'Switch / Access Layer',
    summary:
      'A managed switch security feature that intercepts ARP packets on untrusted ports and validates each IP-to-MAC claim against the trusted DHCP snooping binding table.',
    howItHelps:
      'Blocks forged ARP replies right at the switch port before they ever reach the victim computer or gateway.',
    tradeoffs:
      'Requires managed enterprise switches and properly configured DHCP snooping with static entries for fixed hosts.',
    exampleLabel: 'Typical switch logic',
    exampleCode: `ip dhcp snooping vlan 10\nip arp inspection vlan 10\ninterface GigabitEthernet0/1\n  ip arp inspection trust`,
    keyPoints: [
      'Industry-standard defense against LAN ARP spoofing in campus networks.',
      'Rate-limiting prevents flooding attacks on access ports.',
      'Works alongside port security to constrain unauthorized MAC addresses.',
    ],
  },
  {
    id: 'segmentation',
    title: 'Network Segmentation (VLANs)',
    layer: 'Architecture Layer',
    summary:
      'Divide a large flat local network into smaller Virtual LANs (VLANs) so broadcast protocols like ARP are restricted to a limited trust zone.',
    howItHelps:
      'Even if one IoT camera or guest laptop is compromised, it cannot send spoofed ARP replies into the finance or server VLAN.',
    tradeoffs:
      'Requires routing policies (ACLs/firewall rules) between segments and careful IP addressing plans.',
    keyPoints: [
      'Separate guest Wi-Fi, IoT devices, employee workstations, and servers.',
      'Reduces blast radius and noisy broadcast traffic simultaneously.',
      'Makes unusual cross-device behavior far easier to spot.',
    ],
  },
  {
    id: 'monitoring',
    title: 'Continuous ARP & Anomaly Monitoring',
    layer: 'Detection / SOC Layer',
    summary:
      'Maintain a baseline table of known IP-to-MAC mappings and alert security teams when unexpected changes, gratuitous ARP spikes, or gateway rebinds occur.',
    howItHelps:
      'Detects suspicious changes quickly while using context (host role, packet rate, DHCP logs) to separate benign hardware swaps from true spoofing.',
    tradeoffs:
      'Monitoring detects rather than automatically blocks attacks unless paired with switch enforcement or NAC.',
    keyPoints: [
      'Prioritize gateway MAC changes as high-severity alerts immediately.',
      'Treat single non-gateway MAC changes as review items to prevent false alarms.',
      'Pair alerts with DHCP lease logs and switch port tables during triage.',
    ],
  },
  {
    id: 'encryption',
    title: 'HTTPS & Encrypted Communication',
    layer: 'Transport / Application Layer',
    summary:
      'Use TLS (HTTPS), SSH, and VPN tunnels so sensitive traffic remains encrypted in transit even if an attacker manages to intercept packets at Layer 2.',
    howItHelps:
      'Stops passive eavesdropping and prevents attackers from reading passwords, session cookies, or private payloads during a Man-in-the-Middle attack.',
    tradeoffs:
      'Does not stop denial-of-service, metadata inspection, or traffic dropping—Layer 2 protections are still required.',
    keyPoints: [
      'Enable HSTS so browsers refuse silent downgrades to plain HTTP.',
      'Watch closely for unexpected browser TLS certificate warnings.',
      'Zero-trust VPNs add defense-in-depth for sensitive internal tools.',
    ],
  },
];

export const DEMO_SCRIPT_STEPS = [
  {
    id: 'step-1',
    duration: '0:45',
    title: 'Introduce the Normal LAN Baseline',
    description:
      'Start on Overview and point out the green Security Status, baseline gateway mapping (192.168.1.1 → 00:1A:2B:3C:4D:01), and clearly note that all figures are simulated for safe education.',
  },
  {
    id: 'step-2',
    duration: '0:45',
    title: 'Show Normal Network Topology',
    description:
      'Open Network Topology to show how the Victim laptop communicates directly through the switch to the Router/Gateway while the Attacker node sits passively.',
  },
  {
    id: 'step-3',
    duration: '1:00',
    title: 'Trigger ARP Spoofing Simulation',
    description:
      'Click "Start ARP Spoofing Simulation" to associate an unexpected MAC (DE:AD:BE:EF:13:37) with the gateway IP. Show the red intercepted traffic path rerouting through the Attacker node.',
  },
  {
    id: 'step-4',
    duration: '1:00',
    title: 'Inspect Detection Engine & Alerts',
    description:
      'Walk through the generated High-severity alert showing Alert ID, Original vs. New MAC, and detection time. Then click "Simulate Benign MAC Change" to prove not every mapping change is treated as malicious.',
  },
  {
    id: 'step-5',
    duration: '1:30',
    title: 'Explain Mitigations & Backend Readiness',
    description:
      'Visit Prevention & Guide to summarize DAI, Static ARP, VLAN segmentation, Monitoring, and HTTPS. Briefly show the Python-ready backend structure for real lab integration, then click Reset Simulation.',
  },
];
