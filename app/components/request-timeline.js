"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Check,
  CircleDashed,
  Search,
  UserCheck,
} from "lucide-react";

export default function RequestTimeline({ severity, location }) {
  const [activeIndex, setActiveIndex] = useState(-1);

  const steps = useMemo(
    () => [
      {
        title: "Request Submitted",
        description: "Your care request has been received and queued for triage.",
        icon: Activity,
      },
      {
        title: "AI Analyzing Symptoms",
        description: "Our AI engine is evaluating symptom urgency patterns.",
        icon: CircleDashed,
      },
      {
        title: "Severity Identified",
        description: `Case marked as ${severity} severity based on current details.`,
        icon: AlertTriangle,
      },
      {
        title: "Searching Volunteers",
        description: `Searching volunteers near ${location || "your area"}...`,
        icon: Search,
      },
      {
        title: "Volunteer Assigned",
        description: "A verified volunteer has been linked to your request (demo).",
        icon: UserCheck,
      },
    ],
    [severity, location]
  );

  useEffect(() => {
    const timers = [];
    steps.forEach((_, index) => {
      const timeout = setTimeout(() => {
        setActiveIndex(index);
      }, index * 950);
      timers.push(timeout);
    });

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [steps]);

  const allComplete = activeIndex >= steps.length - 1;

  return (
    <section className="glass-card mt-6 p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-white sm:text-xl">Live Request Timeline</h2>
      <p className="mt-1 text-sm text-gray-300">Tracking your request in real time.</p>

      <div className="mt-6 space-y-0">
        {steps.map((step, index) => {
          const isCompleted = index < activeIndex;
          const isCurrent = index === activeIndex;
          const isVisible = index <= activeIndex;
          const isHighSeverityStep =
            severity === "High" && step.title === "Severity Identified";

          const Icon = step.icon;
          const statusClass = isCompleted
            ? "border-emerald-300/40 bg-emerald-500/20 text-emerald-200"
            : isCurrent
              ? isHighSeverityStep
                ? "border-red-300/55 bg-red-500/20 text-red-200 shadow-lg shadow-red-700/20"
                : "border-cyan-300/45 bg-cyan-500/20 text-cyan-200 shadow-lg shadow-cyan-700/20"
              : "border-white/20 bg-gray-800/70 text-gray-400";

          return (
            <div
              key={step.title}
              className={`relative flex gap-4 pb-6 transition-all duration-500 ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              {index < steps.length - 1 ? (
                <span className="absolute left-[17px] top-10 h-[calc(100%-1rem)] w-px bg-linear-to-b from-cyan-300/40 to-white/10" />
              ) : null}

              <span
                className={`relative z-10 mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${statusClass}`}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </span>

              <div className="min-w-0 pt-0.5">
                <h3
                  className={`text-sm font-semibold transition-colors duration-300 sm:text-base ${
                    isCompleted
                      ? "text-emerald-200"
                      : isCurrent
                        ? isHighSeverityStep
                          ? "text-red-200"
                          : "text-cyan-200"
                        : "text-gray-300"
                  }`}
                >
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-gray-300">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {allComplete ? (
        <div className="mt-3 rounded-xl border border-emerald-300/35 bg-emerald-500/15 px-4 py-3 text-sm font-medium text-emerald-200 animate-in fade-in duration-500">
          A volunteer has been assigned (demo)
        </div>
      ) : null}
    </section>
  );
}
