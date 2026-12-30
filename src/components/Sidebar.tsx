import {
  Activity,
  Bell,
  Code2,
  Home,
  Network,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react';
import { NavSection, SimulationState } from '../types/network';
import { NetSentinelLogo } from './NetSentinelLogo';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  activeAlertCount: number;
  simulationState: SimulationState;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof Home;
}[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'simulation', label: 'Live Simulation', icon: Activity },
  { id: 'topology', label: 'Network Topology', icon: Network },
  { id: 'devices', label: 'Devices & ARP Table', icon: Server },
  { id: 'alerts', label: 'Security Alerts', icon: Bell },
  { id: 'prevention', label: 'Prevention & Guide', icon: ShieldCheck },
  { id: 'backend', label: 'Backend Setup', icon: Code2 },
];

export function Sidebar({
  activeSection,
  onSelect,
  activeAlertCount,
  simulationState,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const isSpoofing = simulationState === 'spoofing';

  const content = (
    <div className="flex h-full flex-col bg-[#061124] border-r border-blue-500/15">
      {/* Top brand block */}
      <div className="relative flex flex-col items-center px-5 pt-6 pb-5 border-b border-blue-500/10">
        <button
          type="button"
          onClick={onCloseMobile}
          className="absolute top-4 right-4 lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
        <NetSentinelLogo />
      </div>

      {/* Primary navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700/80 text-white shadow-[0_6px_20px_rgba(37,99,235,0.35)]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 ${
                    active ? 'text-cyan-200' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'alerts' && activeAlertCount > 0 && (
                <span
                  className={`px-2 py-0.5 text-[11px] font-mono font-semibold tabular-nums rounded-full ${
                    isSpoofing
                      ? 'bg-red-500 text-white'
                      : 'bg-blue-500/25 text-cyan-200'
                  }`}
                >
                  {activeAlertCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom ambient shield graphic + honest simulation label */}
      <div className="px-4 pb-5 pt-2">
        <div className="relative overflow-hidden rounded-xl border border-blue-500/20 bg-gradient-to-b from-[#091833] to-[#050e1f] p-4">
          <div className="flex justify-center mb-3 opacity-90" aria-hidden="true">
            <svg width="88" height="58" viewBox="0 0 120 76" fill="none">
              <path
                d="M10 38H34M86 38H110M20 20L36 28M100 20L84 28M20 56L36 48M100 56L84 48"
                stroke={isSpoofing ? '#EF4444' : '#0EA5E9'}
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="10" cy="38" r="2.2" fill={isSpoofing ? '#F87171' : '#22D3EE'} />
              <circle cx="110" cy="38" r="2.2" fill={isSpoofing ? '#F87171' : '#22D3EE'} />
              <circle cx="20" cy="20" r="2" fill={isSpoofing ? '#F87171' : '#3B82F6'} />
              <circle cx="100" cy="20" r="2" fill={isSpoofing ? '#F87171' : '#3B82F6'} />
              <path
                d="M60 8L82 16V33.5C82 47.6 72.8 59.3 60 65C47.2 59.3 38 47.6 38 33.5V16L60 8Z"
                fill="#071630"
                stroke={isSpoofing ? '#EF4444' : '#22D3EE'}
                strokeWidth="2.2"
              />
              <rect
                x="51"
                y="32"
                width="18"
                height="14"
                rx="2.5"
                stroke={isSpoofing ? '#FCA5A5' : '#67E8F9'}
                strokeWidth="2"
              />
              <path
                d="M55 32V28C55 25.2386 57.2386 23 60 23C62.7614 23 65 25.2386 65 28V32"
                stroke={isSpoofing ? '#FCA5A5' : '#67E8F9'}
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs font-medium">
            <span
              className={`w-2 h-2 rounded-full ${
                isSpoofing ? 'bg-red-500 animate-soft-glow' : 'bg-emerald-400'
              }`}
            />
            <span className={isSpoofing ? 'text-red-300' : 'text-emerald-300'}>
              {isSpoofing ? 'Spoof Alert Active' : 'Normal Baseline'}
            </span>
          </div>
          <p className="mt-1 text-center text-[11px] text-slate-400 leading-snug">
            Safe software simulation · No live packet capture
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col z-30">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative flex w-68 max-w-[82vw] flex-col z-10 h-full">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
