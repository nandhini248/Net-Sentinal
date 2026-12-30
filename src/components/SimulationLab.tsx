import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Info,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ArpEvent, DeviceNode, SimulationState } from '../types/network';
import {
  ATTACKER_MAC,
  GATEWAY_BASELINE_MAC,
  GATEWAY_IP,
} from '../data/simulatedNetwork';
import { NetworkTopology } from './NetworkTopology';
import { IncomingArpClaim } from '../utils/arpEngine';

interface SimulationLabProps {
  devices: DeviceNode[];
  events: ArpEvent[];
  simulationState: SimulationState;
  onStartSpoofing: () => void;
  onSimulateBenignChange: () => void;
  onSimulateNewDevice: () => void;
  onInjectCustomClaim: (claim: IncomingArpClaim) => void;
  onResetSimulation: () => void;
}

const MITM_STEPS = [
  {
    step: '01',
    title: 'Normal Baseline Mapping',
    text: `Before the simulation, the Victim PC stores the trusted gateway mapping ${GATEWAY_IP} → ${GATEWAY_BASELINE_MAC} and communicates directly with the router.`,
  },
  {
    step: '02',
    title: 'Unsolicited Forged ARP Reply',
    text: `The simulated Attacker node sends a forged "is-at" reply claiming that ${GATEWAY_IP} now belongs to ${ATTACKER_MAC}. Because classic ARP is stateless, hosts accept replies without authentication.`,
  },
  {
    step: '03',
    title: 'ARP Cache Poisoning',
    text: `The Victim updates its local ARP cache table to point the default gateway IP to the attacker's MAC address. Outbound frames now flow to the attacker instead of the router.`,
  },
  {
    step: '04',
    title: 'Man-in-the-Middle Position',
    text: `If the attacker also relays those packets to the real router, both sides appear connected while the attacker can inspect unencrypted traffic, alter packets, or drop connections.`,
  },
  {
    step: '05',
    title: 'Anomaly Detection & Verification',
    text: `NetSentinel compares each incoming claim against the baseline mapping. Gateway MAC swaps trigger High-severity alerts, while isolated non-gateway changes trigger Review alerts to avoid false positives.`,
  },
];

