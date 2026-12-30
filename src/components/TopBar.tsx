import { Bell, Menu, RotateCcw, ShieldAlert, Zap } from 'lucide-react';
import { NavSection, SimulationState } from '../types/network';

interface TopBarProps {
  activeSection: NavSection;
  simulationState: SimulationState;
  activeAlertCount: number;
  onOpenMobileMenu: () => void;
  onStartSpoofing: () => void;
  onResetSimulation: () => void;
  onOpenAlerts: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Overview',
  simulation: 'Live Simulation Lab',
  topology: 'Network Topology',
  devices: 'Devices & ARP Table',
  alerts: 'Security Alerts',
  prevention: 'Prevention & Guide',
  backend: 'Python Backend Setup',
};

export function TopBar({
  activeSection,
  simulationState,
  activeAlertCount,
  onOpenMobileMenu,
  onStartSpoofing,
  onResetSimulation,
  onOpenAlerts,
}: TopBarProps) {
  const isSpoofing = simulationState === 'spoofing';
  const isReview = simulationState === 'benign_change';

  return (
    <header className="sticky top-0 z-20 h-16 bg-[#050d1e]/95 backdrop-blur-md border-b border-blue-500/15 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: mobile menu + breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 whitespace-nowrap shrink-0">
            NetSentinel
          </span>
          <span className="hidden sm:inline text-slate-600" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-white truncate">
            {SECTION_TITLES[activeSection]}
          </span>
          <span className="hidden md:inline text-slate-600 mx-1" aria-hidden="true">
            ·
          </span>
          <span className="hidden md:inline text-xs text-cyan-300/90 whitespace-nowrap shrink-0">
            Educational Simulation
          </span>
        </div>
      </div>

      {/* Right: clear status text + quick simulation control + alert shortcut */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div className="hidden xl:flex items-center gap-2 text-xs font-medium pr-1">
          <span
            className={`w-2 h-2 rounded-full ${
              isSpoofing
                ? 'bg-red-500 animate-soft-glow'
                : isReview
                ? 'bg-amber-400'
                : 'bg-emerald-400'
            }`}
          />
          <span
            className={
              isSpoofing
                ? 'text-red-300'
                : isReview
                ? 'text-amber-200'
                : 'text-emerald-300'
            }
          >
            {isSpoofing
              ? 'Suspicious Activity Detected'
              : isReview
              ? 'Mapping Change Under Review'
              : 'Baseline Normal'}
          </span>
        </div>

        {isSpoofing || isReview ? (
          <button
            type="button"
            onClick={onResetSimulation}
            className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Simulation</span>
            <span className="sm:hidden">Reset</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartSpoofing}
            className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold bg-red-600/90 hover:bg-red-500 text-white shadow-[0_0_16px_rgba(220,38,38,0.28)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSpoofing ? (
              <ShieldAlert className="w-3.5 h-3.5" />
            ) : (
              <Zap className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Simulate ARP Spoof</span>
            <span className="sm:hidden">Simulate</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenAlerts}
          className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-blue-500/20 transition-colors cursor-pointer"
          aria-label={`View security alerts (${activeAlertCount} active)`}
          title="View Security Alerts"
        >
          <Bell className="w-4.5 h-4.5" />
          {activeAlertCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-mono font-semibold tabular-nums flex items-center justify-center">
              {activeAlertCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
