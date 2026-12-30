import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { AlertSeverity, SecurityAlert } from '../types/network';

interface AlertsPageProps {
  alerts: SecurityAlert[];
  selectedAlert: SecurityAlert | null;
  onSelectAlert: (alert: SecurityAlert | null) => void;
  onUpdateAlertStatus: (
    alertId: string,
    status: SecurityAlert['status']
  ) => void;
}

export function AlertsPage({
  alerts,
  selectedAlert,
  onSelectAlert,
  onUpdateAlertStatus,
}: AlertsPageProps) {
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | AlertSeverity>('All');

  const filteredAlerts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((a) => {
      if (severityFilter !== 'All' && a.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        a.id.toLowerCase().includes(q) ||
        a.detectedIp.toLowerCase().includes(q) ||
        a.originalMac.toLowerCase().includes(q) ||
        a.newMac.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
      );
    });
  }, [alerts, query, severityFilter]);

  function exportCsv() {
    const headers = [
      'Alert ID',
      'Detected IP',
      'Original MAC',
      'New MAC',
      'Detection Time',
      'Severity',
      'Status',
      'Description',
    ];
    const rows = filteredAlerts.map((a) =>
      [
        a.id,
        a.detectedIp,
        a.originalMac,
        a.newMac,
        a.detectedAt,
        a.severity,
        a.status,
        `"${a.description.replace(/"/g, '""')}"`,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'netsentinel-simulated-alerts.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5 animate-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Security Alerts
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Simulated anomaly records generated when incoming IP-to-MAC mappings deviate from the baseline.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0c1c38] hover:bg-[#132a52] text-slate-100 border border-blue-500/25 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Search & Severity Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Alert ID, IP, MAC, or description..."
            className="w-full rounded-lg bg-[#091529] border border-blue-500/20 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-lg bg-[#091529] border border-blue-500/20 p-1"
          role="group"
          aria-label="Filter alerts by severity"
        >
          {(['All', 'High', 'Medium', 'Low'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                severityFilter === sev
                  ? sev === 'High'
                    ? 'bg-red-600 text-white'
                    : sev === 'Medium'
                    ? 'bg-amber-600 text-white'
                    : 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Table */}
      <div className="rounded-xl bg-[#091529] border border-blue-500/18 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-blue-500/18 bg-[#071124] text-xs font-medium text-slate-400">
                <th className="py-3.5 px-4">Alert ID</th>
                <th className="py-3.5 px-4">Detected IP</th>
                <th className="py-3.5 px-4">Original MAC</th>
                <th className="py-3.5 px-4">New MAC</th>
                <th className="py-3.5 px-4">Detection Time</th>
                <th className="py-3.5 px-4">Severity</th>
                <th className="py-3.5 px-4">Description</th>
                <th className="py-3.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/10 text-xs">
              {filteredAlerts.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 px-4 text-center text-sm text-slate-400"
                  >
                    No alerts match your current search or severity filter.
                  </td>
                </tr>
              ) : (
                filteredAlerts.map((alert) => {
                  const isHigh = alert.severity === 'High';
                  const isMed = alert.severity === 'Medium';
                  const isSelected = selectedAlert?.id === alert.id;

                  return (
                    <tr
                      key={alert.id}
                      onClick={() => onSelectAlert(alert)}
                      className={`cursor-pointer transition-colors hover:bg-white/[0.03] ${
                        isSelected
                          ? 'bg-blue-950/40'
                          : isHigh && alert.status === 'Active'
                          ? 'bg-red-950/15'
                          : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-semibold text-cyan-300 whitespace-nowrap">
                        {alert.id}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-100 whitespace-nowrap">
                        {alert.detectedIp}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                        {alert.originalMac}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                        <span
                          className={
                            isHigh
                              ? 'text-red-300 font-semibold'
                              : isMed
                              ? 'text-amber-300'
                              : 'text-sky-300'
                          }
                        >
                          {alert.newMac}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                        {alert.detectedAt}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-semibold">
                        <span
                          className={
                            isHigh
                              ? 'text-red-400'
                              : isMed
                              ? 'text-amber-300'
                              : 'text-sky-400'
                          }
                        >
                          {alert.severity}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 max-w-[300px]">
                        <p className="font-medium text-white truncate">
                          {alert.title}
                        </p>
                        <p className="text-slate-400 line-clamp-1 mt-0.5">
                          {alert.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span
                          className={
                            alert.status === 'Active'
                              ? 'text-red-300 font-semibold'
                              : alert.status === 'Resolved'
                              ? 'text-emerald-400'
                              : alert.status === 'False Positive'
                              ? 'text-slate-400'
                              : 'text-amber-300'
                          }
                        >
                          {alert.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Alert Analysis Panel */}
      {selectedAlert && (
        <div className="rounded-xl bg-[#091529] border border-cyan-500/30 p-5 animate-enter">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {selectedAlert.severity === 'High' ? (
                <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
              ) : selectedAlert.severity === 'Medium' ? (
                <AlertTriangle className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-6 h-6 text-sky-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-xs font-mono text-cyan-400">
                  {selectedAlert.id} · {selectedAlert.packetType} ·{' '}
                  {selectedAlert.detectedAt}
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-white">
                  {selectedAlert.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectAlert(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
              aria-label="Close alert details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-lg bg-[#050d1e] border border-blue-500/15 p-3.5">
              <p className="text-slate-400">Detected IP</p>
              <p className="mt-1 font-mono text-sm text-white">
                {selectedAlert.detectedIp}
              </p>
            </div>
            <div className="rounded-lg bg-[#050d1e] border border-blue-500/15 p-3.5">
              <p className="text-slate-400">Original Baseline MAC</p>
              <p className="mt-1 font-mono text-sm text-emerald-300">
                {selectedAlert.originalMac}
              </p>
            </div>
            <div className="rounded-lg bg-[#050d1e] border border-blue-500/15 p-3.5">
              <p className="text-slate-400">Newly Observed MAC</p>
              <p className="mt-1 font-mono text-sm text-red-300">
                {selectedAlert.newMac}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h3 className="text-xs font-semibold text-slate-300">
                Alert Analysis
              </h3>
              <p className="mt-1.5 text-slate-300 leading-relaxed">
                {selectedAlert.description}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-cyan-300">
                Recommended Action
              </h3>
              <p className="mt-1.5 text-slate-300 leading-relaxed">
                {selectedAlert.mitigation}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-blue-500/15 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Classification note: Automated engines flag anomalies for review; human verification confirms intent.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdateAlertStatus(selectedAlert.id, 'False Positive')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/60 cursor-pointer"
              >
                Mark False Positive
              </button>
              <button
                type="button"
                onClick={() => onUpdateAlertStatus(selectedAlert.id, 'Investigating')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/30 cursor-pointer"
              >
                Investigating
              </button>
              <button
                type="button"
                onClick={() => onUpdateAlertStatus(selectedAlert.id, 'Resolved')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Resolved</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
