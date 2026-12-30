import { useState } from 'react';
import { Check, Code2, Copy, FolderTree, Server, ShieldAlert } from 'lucide-react';

const PYTHON_ENGINE_SNIPPET = `"""NetSentinel Python Detection Engine (starter scaffold)."""
from dataclasses import dataclass
from datetime import datetime
from typing import Dict, Optional


@dataclass
class BaselineEntry:
    ip: str
    mac: str
    is_gateway: bool = False


class ArpDetectionEngine:
    def __init__(self, baseline: Dict[str, BaselineEntry]):
        self.baseline = baseline

    def evaluate_event(self, ip: str, claimed_mac: str, is_gratuitous: bool = False) -> Optional[dict]:
        mac = claimed_mac.upper()
        entry = self.baseline.get(ip)

        if entry is None:
            return {
                "severity": "Low",
                "title": "New Unverified Device Detected",
                "detectedIp": ip,
                "originalMac": "Not in Baseline",
                "newMac": mac,
                "detectedAt": datetime.now().strftime("%H:%M:%S"),
            }

        if entry.mac.upper() == mac:
            return None  # Normal matching mapping

        if entry.is_gateway:
            return {
                "severity": "High",
                "title": "Suspected Gateway ARP Spoofing",
                "detectedIp": ip,
                "originalMac": entry.mac,
                "newMac": mac,
                "detectedAt": datetime.now().strftime("%H:%M:%S"),
            }

        return {
            "severity": "Medium" if is_gratuitous else "Low",
            "title": "MAC Change Needs Verification",
            "detectedIp": ip,
            "originalMac": entry.mac,
            "newMac": mac,
            "detectedAt": datetime.now().strftime("%H:%M:%S"),
        }
`;

const API_ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/health',
    description: 'Returns backend mode (simulation vs. authorized lab capture) and uptime.',
  },
  {
    method: 'GET',
    path: '/api/devices',
    description: 'Lists baseline IP-to-MAC entries alongside most recently observed MAC addresses.',
  },
  {
    method: 'GET',
    path: '/api/alerts',
    description: 'Returns structured alerts matching the NetSentinel frontend SecurityAlert schema.',
  },
  {
    method: 'POST',
    path: '/api/events/evaluate',
    description: 'Accepts a simulated ARP claim JSON payload and returns the engine verdict & alert.',
  },
];

export function BackendStructurePage() {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard?.writeText(PYTHON_ENGINE_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Python-Ready Backend Integration Structure
        </h1>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          This web interface runs safely in browser-only simulation mode right now. A clean Python FastAPI starter scaffold is included in the repository under <code className="font-mono text-cyan-300">backend/</code> for future read-only lab experiments.
        </p>
      </div>

      {/* Ethics & Safety Notice */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
          <strong className="font-semibold text-amber-200">Authorized Lab Use Only:</strong>{' '}
          The included Python backend performs passive simulation evaluation by default. Real packet sniffing should only be enabled on isolated lab networks you own or have explicit written permission to monitor. Never perform unauthorized ARP poisoning.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Project folder structure */}
        <div className="xl:col-span-5 rounded-xl bg-[#091529] border border-blue-500/18 p-5 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-cyan-300 text-sm font-semibold">
              <FolderTree className="w-4 h-4" />
              <span>Repository Backend Layout</span>
            </div>
            <pre className="mt-3 rounded-lg bg-[#050d1e] border border-blue-500/15 p-4 text-xs font-mono text-slate-200 leading-relaxed overflow-x-auto">
{`backend/
├── README.md            # Setup & run instructions
├── requirements.txt     # fastapi, uvicorn, pydantic
├── detection_engine.py  # Baseline comparison logic
└── app.py               # REST API matching frontend types`}
            </pre>
          </div>

          <div>
            <div className="flex items-center gap-2 text-cyan-300 text-sm font-semibold">
              <Server className="w-4 h-4" />
              <span>REST API Contract</span>
            </div>
            <div className="mt-3 divide-y divide-blue-500/12">
              {API_ENDPOINTS.map((ep) => (
                <div key={ep.path} className="py-2.5 text-xs">
                  <div className="flex items-center gap-2 font-mono">
                    <span
                      className={`font-semibold ${
                        ep.method === 'POST' ? 'text-amber-300' : 'text-emerald-400'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="text-white">{ep.path}</span>
                  </div>
                  <p className="mt-1 text-slate-400 leading-relaxed">
                    {ep.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-200 mb-2">
              Quick Local Setup
            </h3>
            <pre className="rounded-lg bg-[#050d1e] border border-blue-500/15 p-3 text-xs font-mono text-cyan-200 overflow-x-auto leading-relaxed">
{`cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000`}
            </pre>
          </div>
        </div>

        {/* Detection Engine Python Code */}
        <div className="xl:col-span-7 rounded-xl bg-[#091529] border border-blue-500/18 flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-blue-500/15 flex items-center justify-between gap-2 bg-[#071124]">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-200">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span>backend/detection_engine.py</span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-cyan-100/90 overflow-x-auto leading-relaxed flex-1">
            {PYTHON_ENGINE_SNIPPET}
          </pre>
        </div>
      </div>
    </div>
  );
}
