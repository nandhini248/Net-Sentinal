import { useMemo, useState } from 'react';
import {
  Check,
  Laptop,
  Monitor,
  Router,
  Search,
  ShieldAlert,
  Smartphone,
  Tv,
} from 'lucide-react';
import { DeviceNode } from '../types/network';

interface DevicesTableProps {
  devices: DeviceNode[];
  onApproveBaseline: (deviceId: string) => void;
  onStartSpoofing: () => void;
  onResetSimulation: () => void;
}

type StatusFilter = 'all' | 'normal' | 'suspicious' | 'review' | 'passive';

function getRoleIcon(role: DeviceNode['role']) {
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

export function DevicesTable({
  devices,
  onApproveBaseline,
  onStartSpoofing,
  onResetSimulation,
}: DevicesTableProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filteredDevices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return devices.filter((device) => {
      if (statusFilter !== 'all' && device.status !== statusFilter) return false;
      if (!q) return true;
      return (
        device.name.toLowerCase().includes(q) ||
        device.ip.toLowerCase().includes(q) ||
        device.baselineMac.toLowerCase().includes(q) ||
        device.observedMac.toLowerCase().includes(q) ||
        device.vendor.toLowerCase().includes(q)
      );
    });
  }, [devices, query, statusFilter]);

  const mismatchCount = devices.filter(
    (d) => d.baselineMac.toUpperCase() !== d.observedMac.toUpperCase()
  ).length;

  return (
    <div className="space-y-5 animate-enter">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Devices &amp; Baseline ARP Table
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Simulated LAN inventory comparing trusted baseline IP-to-MAC pairs against currently observed addresses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="text-slate-400 mr-1">
            Mismatches:{' '}
            <strong
              className={`font-mono ${
                mismatchCount > 0 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {mismatchCount}
            </strong>
          </span>
          <button
            type="button"
            onClick={onStartSpoofing}
            className="px-3.5 py-2 rounded-lg bg-red-600/90 hover:bg-red-500 text-white font-semibold cursor-pointer whitespace-nowrap"
          >
            Simulate Spoof
          </button>
          <button
            type="button"
            onClick={onResetSimulation}
            className="px-3.5 py-2 rounded-lg bg-[#0c1c38] hover:bg-[#132a52] text-slate-200 border border-blue-500/25 font-medium cursor-pointer whitespace-nowrap"
          >
            Reset Table
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by device, IP, MAC, or vendor..."
            className="w-full rounded-lg bg-[#091529] border border-blue-500/20 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#091529] border border-blue-500/20 p-1"
          role="group"
          aria-label="Filter devices by status"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'normal', label: 'Normal' },
              { id: 'suspicious', label: 'Suspicious' },
              { id: 'review', label: 'Review' },
              { id: 'passive', label: 'Standby' },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-[#091529] border border-blue-500/18 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-500/18 bg-[#071124] text-xs font-medium text-slate-400">
                <th className="py-3.5 px-4">Device</th>
                <th className="py-3.5 px-4">IP Address</th>
                <th className="py-3.5 px-4">Baseline MAC</th>
                <th className="py-3.5 px-4">Observed MAC</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Last Seen</th>
                <th className="py-3.5 px-4 text-right">Baseline Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/10 text-sm">
              {filteredDevices.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 px-4 text-center text-sm text-slate-400"
                  >
                    No simulated devices match the selected search or filter.
                  </td>
                </tr>
              ) : (
                filteredDevices.map((device) => {
                  const Icon = getRoleIcon(device.role);
                  const isMismatch =
                    device.baselineMac.toUpperCase() !==
                    device.observedMac.toUpperCase();

                  return (
                    <tr
                      key={device.id}
                      className={`hover:bg-white/[0.02] transition-colors ${
                        device.status === 'suspicious' ? 'bg-red-950/20' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                              device.status === 'suspicious'
                                ? 'bg-red-500/15 border-red-500/35 text-red-400'
                                : device.isSimulatedAttacker
                                ? 'bg-slate-800 border-slate-600/50 text-slate-300'
                                : 'bg-blue-500/10 border-blue-500/20 text-cyan-300'
                            }`}
                          >
                            <Icon className="w-4.5 h-4.5" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-100 whitespace-nowrap">
                              {device.name}
                            </p>
                            <p className="text-xs text-slate-400 whitespace-nowrap">
                              {device.vendor}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-200 whitespace-nowrap">
                        {device.ip}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-emerald-300/90 whitespace-nowrap">
                        {device.baselineMac}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs whitespace-nowrap">
                        <span
                          className={
                            isMismatch
                              ? 'text-red-300 font-semibold'
                              : 'text-slate-300'
                          }
                        >
                          {device.observedMac}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium whitespace-nowrap">
                        {device.status === 'suspicious' ? (
                          <span className="text-red-400">Suspicious Mismatch</span>
                        ) : device.status === 'review' ? (
                          <span className="text-amber-300">Needs Verification</span>
                        ) : device.status === 'passive' ? (
                          <span className="text-slate-400">Simulated Standby</span>
                        ) : (
                          <span className="text-emerald-400">Verified Normal</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                        {device.lastSeen}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {isMismatch && !device.isGateway ? (
                          <button
                            type="button"
                            onClick={() => onApproveBaseline(device.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve Change</span>
                          </button>
                        ) : isMismatch && device.isGateway ? (
                          <span className="text-xs text-red-300 font-medium">
                            Do Not Trust
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">Matched</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        Note: For legitimate hardware replacements or USB dock reconnects on non-gateway devices, administrators can click <strong className="text-slate-200">Approve Change</strong> to update the trusted baseline. Gateway MAC mismatches should never be blindly trusted without physical verification.
      </p>
    </div>
  );
}
