import { useState } from 'react';
import {
  Activity,
  CheckSquare,
  Layers,
  Lock,
  Network,
  ShieldCheck,
  Square,
  Terminal,
} from 'lucide-react';
import { DEMO_SCRIPT_STEPS, PREVENTION_TOPICS } from '../data/simulatedNetwork';

function getTopicIcon(id: string) {
  switch (id) {
    case 'static-arp':
      return Terminal;
    case 'dai':
      return ShieldCheck;
    case 'segmentation':
      return Layers;
    case 'monitoring':
      return Activity;
    case 'encryption':
      return Lock;
    default:
      return Network;
  }
}

export function PreventionPage() {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  function toggleStep(id: string) {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const completedCount = Object.values(checkedSteps).filter(Boolean).length;

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Prevention &amp; Defense Recommendations
        </h1>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          Layered defenses reduce both the likelihood and impact of ARP spoofing and Man-in-the-Middle attacks across local networks.
        </p>
      </div>

      {/* 5 Core Prevention Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {PREVENTION_TOPICS.map((topic, index) => {
          const Icon = getTopicIcon(topic.id);
          return (
            <article
              key={topic.id}
              className={`rounded-xl bg-[#091529] border border-blue-500/18 p-5 flex flex-col justify-between ${
                index === PREVENTION_TOPICS.length - 1 ? 'lg:col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/12 border border-cyan-400/25 text-cyan-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-cyan-400">
                        {topic.layer}
                      </p>
                      <h2 className="text-base font-bold text-white">
                        {topic.title}
                      </h2>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  {topic.summary}
                </p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-[#050d1e] border border-emerald-500/15 p-3">
                    <p className="font-semibold text-emerald-400 mb-1">
                      How It Helps
                    </p>
                    <p className="text-slate-300 leading-relaxed">
                      {topic.howItHelps}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#050d1e] border border-amber-500/15 p-3">
                    <p className="font-semibold text-amber-300 mb-1">
                      Trade-offs
                    </p>
                    <p className="text-slate-300 leading-relaxed">
                      {topic.tradeoffs}
                    </p>
                  </div>
                </div>

                <ul className="mt-4 space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                  {topic.keyPoints.map((pt) => (
                    <li key={pt} className="leading-relaxed">
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>

              {topic.exampleCode && (
                <div className="mt-4 rounded-lg bg-[#040a16] border border-blue-500/20 overflow-hidden">
                  <div className="px-3 py-1.5 border-b border-blue-500/15 text-[11px] text-slate-400">
                    {topic.exampleLabel}
                  </div>
                  <pre className="p-3 text-xs font-mono text-cyan-200 overflow-x-auto leading-relaxed">
                    {topic.exampleCode}
                  </pre>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* 5-Minute Project Presentation Walkthrough */}
      <section className="rounded-xl bg-[#091529] border border-blue-500/22 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              5-Minute Presentation Walkthrough
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Interactive demo checklist for classroom or project evaluations
            </p>
          </div>
          <span className="text-xs font-mono text-cyan-300 tabular-nums">
            {completedCount}/{DEMO_SCRIPT_STEPS.length} steps checked
          </span>
        </div>

        <div className="space-y-2.5">
          {DEMO_SCRIPT_STEPS.map((step) => {
            const done = !!checkedSteps[step.id];
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => toggleStep(step.id)}
                className={`w-full text-left rounded-lg border p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                  done
                    ? 'bg-emerald-950/20 border-emerald-500/30'
                    : 'bg-[#061022] border-blue-500/14 hover:border-blue-500/30'
                }`}
              >
                {done ? (
                  <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <p
                      className={`text-sm font-semibold ${
                        done ? 'text-emerald-200 line-through' : 'text-white'
                      }`}
                    >
                      {step.title}
                    </p>
                    <span className="text-xs font-mono text-cyan-300 shrink-0">
                      {step.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
