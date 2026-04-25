"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Container from "../container";
import IntroOverlay from "./intro/intro-overlay";

const featureCards = [
  {
    title: "AI Symptom Analysis",
    description:
      "Instant symptom guidance that helps you understand urgency and next steps.",
  },
  {
    title: "Emergency Detection",
    description:
      "Fast risk signals that highlight potentially critical situations early.",
  },
  {
    title: "Volunteer Support",
    description:
      "Nearby volunteer coordination for practical, real-time assistance.",
  },
];

const howItWorks = [
  {
    title: "Share symptoms + location",
    description:
      "Use the Patient page to describe symptoms, add contact details, and pin location on the map.",
  },
  {
    title: "Get triage + urgent guidance",
    description:
      "Receive immediate instruction and severity-based guidance for the safest next action.",
  },
  {
    title: "Connect to volunteers",
    description:
      "When available, nearby volunteers get matched to help coordinate support.",
  },
];

const impactStats = [
  { label: "Guidance in seconds", value: "< 10s" },
  { label: "Designed for emergencies", value: "24/7" },
  { label: "Volunteer-ready network", value: "Local" },
  { label: "Privacy-first by default", value: "Secure" },
];

export default function HomepageExperience() {
  const [introDone, setIntroDone] = useState(false);
  const [shouldPlayIntro, setShouldPlayIntro] = useState(true);

  const handleIntroDone = () => {
    setIntroDone(true);
    setShouldPlayIntro(false);
  };

  const contentClasses = useMemo(() => {
    return `transition-all duration-700 ease-out ${
      introDone ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
    }`;
  }, [introDone]);

  return (
    <>
      {shouldPlayIntro ? <IntroOverlay onDone={handleIntroDone} /> : null}

      <div className={contentClasses}>
        <section className="app-section pb-10 pt-14 sm:pt-20">
          <Container>
            <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
              <span className="mb-5 rounded-full border border-cyan-300/25 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-[0.18em] text-cyan-200 uppercase backdrop-blur-xl">
                AI-Powered Healthcare Support System
              </span>

              <h1 className="page-title text-balance text-4xl leading-tight sm:text-5xl md:text-6xl">
                <span className="bg-linear-to-r from-blue-400 via-sky-300 to-cyan-300 bg-clip-text text-transparent">
                  AI-Powered Healthcare Support
                </span>
              </h1>

              <p className="page-subtitle mt-5 max-w-2xl text-pretty sm:text-lg">
                Jarurat Care helps patients get timely assistance through smart symptom
                guidance, emergency alerts, and human volunteer coordination — in one
                secure, modern platform.
              </p>

              <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
                <Link href="/patient" className="btn-primary rounded-full px-7">
                  Request Help
                </Link>
                <Link href="/volunteer" className="btn-secondary rounded-full px-7">
                  Become Volunteer
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-2 text-xs text-gray-300 sm:gap-3">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  Dark-mode optimized
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  Map-based location pin
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  Volunteer dashboard
                </span>
              </div>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:mt-16 lg:grid-cols-3">
              {featureCards.map((feature) => (
                <article
                  key={feature.title}
                  className="glass-card-soft group p-6 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:border-cyan-300/35"
                >
                  <h2 className="text-lg font-semibold text-white transition-colors duration-300 group-hover:text-cyan-200">
                    {feature.title}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-gray-300">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </Container>
        </section>

        <section className="app-section pt-4">
          <Container>
            <div className="mx-auto max-w-5xl">
              <div className="flex flex-col gap-3 text-center">
                <h2 className="page-title">How it works</h2>
                <p className="page-subtitle mx-auto">
                  A clear, step-by-step flow from symptom input to real-time assistance.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {howItWorks.map((step, index) => (
                  <div key={step.title} className="glass-card-soft p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-500/10 text-sm font-bold text-cyan-100">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-gray-300">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </section>

        <section className="app-section pt-4">
          <Container>
            <div className="mx-auto max-w-5xl">
              <div className="glass-card overflow-hidden">
                <div className="border-b border-white/10 bg-white/5 px-6 py-5 sm:px-8">
                  <h2 className="text-lg font-semibold text-white sm:text-xl">
                    Impact & trust
                  </h2>
                  <p className="mt-2 text-sm text-gray-300">
                    Built for clarity, speed, and support — especially when it matters most.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-4">
                  {impactStats.map((stat) => (
                    <div
                      key={stat.label}
                      className="border-t border-white/10 px-6 py-6 sm:border-t-0 sm:border-l sm:border-white/10 sm:px-8"
                    >
                      <p className="text-2xl font-bold text-white">
                        <span className="bg-linear-to-r from-blue-300 to-cyan-200 bg-clip-text text-transparent">
                          {stat.value}
                        </span>
                      </p>
                      <p className="mt-2 text-sm text-gray-300">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/10 bg-white/4 px-6 py-5 text-sm text-gray-300 sm:px-8">
                  <span className="text-cyan-200">Note:</span> Jarurat Care provides general guidance and coordination.
                  For emergencies, contact local emergency services immediately.
                </div>
              </div>
            </div>
          </Container>
        </section>
      </div>
    </>
  );
}
