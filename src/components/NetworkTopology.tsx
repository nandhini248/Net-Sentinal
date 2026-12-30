import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Laptop,
  Pause,
  Play,
  RotateCcw,
  Router,
  ShieldAlert,
  UserX,
} from 'lucide-react';
import { DeviceNode, SimulationState } from '../types/network';
import {
  ATTACKER_IP,
  ATTACKER_MAC,
  GATEWAY_BASELINE_MAC,
  GATEWAY_IP,
  VICTIM_BASELINE_MAC,
  VICTIM_IP,
} from '../data/simulatedNetwork';

interface NetworkTopologyProps {
  devices: DeviceNode[];
  simulationState: SimulationState;
  onStartSpoofing: () => void;
  onSimulateBenign?: () => void;
  onResetSimulation: () => void;
  compact?: boolean;
}

type NodeId = 'victim' | 'switch' | 'gateway' | 'attacker';

export function NetworkTopology({
  devices,
  simulationState,
  onStartSpoofing,
  onSimulateBenign,
  onResetSimulation,
  compact = false,
}: NetworkTopologyProps) {
  const [selectedNode, setSelectedNode] = useState<NodeId>('victim');
  const [paused, setPaused] = useState(false);

  const isSpoofing = simulationState === 'spoofing';
  const gatewayDevice = devices.find((d) => d.isGateway);
  const currentGatewayMac = gatewayDevice?.observedMac ?? GATEWAY_BASELINE_MAC;

  const nodeDetails: Record<
    NodeId,
    {
      title: string;
      role: string;
      ip: string;
      mac: string;
      description: string;
      arpCache: { ip: string; mac: string; status: 'normal' | 'poisoned' }[];
    }
  > = {
    victim: {
      title: 'Student Laptop (Victim)',
      role: 'LAN Endpoint',
      ip: VICTIM_IP,
      mac: VICTIM_BASELINE_MAC,
      description: isSpoofing
        ? 'The victim ARP cache has been overwritten by forged ARP replies. It now sends gateway-bound packets to the Attacker MAC address.'
        : 'Normal operation. Outbound traffic is resolved to the legitimate Router / Gateway hardware address.',
      arpCache: [
        {
          ip: GATEWAY_IP,
          mac: isSpoofing ? ATTACKER_MAC : GATEWAY_BASELINE_MAC,
          status: isSpoofing ? 'poisoned' : 'normal',
        },
        {
          ip: '192.168.1.20',
          mac: 'AA:BB:CC:77:88:99',
          status: 'normal',
        },
      ],
    },
    switch: {
      title: 'Local LAN Switch (Simulated)',
      role: 'Layer 2 Relay',
      ip: 'Layer 2 Bridge',
      mac: '00:11:22:00:AA:01',
      description: isSpoofing
        ? 'Without Dynamic ARP Inspection (DAI), an unmanaged switch forwards forged ARP replies to connected hosts without validation.'
        : 'Forwards Ethernet frames using MAC address learning across all trusted LAN ports.',
      arpCache: [
        { ip: 'Port 1 → Victim', mac: VICTIM_BASELINE_MAC, status: 'normal' },
        { ip: 'Port 2 → Gateway', mac: GATEWAY_BASELINE_MAC, status: 'normal' },
        {
          ip: 'Port 3 → Attacker',
          mac: ATTACKER_MAC,
          status: isSpoofing ? 'poisoned' : 'normal',
        },
      ],
    },
    gateway: {
      title: 'Router / Gateway',
      role: 'Default Gateway',
      ip: GATEWAY_IP,
      mac: GATEWAY_BASELINE_MAC,
      description: isSpoofing
        ? 'The router itself is still authentic, but the attacker also impersonates the victim to intercept return traffic.'
        : 'Routes packets between the local 192.168.1.0/24 subnet and external networks.',
      arpCache: [
        {
          ip: VICTIM_IP,
          mac: isSpoofing ? ATTACKER_MAC : VICTIM_BASELINE_MAC,
          status: isSpoofing ? 'poisoned' : 'normal',
        },
        { ip: '192.168.1.25', mac: 'AA:BB:CC:AA:BB:CC', status: 'normal' },
      ],
    },
    attacker: {
      title: 'Attacker Simulation Node',
      role: 'Safe Educational Actor',
      ip: ATTACKER_IP,
      mac: ATTACKER_MAC,
      description: isSpoofing
        ? 'Actively demonstrating forged gratuitous ARP claims in software only. No real packets are transmitted over your network.'
        : 'Currently passive / standby. Click "Start ARP Spoofing Simulation" to observe how forged IP-to-MAC claims reroute traffic.',
      arpCache: [
        { ip: GATEWAY_IP, mac: GATEWAY_BASELINE_MAC, status: 'normal' },
        { ip: VICTIM_IP, mac: VICTIM_BASELINE_MAC, status: 'normal' },
      ],
    },
  };

  const activeInfo = nodeDetails[selectedNode];

  return (
    <div className="space-y-5">
      {/* Header & Interactive Controls */}
      {!compact && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Interactive Network Topology
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Visual comparison of normal LAN communication and simulated ARP spoofing interception.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#0c1c38] hover:bg-[#132a52] text-slate-200 border border-blue-500/25 cursor-pointer whitespace-nowrap"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{paused ? 'Resume Flow' : 'Pause Flow'}</span>
            </button>
            <button
              type="button"
              onClick={onStartSpoofing}
              disabled={isSpoofing}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isSpoofing
                  ? 'bg-red-500/20 text-red-200 border border-red-500/40 cursor-default'
                  : 'bg-red-600 hover:bg-red-500 text-white'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Start ARP Spoofing Simulation</span>
            </button>
            {onSimulateBenign && (
              <button
                type="button"
                onClick={onSimulateBenign}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/35 cursor-pointer whitespace-nowrap"
              >
                <span>Benign Change</span>
              </button>
            )}
            <button
              type="button"
              onClick={onResetSimulation}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0c1c38] hover:bg-[#132a52] text-slate-200 border border-blue-500/25 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}

      {/* Two-zone layout: Interactive SVG Diagram + Node ARP Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* SVG Canvas */}
        <div className="xl:col-span-8 rounded-xl bg-[#091529] border border-blue-500/18 p-4 sm:p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {isSpoofing ? (
                <>
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span className="text-red-300">
                    ARP Spoofing Active — Traffic Rerouted Through Attacker Node
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">
                    Normal Communication — Direct Victim to Gateway Path
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-cyan-400 inline-block" />
                Normal Traffic
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-red-500 inline-block" />
                Forged ARP / Intercepted
              </span>
            </div>
          </div>

          <div className="relative w-full overflow-hidden rounded-lg bg-[#050d1e] border border-blue-500/12">
            {/* Subtle background grid */}
            <svg
              viewBox="0 0 800 410"
              className="w-full h-auto block"
              role="img"
              aria-label="Interactive network topology diagram showing Victim, Switch, Gateway, and Attacker nodes"
            >
              <defs>
                <pattern
                  id="topologyGrid"
                  width="32"
                  height="32"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="#1E3A5F"
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />
                </pattern>
                <marker
                  id="arrowCyan"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#22D3EE" />
                </marker>
                <marker
                  id="arrowRed"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#EF4444" />
                </marker>
                <marker
                  id="arrowAmber"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
                </marker>
              </defs>

              <rect width="800" height="410" fill="url(#topologyGrid)" />

              {/* Static baseline physical lines */}
              <line
                x1="165"
                y1="145"
                x2="365"
                y2="145"
                stroke={isSpoofing ? '#334155' : '#0EA5E9'}
                strokeOpacity={isSpoofing ? 0.35 : 0.4}
                strokeWidth="3"
              />
              <line
                x1="435"
                y1="145"
                x2="635"
                y2="145"
                stroke={isSpoofing ? '#334155' : '#0EA5E9'}
                strokeOpacity={isSpoofing ? 0.35 : 0.4}
                strokeWidth="3"
              />
              <line
                x1="400"
                y1="185"
                x2="400"
                y2="295"
                stroke={isSpoofing ? '#EF4444' : '#334155'}
                strokeOpacity={isSpoofing ? 0.45 : 0.45}
                strokeWidth="2.5"
                strokeDasharray={isSpoofing ? '6 5' : undefined}
              />

              {/* Animated packet flows */}
              {!isSpoofing ? (
                <>
                  {/* Direct Victim <-> Switch <-> Gateway normal flow */}
                  <path
                    d="M 185 137 L 350 137"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="3"
                    markerEnd="url(#arrowCyan)"
                    className={paused ? '' : 'animate-flow'}
                  />
                  <path
                    d="M 450 137 L 615 137"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="3"
                    markerEnd="url(#arrowCyan)"
                    className={paused ? '' : 'animate-flow'}
                  />
                  <path
                    d="M 615 154 L 450 154"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.4"
                    className={paused ? '' : 'animate-flow'}
                  />
                  <path
                    d="M 350 154 L 185 154"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.4"
                    className={paused ? '' : 'animate-flow'}
                  />

                  <text
                    x="400"
                    y="100"
                    textAnchor="middle"
                    fill="#67E8F9"
                    fontSize="12"
                    fontWeight="600"
                  >
                    Verified Direct Path (Baseline Trusted)
                  </text>
                  <text
                    x="400"
                    y="246"
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="11"
                  >
                    Passive / No forged replies
                  </text>
                </>
              ) : (
                <>
                  {/* Intercepted curved MitM traffic: Victim -> Attacker -> Gateway */}
                  <path
                    d="M 155 182 Q 210 315 330 330"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="3.2"
                    markerEnd="url(#arrowRed)"
                    className={paused ? '' : 'animate-flow-fast'}
                  />
                  <path
                    d="M 470 330 Q 590 315 645 182"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="3.2"
                    markerEnd="url(#arrowAmber)"
                    className={paused ? '' : 'animate-flow-fast'}
                  />

                  {/* Forged ARP reply beams upward from attacker */}
                  <path
                    d="M 365 296 Q 290 220 185 170"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2"
                    strokeOpacity="0.85"
                    className={paused ? '' : 'animate-flow'}
                  />
                  <path
                    d="M 435 296 Q 510 220 615 170"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2"
                    strokeOpacity="0.85"
                    className={paused ? '' : 'animate-flow'}
                  />

                  {/* Warning pill labels rendered inside SVG */}
                  <rect
                    x="130"
                    y="258"
                    width="156"
                    height="24"
                    rx="6"
                    fill="#2A0B14"
                    stroke="#EF4444"
                    strokeOpacity="0.65"
                  />
                  <text
                    x="208"
                    y="274"
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize="10.5"
                    fontWeight="600"
                  >
                    Intercepted Victim Traffic
                  </text>

                  <rect
                    x="514"
                    y="258"
                    width="156"
                    height="24"
                    rx="6"
                    fill="#2A1906"
                    stroke="#F59E0B"
                    strokeOpacity="0.65"
                  />
                  <text
                    x="592"
                    y="274"
                    textAnchor="middle"
                    fill="#FCD34D"
                    fontSize="10.5"
                    fontWeight="600"
                  >
                    Relayed to Real Gateway
                  </text>

                  <text
                    x="400"
                    y="96"
                    textAnchor="middle"
                    fill="#F87171"
                    fontSize="12"
                    fontWeight="600"
                  >
                    Direct Path Bypassed — Man-in-the-Middle Position Simulated
                  </text>
                </>
              )}

              {/* Node: Victim Computer */}
              <g
                transform="translate(75, 100)"
                onClick={() => setSelectedNode('victim')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('victim')}
              >
                <rect
                  width="115"
                  height="88"
                  rx="12"
                  fill="#0A1B36"
                  stroke={
                    selectedNode === 'victim'
                      ? '#22D3EE'
                      : isSpoofing
                      ? '#EF4444'
                      : '#3B82F6'
                  }
                  strokeWidth={selectedNode === 'victim' ? 2.5 : 1.5}
                />
                <foreignObject x="0" y="10" width="115" height="72">
                  <div className="flex flex-col items-center text-center px-2">
                    <Laptop
                      className={`w-6 h-6 ${
                        isSpoofing ? 'text-red-400' : 'text-cyan-300'
                      }`}
                    />
                    <span className="mt-1 text-[11px] font-semibold text-white">
                      Victim PC
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {VICTIM_IP}
                    </span>
                  </div>
                </foreignObject>
              </g>

              {/* Node: Switch */}
              <g
                transform="translate(345, 108)"
                onClick={() => setSelectedNode('switch')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('switch')}
              >
                <rect
                  width="110"
                  height="72"
                  rx="10"
                  fill="#0A182F"
                  stroke={selectedNode === 'switch' ? '#22D3EE' : '#334155'}
                  strokeWidth={selectedNode === 'switch' ? 2.5 : 1.5}
                />
                <foreignObject x="0" y="10" width="110" height="56">
                  <div className="flex flex-col items-center text-center px-2">
                    <div className="flex items-center gap-1 mb-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSpoofing ? 'bg-red-500' : 'bg-slate-600'
                        }`}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-white">
                      LAN Switch
                    </span>
                    <span className="text-[9.5px] text-slate-400">
                      No DAI Enabled
                    </span>
                  </div>
                </foreignObject>
              </g>

              {/* Node: Router / Gateway */}
              <g
                transform="translate(610, 100)"
                onClick={() => setSelectedNode('gateway')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('gateway')}
              >
                <rect
                  width="120"
                  height="88"
                  rx="12"
                  fill="#0A1B36"
                  stroke={
                    selectedNode === 'gateway'
                      ? '#22D3EE'
                      : isSpoofing
                      ? '#F59E0B'
                      : '#10B981'
                  }
                  strokeWidth={selectedNode === 'gateway' ? 2.5 : 1.5}
                />
                <foreignObject x="0" y="10" width="120" height="72">
                  <div className="flex flex-col items-center text-center px-2">
                    <Router
                      className={`w-6 h-6 ${
                        isSpoofing ? 'text-amber-300' : 'text-emerald-400'
                      }`}
                    />
                    <span className="mt-1 text-[11px] font-semibold text-white">
                      Router / Gateway
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {GATEWAY_IP}
                    </span>
                  </div>
                </foreignObject>
              </g>

              {/* Node: Attacker Simulation Node */}
              <g
                transform="translate(320, 294)"
                onClick={() => setSelectedNode('attacker')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('attacker')}
              >
                <rect
                  width="160"
                  height="90"
                  rx="12"
                  fill={isSpoofing ? '#230912' : '#0B162B'}
                  stroke={
                    selectedNode === 'attacker'
                      ? '#22D3EE'
                      : isSpoofing
                      ? '#EF4444'
                      : '#475569'
                  }
                  strokeWidth={selectedNode === 'attacker' || isSpoofing ? 2.4 : 1.5}
                />
                <foreignObject x="0" y="10" width="160" height="74">
                  <div className="flex flex-col items-center text-center px-2">
                    <UserX
                      className={`w-6 h-6 ${
                        isSpoofing ? 'text-red-400' : 'text-slate-400'
                      }`}
                    />
                    <span
                      className={`mt-1 text-[11px] font-semibold ${
                        isSpoofing ? 'text-red-200' : 'text-slate-200'
                      }`}
                    >
                      Attacker Node (Sim)
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {ATTACKER_IP}
                    </span>
                    <span
                      className={`mt-0.5 text-[9.5px] font-mono ${
                        isSpoofing ? 'text-red-300' : 'text-slate-500'
                      }`}
                    >
                      {ATTACKER_MAC}
                    </span>
                  </div>
                </foreignObject>
              </g>
            </svg>
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            Click any node in the diagram to inspect its simulated IP, MAC address, and local ARP cache table.
          </p>
        </div>

        {/* Selected Node Inspector */}
        <div className="xl:col-span-4 rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Selected Node · {activeInfo.role}
            </p>
            <h3 className="mt-1 text-lg font-bold text-white">
              {activeInfo.title}
            </h3>
            <div className="mt-3 space-y-2 text-xs border-b border-blue-500/12 pb-3.5">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">IP Address</span>
                <span className="font-mono text-slate-200">{activeInfo.ip}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Hardware MAC</span>
                <span className="font-mono text-slate-200">{activeInfo.mac}</span>
              </div>
              {selectedNode === 'gateway' && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Network Observed MAC</span>
                  <span
                    className={`font-mono font-semibold ${
                      currentGatewayMac !== GATEWAY_BASELINE_MAC
                        ? 'text-red-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {currentGatewayMac}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-3.5 text-sm text-slate-300 leading-relaxed">
              {activeInfo.description}
            </p>

            {/* Simulated Local ARP Cache */}
            <div className="mt-5">
              <h4 className="text-xs font-semibold text-slate-300 mb-2">
                Simulated ARP Cache Table
              </h4>
              <div className="rounded-lg bg-[#050d1e] border border-blue-500/15 divide-y divide-blue-500/10">
                {activeInfo.arpCache.map((row) => (
                  <div
                    key={`${row.ip}-${row.mac}`}
                    className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-mono text-slate-300 truncate">
                      {row.ip}
                    </span>
                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono block ${
                          row.status === 'poisoned'
                            ? 'text-red-400 font-semibold'
                            : 'text-emerald-300'
                        }`}
                      >
                        {row.mac}
                      </span>
                      {row.status === 'poisoned' && (
                        <span className="text-[10px] text-red-400 font-medium">
                          Poisoned / Unexpected
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-blue-500/12 text-[11px] text-slate-400 leading-relaxed">
            Safe software simulation only. No packets are transmitted on your physical network.
          </div>
        </div>
      </div>
    </div>
  );
}
