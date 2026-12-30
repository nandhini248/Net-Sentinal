import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Laptop,
  Monitor,
  Play,
  RotateCcw,
  Router,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Tv,
} from 'lucide-react';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DeviceNode,
  NavSection,
  SecurityAlert,
  SimulationState,
  TimeRange,
  TrafficPoint,
} from '../types/network';
import { GATEWAY_BASELINE_MAC } from '../data/simulatedNetwork';

interface OverviewPageProps {
  devices: DeviceNode[];
  alerts: SecurityAlert[];
  trafficData: TrafficPoint[];
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
  totalArpPackets: number;
  simulationState: SimulationState;
  onStartSpoofing: () => void;
  onResetSimulation: () => void;
  onNavigate: (section: NavSection) => void;
  onSelectAlert: (alert: SecurityAlert) => void;
}

function getDeviceIcon(role: DeviceNode['role']) {
  switch (role) {
    case 'gateway':
      return Router;
    case 'victim':
      return Laptop;
    case 'mobile':
      return Smartphone;
    case 'workstation':
      return Monitor;
    case 'attacker':
      return ShieldAlert;
    default:
      return Tv;
  }
}

export function OverviewPage({
  devices,
  alerts,
  trafficData,
  timeRange,
  onTimeRangeChange,
  totalArpPackets,
  simulationState,
  onStartSpoofing,
  onResetSimulation,
  onNavigate,
  onSelectAlert,
}: OverviewPageProps) {
  const isSpoofing = simulationState === 'spoofing';
  const activeHighAlerts = alerts.filter(
    (a) => a.severity === 'High' && a.status === 'Active'
  );
  const suspiciousCount = alerts.filter(
    (a) => (a.severity === 'High' || a.severity === 'Medium') && a.status !== 'Resolved' && a.status !== 'False Positive'
  ).length;
  const reviewCount = alerts.filter(
    (a) => a.severity === 'Low' && a.status !== 'Resolved' && a.status !== 'False Positive'
  ).length;
  const monitoredDevices = devices.filter((d) => !d.isSimulatedAttacker);
  const gateway = devices.find((d) => d.isGateway);

  const securityStatusLabel = isSpoofing
    ? 'Alert Active'
    : suspiciousCount > 0
    ? 'Warning'
    : reviewCount > 0
    ? 'Review'
    : 'Normal';

  const statusTone = isSpoofing
    ? {
        ringColor: '#EF4444',
        textClass: 'text-red-400',
        kpiLine: 'kpi-line-red',
        progress: 28,
        summary: 'Gateway IP-to-MAC mismatch detected',
      }
    : suspiciousCount > 0
    ? {
        ringColor: '#F59E0B',
        textClass: 'text-amber-300',
        kpiLine: 'kpi-line-amber',
        progress: 62,
        summary: 'Suspicious event requires investigation',
      }
    : {
        ringColor: '#10B981',
        textClass: 'text-emerald-400',
        kpiLine: 'kpi-line-green',
        progress: reviewCount > 0 ? 86 : 100,
        summary:
          reviewCount > 0
            ? 'Baseline stable · Low-risk review queued'
            : 'All baseline IP-to-MAC entries match',
      };

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (statusTone.progress / 100) * circumference;

  const recentAlerts = alerts.slice(0, 4);
  const previewDevices = devices.slice(0, 6);

  return (
    <div className="space-y-6 animate-enter">
      {/* Header banner with title, primary simulation CTA, and range switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 border border-cyan-400/25 text-cyan-300">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Network Security Overview
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Monitor simulated LAN ARP mappings, inspect anomalies, and demonstrate MitM defense.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Range selector */}
          <div
            className="inline-flex items-center rounded-lg bg-[#08152b] border border-blue-500/20 p-1"
            role="group"
            aria-label="Chart time range"
          >
            {(['1h', '6h', '24h'] as TimeRange[]).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => onTimeRangeChange(range)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  timeRange === range
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range === '1h' ? '1H' : range === '6h' ? '6H' : '24H'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onStartSpoofing}
            disabled={isSpoofing}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              isSpoofing
                ? 'bg-red-500/20 text-red-200 border border-red-500/40 cursor-default'
                : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-[0_6px_22px_rgba(6,182,212,0.28)]'
            }`}
          >
            {isSpoofing ? (
              <ShieldAlert className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            <span>
              {isSpoofing
                ? 'Spoofing Simulation Active'
                : 'Start ARP Spoofing Simulation'}
            </span>
          </button>

          {isSpoofing && (
            <button
              type="button"
              onClick={onResetSimulation}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium bg-[#0c1c38] hover:bg-[#132a52] text-slate-100 border border-blue-500/25 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Contextual Alert Banner shown only during active gateway spoofing */}
      {isSpoofing && gateway && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/35 px-4 sm:px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-red-200">
                Simulated Gateway ARP Spoofing Detected ({gateway.ip})
              </p>
              <p className="mt-1 text-red-100/80 leading-relaxed">
                Baseline MAC{' '}
                <span className="font-mono text-emerald-300">
                  {GATEWAY_BASELINE_MAC}
                </span>{' '}
                was unexpectedly overwritten by{' '}
                <span className="font-mono text-red-300 font-semibold">
                  {gateway.observedMac}
                </span>
                . Outbound victim traffic could be intercepted in a Man-in-the-Middle position.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('simulation')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Inspect Attack Flow</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 KPI Summary Cards echoing reference SOC design */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Total Devices Monitored */}
        <div className="relative overflow-hidden rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400">
            <Monitor className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-400 truncate">
              Devices Monitored
            </p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-3xl font-bold font-mono tabular-nums text-white">
                {String(monitoredDevices.length).padStart(2, '0')}
              </span>
              <span className="text-xs font-medium text-blue-400 whitespace-nowrap">
                Simulated LAN
              </span>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[3px] kpi-line-blue" />
        </div>

        {/* KPI 2: Total ARP Packets */}
        <div className="relative overflow-hidden rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
            <Activity className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-400 truncate">
              Total ARP Packets
            </p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-3xl font-bold font-mono tabular-nums text-white">
                {totalArpPackets.toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs font-mono text-cyan-300 whitespace-nowrap">
                <ArrowUpRight className="w-3.5 h-3.5" />
                Live sim
              </span>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[3px] kpi-line-cyan" />
        </div>

        {/* KPI 3: Suspicious Activities Detected */}
        <div className="relative overflow-hidden rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-500/15 border border-red-500/30 text-red-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-400 truncate">
              Suspicious Activities
            </p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span
                className={`text-3xl font-bold font-mono tabular-nums ${
                  suspiciousCount > 0 ? 'text-red-400' : 'text-white'
                }`}
              >
                {String(suspiciousCount).padStart(2, '0')}
              </span>
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                {activeHighAlerts.length > 0
                  ? `${activeHighAlerts.length} High`
                  : '0 High'}
              </span>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[3px] kpi-line-red" />
        </div>

        {/* KPI 4: Security Status */}
        <div className="relative overflow-hidden rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex items-center gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${
              isSpoofing
                ? 'bg-red-500/15 border-red-500/30 text-red-400'
                : suspiciousCount > 0
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            }`}
          >
            {isSpoofing ? (
              <ShieldAlert className="w-6 h-6" />
            ) : (
              <CheckCircle2 className="w-6 h-6" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-400 truncate">
              Security Status
            </p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className={`text-2xl font-bold ${statusTone.textClass}`}>
                {securityStatusLabel}
              </span>
              <span className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap">
                {alerts.filter((a) => a.status !== 'Resolved').length} open
              </span>
            </div>
          </div>
          <div className={`absolute inset-x-0 bottom-0 h-[3px] ${statusTone.kpiLine}`} />
        </div>
      </div>

      {/* Middle Row: Live Monitoring Activity Chart + Security Alerts panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Live Monitoring Activity Chart */}
        <div className="xl:col-span-8 rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Live Monitoring Activity
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Simulated ARP packets, LAN traffic flow, and anomaly spikes ({timeRange})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                Network Traffic
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                ARP Packets
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                Suspicious Spike
              </span>
            </div>
          </div>

          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={trafficData}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="cyanAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="blueAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#1E3A5F"
                  strokeOpacity={0.35}
                  vertical={false}
                  strokeDasharray="3 4"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: '#1E3A5F' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071429',
                    borderColor: 'rgba(59, 130, 246, 0.35)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#E2E8F0',
                  }}
                  labelStyle={{ color: '#94A3B8', marginBottom: '4px' }}
                />
                <Bar
                  dataKey="suspiciousEvents"
                  name="Suspicious Events"
                  fill="#EF4444"
                  radius={[3, 3, 0, 0]}
                  barSize={10}
                />
                <Area
                  type="monotone"
                  dataKey="networkTraffic"
                  name="Network Traffic (pkts)"
                  stroke="#22D3EE"
                  strokeWidth={2.5}
                  fill="url(#cyanAreaFill)"
                  activeDot={{ r: 4, fill: '#22D3EE', stroke: '#040A18', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="arpPackets"
                  name="ARP Packets"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fill="url(#blueAreaFill)"
                  activeDot={{ r: 4, fill: '#3B82F6', stroke: '#040A18', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Security Alerts Quick Feed */}
        <div className="xl:col-span-4 rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-white">Security Alerts</h2>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer whitespace-nowrap"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 divide-y divide-blue-500/12">
            {recentAlerts.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No security alerts generated yet.
              </div>
            ) : (
              recentAlerts.map((alert) => {
                const severityColor =
                  alert.severity === 'High'
                    ? 'text-red-400'
                    : alert.severity === 'Medium'
                    ? 'text-amber-300'
                    : 'text-sky-400';
                const dotColor =
                  alert.severity === 'High'
                    ? 'bg-red-500'
                    : alert.severity === 'Medium'
                    ? 'bg-amber-400'
                    : 'bg-sky-400';

                return (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => onSelectAlert(alert)}
                    className="w-full py-3 first:pt-1 last:pb-1 text-left flex items-start justify-between gap-3 hover:bg-white/[0.025] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${dotColor}`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-100 truncate">
                          {alert.title}
                        </p>
                        <p className="mt-0.5 text-xs font-mono text-slate-400 truncate">
                          {alert.detectedIp} · {alert.id}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-xs font-semibold ${severityColor}`}>
                        {alert.severity}
                      </p>
                      <p className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500">
                        {alert.detectedAt}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Connected Devices Table + Security Status Ring */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Connected Devices / Baseline Table */}
        <div className="xl:col-span-8 rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Connected Devices &amp; ARP Mapping
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Comparing simulated observed MAC addresses against trusted baseline
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('devices')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer whitespace-nowrap"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-blue-500/15 text-xs font-medium text-slate-400">
                  <th className="pb-2.5 pr-4">Device Name</th>
                  <th className="pb-2.5 pr-4">IP Address</th>
                  <th className="pb-2.5 pr-4">Observed MAC</th>
                  <th className="pb-2.5 pr-4">Status</th>
                  <th className="pb-2.5 text-right">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-500/10 text-sm">
                {previewDevices.map((device) => {
                  const Icon = getDeviceIcon(device.role);
                  const macMismatch =
                    device.baselineMac.toUpperCase() !==
                    device.observedMac.toUpperCase();

                  return (
                    <tr
                      key={device.id}
                      className={`hover:bg-white/[0.02] transition-colors ${
                        device.status === 'suspicious' ? 'bg-red-950/20' : ''
                      }`}
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              device.status === 'suspicious'
                                ? 'text-red-400'
                                : 'text-cyan-400/80'
                            }`}
                          />
                          <span className="font-medium text-slate-100 whitespace-nowrap">
                            {device.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-xs text-slate-300 whitespace-nowrap">
                        {device.ip}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-xs whitespace-nowrap">
                        <span
                          className={
                            macMismatch ? 'text-red-300 font-semibold' : 'text-slate-300'
                          }
                        >
                          {device.observedMac}
                        </span>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-xs font-medium">
                        {device.status === 'suspicious' ? (
                          <span className="text-red-400">Suspicious Change</span>
                        ) : device.status === 'review' ? (
                          <span className="text-amber-300">Needs Review</span>
                        ) : device.status === 'passive' ? (
                          <span className="text-slate-400">Standby</span>
                        ) : (
                          <span className="text-emerald-400">Verified Normal</span>
                        )}
                      </td>
                      <td className="py-3 text-right text-xs text-slate-400 whitespace-nowrap">
                        {device.lastSeen}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security Status Gauge Panel */}
        <div className="xl:col-span-4 rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-semibold text-white">Detection Health</h2>
            <button
              type="button"
              onClick={() => onNavigate('topology')}
              className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer whitespace-nowrap"
            >
              Topology →
            </button>
          </div>

          <div className="flex items-center gap-5 my-3">
            <div className="relative h-28 w-28 shrink-0 flex items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 108 108">
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke="#13294d"
                  strokeWidth="9"
                />
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke={statusTone.ringColor}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {isSpoofing ? (
                  <ShieldAlert className="w-7 h-7 text-red-400" />
                ) : (
                  <ShieldCheck className="w-7 h-7 text-cyan-300" />
                )}
              </div>
            </div>

            <div>
              <p className={`text-lg font-bold ${statusTone.textClass}`}>
                {isSpoofing
                  ? 'Possible MitM Risk'
                  : suspiciousCount > 0
                  ? 'Elevated Attention'
                  : 'All Baseline Healthy'}
              </p>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                {statusTone.summary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-blue-500/12">
            <div>
              <p className="text-[11px] text-slate-400">Baseline</p>
              <p className="mt-0.5 text-sm font-mono font-semibold tabular-nums text-emerald-400">
                {devices.filter((d) => d.status === 'normal').length}/{monitoredDevices.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Review</p>
              <p className="mt-0.5 text-sm font-mono font-semibold tabular-nums text-amber-300">
                {reviewCount}
              </p>
            </div>
            <div className="flex flex-col items-start">
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-cyan-400" />
                Engine
              </p>
              <p className="mt-0.5 text-sm font-medium text-cyan-300">
                Simulated
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
