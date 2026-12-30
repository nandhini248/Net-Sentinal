import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import {
  ArpEvent,
  DeviceNode,
  NavSection,
  SecurityAlert,
  SimulationState,
  TimeRange,
  TrafficPoint,
} from './types/network';
import {
  ATTACKER_MAC,
  GATEWAY_IP,
  INITIAL_ALERTS,
  INITIAL_DEVICES,
  INITIAL_EVENTS,
  INITIAL_TRAFFIC_BY_RANGE,
  VICTIM_IP,
} from './data/simulatedNetwork';
import { evaluateArpClaim, IncomingArpClaim } from './utils/arpEngine';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewPage } from './components/OverviewPage';
import { SimulationLab } from './components/SimulationLab';
import { NetworkTopology } from './components/NetworkTopology';
import { DevicesTable } from './components/DevicesTable';
import { AlertsPage } from './components/AlertsPage';
import { PreventionPage } from './components/PreventionPage';
import { BackendStructurePage } from './components/BackendStructurePage';

interface ToastMessage {
  id: number;
  tone: 'danger' | 'warning' | 'success' | 'info';
  text: string;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [devices, setDevices] = useState<DeviceNode[]>(INITIAL_DEVICES);
  const [alerts, setAlerts] = useState<SecurityAlert[]>(INITIAL_ALERTS);
  const [events, setEvents] = useState<ArpEvent[]>(INITIAL_EVENTS);
  const [simulationState, setSimulationState] =
    useState<SimulationState>('normal');

  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [trafficByRange, setTrafficByRange] = useState<
    Record<TimeRange, TrafficPoint[]>
  >(INITIAL_TRAFFIC_BY_RANGE);
  const [totalArpPackets, setTotalArpPackets] = useState(1428);

  const [selectedAlert, setSelectedAlert] = useState<SecurityAlert | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [newDeviceIndex, setNewDeviceIndex] = useState(60);