export function SimulationLab({
  devices,
  events,
  simulationState,
  onStartSpoofing,
  onSimulateBenignChange,
  onSimulateNewDevice,
  onInjectCustomClaim,
  onResetSimulation,
}: SimulationLabProps) {
  const [customIp, setCustomIp] = useState('192.168.1.1');
  const [customMac, setCustomMac] = useState('CA:FE:BA:BE:00:42');
  const [customGratuitous, setCustomGratuitous] = useState(true);
  const [showCustomForm, setShowCustomForm] = useState(false);

  const isSpoofing = simulationState === 'spoofing';
  const gateway = devices.find((d) => d.isGateway);
  const observedGatewayMac = gateway?.observedMac ?? GATEWAY_BASELINE_MAC;

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customIp.trim() || !customMac.trim()) return;
    onInjectCustomClaim({
      sourceIp: customIp.trim(),
      claimedMac: customMac.trim().toUpperCase(),
      targetIp: '192.168.1.10',
      opcode: 'is-at',
      isGratuitous: customGratuitous,
      contextHint: 'custom',
    });
    setShowCustomForm(false);
  }

  return (
    <div className="space-y-6 animate-enter">
      {/* Page Title & Action Deck */}
      <div className="rounded-xl bg-[#091529] border border-blue-500/20 p-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-cyan-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Safe Educational Software Simulation · No Real Attack Packets</span>
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
              ARP Spoofing &amp; Detection Simulation Lab
            </h1>
            <p className="mt-1 text-sm text-slate-400 max-w-2xl">
              Trigger controlled ARP mapping events to compare baseline verification, suspicious gateway spoofing, and benign MAC changes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onStartSpoofing}
              disabled={isSpoofing}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isSpoofing
                  ? 'bg-red-500/20 text-red-200 border border-red-500/40 cursor-default'
                  : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_6px_18px_rgba(220,38,38,0.3)]'
              }`}
            >
              {isSpoofing ? (
                <ShieldAlert className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>Start ARP Spoofing Simulation</span>
            </button>

            <button
              type="button"
              onClick={onSimulateBenignChange}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/35 transition-colors cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Benign MAC Change</span>
            </button>

            <button
              type="button"
              onClick={onSimulateNewDevice}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-blue-500/15 hover:bg-blue-500/25 text-cyan-200 border border-blue-500/35 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>New Device</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-medium bg-[#0d1f3d] hover:bg-[#142c54] text-slate-200 border border-blue-500/25 cursor-pointer whitespace-nowrap"
            >
              <span>Custom Event</span>
            </button>

            <button
              type="button"
              onClick={onResetSimulation}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600/60 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Simulation</span>
            </button>
          </div>
        </div>

        {/* Optional Custom ARP Event Injector */}
        {showCustomForm && (
          <form
            onSubmit={handleCustomSubmit}
            className="mt-4 pt-4 border-t border-blue-500/15 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Simulated Source IP
              </label>
              <input
                type="text"
                value={customIp}
                onChange={(e) => setCustomIp(e.target.value)}
                placeholder="192.168.1.1"
                className="w-full rounded-lg bg-[#050d1e] border border-blue-500/25 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Claimed MAC Address
              </label>
              <input
                type="text"
                value={customMac}
                onChange={(e) => setCustomMac(e.target.value)}
                placeholder="CA:FE:BA:BE:00:42"
                className="w-full rounded-lg bg-[#050d1e] border border-blue-500/25 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-300 pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={customGratuitous}
                onChange={(e) => setCustomGratuitous(e.target.checked)}
                className="rounded border-blue-500/40 bg-[#050d1e] text-cyan-500 focus:ring-0"
              />
              Gratuitous (unsolicited) ARP reply
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-[#040A18] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Send to Detection Engine
            </button>
          </form>
        )}
      </div>

      {/* Side-by-side Normal vs Observed IP-to-MAC Mapping Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-[#091529] border border-emerald-500/25 p-5">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Normal Baseline Gateway Mapping</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-sm">
            <span className="px-3 py-1.5 rounded-lg bg-[#050d1e] border border-blue-500/20 text-slate-200">
              {GATEWAY_IP}
            </span>
            <ArrowRight className="w-4 h-4 text-emerald-400" />
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold">
              {GATEWAY_BASELINE_MAC}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-400 leading-relaxed">
            Trusted MAC address recorded when the simulated LAN was verified clean. All gateway traffic should resolve to this hardware address.
          </p>
        </div>

        <div
          className={`rounded-xl bg-[#091529] border p-5 transition-colors ${
            isSpoofing ? 'border-red-500/45 bg-red-950/20' : 'border-blue-500/20'
          }`}
        >
          <div
            className={`flex items-center gap-2 text-xs font-semibold ${
              isSpoofing ? 'text-red-400' : 'text-cyan-400'
            }`}
          >
            {isSpoofing ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <Info className="w-4 h-4" />
            )}
            <span>
              {isSpoofing
                ? 'Suspicious Observed Mapping Change'
                : 'Currently Observed Gateway Mapping'}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-sm">
            <span className="px-3 py-1.5 rounded-lg bg-[#050d1e] border border-blue-500/20 text-slate-200">
              {GATEWAY_IP}
            </span>
            <ArrowRight
              className={`w-4 h-4 ${
                isSpoofing ? 'text-red-400' : 'text-cyan-400'
              }`}
            />
            <span
              className={`px-3 py-1.5 rounded-lg border font-semibold ${
                isSpoofing
                  ? 'bg-red-500/15 border-red-500/40 text-red-300'
                  : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200'
              }`}
            >
              {observedGatewayMac}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-400 leading-relaxed">
            {isSpoofing
              ? 'Mismatch detected! Unexpected MAC claimed the gateway IP. This could allow the attacker to intercept traffic between Victim and Router.'
              : 'Observed mapping currently matches the trusted baseline entry. Click "Start ARP Spoofing Simulation" to test detection.'}
          </p>
        </div>
      </div>

      {/* Embedded Animated Topology */}
      <NetworkTopology
        devices={devices}
        simulationState={simulationState}
        onStartSpoofing={onStartSpoofing}
        onResetSimulation={onResetSimulation}
        compact
      />

      {/* Bottom Split: How MitM Works + Live Engine Event Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 rounded-xl bg-[#091529] border border-blue-500/18 p-5">
          <h2 className="text-base font-semibold text-white">
            How This Change Enables a Man-in-the-Middle Attack
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Step-by-step educational breakdown of ARP spoofing mechanics
          </p>
          <div className="mt-4 space-y-3.5">
            {MITM_STEPS.map((item) => {
              const highlight =
                isSpoofing && (item.step === '02' || item.step === '03' || item.step === '04');
              return (
                <div
                  key={item.step}
                  className={`rounded-lg p-3.5 border transition-colors ${
                    highlight
                      ? 'bg-red-950/25 border-red-500/35'
                      : 'bg-[#061022] border-blue-500/12'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`text-xs font-mono font-semibold mt-0.5 ${
                        highlight ? 'text-red-400' : 'text-cyan-400'
                      }`}
                    >
                      {item.step}.
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-6 rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                ARP Detection Engine Event Log
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Every simulated packet compared against the baseline mapping
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {events.length} events
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[430px] divide-y divide-blue-500/10 pr-1">
            {events.map((ev) => {
              const badgeClass =
                ev.verdict === 'suspicious'
                  ? 'text-red-400'
                  : ev.verdict === 'review'
                  ? 'text-amber-300'
                  : ev.verdict === 'info'
                  ? 'text-sky-300'
                  : 'text-emerald-400';
              const label =
                ev.verdict === 'suspicious'
                  ? 'Suspicious'
                  : ev.verdict === 'review'
                  ? 'Needs Review'
                  : ev.verdict === 'info'
                  ? 'New Device'
                  : 'Normal';

              return (
                <div key={ev.id} className="py-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-slate-500">{ev.id}</span>
                      <span className="text-slate-300">{ev.timestamp}</span>
                      <span className="text-cyan-300">
                        {ev.isGratuitous ? 'ARP Gratuitous' : `ARP ${ev.opcode}`}
                      </span>
                    </div>
                    <span className={`font-semibold ${badgeClass}`}>
                      {label}
                    </span>
                  </div>
                  <p className="font-mono text-slate-200">
                    {ev.sourceIp} claims {ev.claimedMac}{' '}
                    <span className="text-slate-500">→ {ev.targetIp}</span>
                  </p>
                  <p className="text-slate-400 leading-relaxed">{ev.reason}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