  const showToast = useCallback(
    (tone: ToastMessage['tone'], text: string) => {
      const id = Date.now();
      setToast({ id, tone, text });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Periodic gentle live chart animation (simulated packet activity only)
  useEffect(() => {
    const interval = window.setInterval(() => {
      const isSpoofing = simulationState === 'spoofing';
      const arpDelta = isSpoofing
        ? Math.floor(Math.random() * 14) + 18
        : Math.floor(Math.random() * 6) + 3;

      setTotalArpPackets((prev) => prev + arpDelta);

      setTrafficByRange((prev) => {
        const updated: Record<TimeRange, TrafficPoint[]> = { ...prev };
        (['1h', '6h', '24h'] as TimeRange[]).forEach((range) => {
          const series = [...prev[range]];
          const last = series[series.length - 1];
          const nextArp = Math.max(
            18,
            Math.min(
              110,
              isSpoofing
                ? 72 + Math.floor(Math.random() * 24)
                : last.arpPackets + Math.floor(Math.random() * 11) - 5
            )
          );
          const nextNet = Math.max(
            35,
            Math.min(
              120,
              isSpoofing
                ? 88 + Math.floor(Math.random() * 22)
                : last.networkTraffic + Math.floor(Math.random() * 13) - 6
            )
          );
          const nextSuspicious = isSpoofing
            ? 8 + Math.floor(Math.random() * 10)
            : Math.random() > 0.88
            ? 1
            : 0;

          series[series.length - 1] = {
            ...last,
            arpPackets: nextArp,
            networkTraffic: nextNet,
            suspiciousEvents: Math.max(last.suspiciousEvents, nextSuspicious),
          };
          updated[range] = series;
        });
        return updated;
      });
    }, 3200);

    return () => window.clearInterval(interval);
  }, [simulationState]);

  /**
   * Push a simulated ARP claim through the frontend detection engine,
   * updating devices, event log, alerts, and chart spikes together.
   */
  const processArpClaim = useCallback(
    (claim: IncomingArpClaim, addSpikeAmount = 0) => {
      const { event, result } = evaluateArpClaim(claim, devices);

      setEvents((prev) => [event, ...prev]);
      setTotalArpPackets((prev) => prev + (claim.isGratuitous ? 24 : 6));

      setDevices((prev) => {
        const existingIndex = prev.findIndex(
          (d) => d.ip === claim.sourceIp && !d.isSimulatedAttacker
        );
        if (existingIndex === -1) {
          const newDevice: DeviceNode = {
            id: `dev-new-${Date.now()}`,
            name: `Unknown Host (${claim.sourceIp.split('.').pop()})`,
            ip: claim.sourceIp,
            baselineMac: 'Unregistered',
            observedMac: claim.claimedMac.toUpperCase(),
            vendor: 'Unverified Vendor (Simulated)',
            role: 'workstation',
            status: 'review',
            lastSeen: 'Just now',
            note: 'Added automatically when an unknown IP-to-MAC event appeared.',
          };
          return [...prev, newDevice];
        }

        return prev.map((device, idx) =>
          idx === existingIndex
            ? {
                ...device,
                observedMac: claim.claimedMac.toUpperCase(),
                status: result.updatedDeviceStatus ?? device.status,
                lastSeen: 'Just now',
              }
            : device
        );
      });

      if (result.alert) {
        setAlerts((prev) => [result.alert!, ...prev]);
      }

      if (addSpikeAmount > 0) {
        const nowLabel = new Date().toLocaleTimeString('en-GB', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
        });
        setTrafficByRange((prev) => {
          const next = { ...prev };
          (['1h', '6h', '24h'] as TimeRange[]).forEach((range) => {
            const list = [...prev[range].slice(1)];
            list.push({
              label: nowLabel,
              arpPackets: range === '1h' ? 88 : 94,
              networkTraffic: 105,
              suspiciousEvents: addSpikeAmount,
            });
            next[range] = list;
          });
          return next;
        });
      }

      return result;
    },
    [devices]
  );

  // Primary Demo Action: Start safe ARP Spoofing simulation targeting Gateway IP
  const handleStartSpoofing = useCallback(() => {
    const result = processArpClaim(
      {
        sourceIp: GATEWAY_IP,
        claimedMac: ATTACKER_MAC,
        targetIp: VICTIM_IP,
        opcode: 'is-at',
        isGratuitous: true,
        contextHint: 'spoof_attack',
      },
      26
    );
    setSimulationState('spoofing');
    setDevices((prev) =>
      prev.map((d) =>
        d.isSimulatedAttacker
          ? { ...d, status: 'suspicious', lastSeen: 'Active (Sim)' }
          : d
      )
    );
    if (result.alert) {
      setSelectedAlert(result.alert);
    }
    showToast(
      'danger',
      `High Alert: Gateway ${GATEWAY_IP} MAC changed to ${ATTACKER_MAC} (Simulated Spoof).`
    );
  }, [processArpClaim, showToast]);

  // Educational Contrast: Show a benign NIC/dock MAC change that should be reviewed, NOT confirmed malicious
  const handleSimulateBenignChange = useCallback(() => {
    const benignMac = 'AA:BB:CC:77:88:D9';
    processArpClaim(
      {
        sourceIp: '192.168.1.20',
        claimedMac: benignMac,
        targetIp: GATEWAY_IP,
        opcode: 'is-at',
        isGratuitous: false,
        contextHint: 'benign_nic_swap',
      },
      3
    );
    if (simulationState === 'normal') {
      setSimulationState('benign_change');
    }
    showToast(
      'warning',
      'Low-severity review alert created for Desktop-PC MAC change (not confirmed malicious).'
    );
  }, [processArpClaim, showToast, simulationState]);

  const handleSimulateNewDevice = useCallback(() => {
    const octet = newDeviceIndex;
    setNewDeviceIndex((n) => (n >= 220 ? 60 : n + 1));
    const ip = `192.168.1.${octet}`;
    const suffix = octet.toString(16).toUpperCase().padStart(2, '0');
    processArpClaim(
      {
        sourceIp: ip,
        claimedMac: `02:42:AC:11:00:${suffix}`,
        targetIp: GATEWAY_IP,
        opcode: 'is-at',
        isGratuitous: false,
        contextHint: 'new_device',
      },
      1
    );
    showToast('info', `Observed new unverified simulated device at ${ip}.`);
  }, [newDeviceIndex, processArpClaim, showToast]);

  const handleInjectCustomClaim = useCallback(
    (claim: IncomingArpClaim) => {
      const result = processArpClaim(claim, claim.isGratuitous ? 14 : 3);
      if (result.verdict === 'suspicious') {
        if (claim.sourceIp === GATEWAY_IP) {
          setSimulationState('spoofing');
        }
        showToast('danger', `Suspicious ARP event detected for ${claim.sourceIp}.`);
      } else if (result.verdict === 'review') {
        showToast(
          'warning',
          `Mapping change on ${claim.sourceIp} queued for verification.`
        );
      } else if (result.verdict === 'info') {
        showToast('info', `New device ${claim.sourceIp} logged for review.`);
      } else {
        showToast('success', `${claim.sourceIp} matches trusted baseline.`);
      }
    },
    [processArpClaim, showToast]
  );

  const handleApproveBaseline = useCallback(
    (deviceId: string) => {
      setDevices((prev) =>
        prev.map((d) =>
          d.id === deviceId
            ? { ...d, baselineMac: d.observedMac, status: 'normal' }
            : d
        )
      );
      showToast('success', 'Trusted baseline updated for verified non-gateway device.');
    },
    [showToast]
  );

  const handleUpdateAlertStatus = useCallback(
    (alertId: string, status: SecurityAlert['status']) => {
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, status } : a))
      );
      setSelectedAlert((prev) =>
        prev && prev.id === alertId ? { ...prev, status } : prev
      );
      showToast('success', `Alert ${alertId} marked as ${status}.`);
    },
    [showToast]
  );

  const handleResetSimulation = useCallback(() => {
    setDevices(INITIAL_DEVICES);
    setAlerts(INITIAL_ALERTS);
    setEvents(INITIAL_EVENTS);
    setTrafficByRange(INITIAL_TRAFFIC_BY_RANGE);
    setTotalArpPackets(1428);
    setSimulationState('normal');
    setSelectedAlert(null);
    showToast('success', 'Simulation reset to normal baseline state.');
  }, [showToast]);

  const activeAlertCount = alerts.filter(
    (a) => a.status === 'Active' || a.status === 'Investigating'
  ).length;

  return (
    <div className="min-h-screen bg-[#040A18] text-slate-100 flex">
      {/* Persistent Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        activeAlertCount={activeAlertCount}
        simulationState={simulationState}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <TopBar
          activeSection={activeSection}
          simulationState={simulationState}
          activeAlertCount={activeAlertCount}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onStartSpoofing={handleStartSpoofing}
          onResetSimulation={handleResetSimulation}
          onOpenAlerts={() => setActiveSection('alerts')}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeSection === 'overview' && (
            <OverviewPage
              devices={devices}
              alerts={alerts}
              trafficData={trafficByRange[timeRange]}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              totalArpPackets={totalArpPackets}
              simulationState={simulationState}
              onStartSpoofing={handleStartSpoofing}
              onResetSimulation={handleResetSimulation}
              onNavigate={setActiveSection}
              onSelectAlert={(alert) => {
                setSelectedAlert(alert);
                setActiveSection('alerts');
              }}
            />
          )}

          {activeSection === 'simulation' && (
            <SimulationLab
              devices={devices}
              events={events}
              simulationState={simulationState}
              onStartSpoofing={handleStartSpoofing}
              onSimulateBenignChange={handleSimulateBenignChange}
              onSimulateNewDevice={handleSimulateNewDevice}
              onInjectCustomClaim={handleInjectCustomClaim}
              onResetSimulation={handleResetSimulation}
            />
          )}

          {activeSection === 'topology' && (
            <NetworkTopology
              devices={devices}
              simulationState={simulationState}
              onStartSpoofing={handleStartSpoofing}
              onSimulateBenign={handleSimulateBenignChange}
              onResetSimulation={handleResetSimulation}
            />
          )}

          {activeSection === 'devices' && (
            <DevicesTable
              devices={devices}
              onApproveBaseline={handleApproveBaseline}
              onStartSpoofing={handleStartSpoofing}
              onResetSimulation={handleResetSimulation}
            />
          )}

          {activeSection === 'alerts' && (
            <AlertsPage
              alerts={alerts}
              selectedAlert={selectedAlert}
              onSelectAlert={setSelectedAlert}
              onUpdateAlertStatus={handleUpdateAlertStatus}
            />
          )}

          {activeSection === 'prevention' && <PreventionPage />}

          {activeSection === 'backend' && <BackendStructurePage />}
        </main>

        <footer className="border-t border-blue-500/10 px-4 sm:px-6 py-4 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2 max-w-[1440px] w-full mx-auto">
          <span>
            NetSentinel · Educational ARP Spoofing &amp; MitM Detection Simulator
          </span>
          <span>
            All displayed traffic, devices, and alerts are simulated for safe demonstration.
          </span>
        </footer>
      </div>

      {/* Live Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-2xl flex items-start gap-2.5 text-xs font-medium animate-enter backdrop-blur-md ${
            toast.tone === 'danger'
              ? 'bg-red-950/90 border-red-500/50 text-red-100'
              : toast.tone === 'warning'
              ? 'bg-amber-950/90 border-amber-500/50 text-amber-100'
              : toast.tone === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100'
              : 'bg-[#0b1c3b]/95 border-cyan-500/40 text-cyan-100'
          }`}
        >
          {toast.tone === 'danger' ? (
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          ) : toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{toast.text}</span>
        </div>
      )}
    </div>
  );
}
