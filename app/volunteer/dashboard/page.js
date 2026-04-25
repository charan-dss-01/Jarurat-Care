"use client";

import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { useState } from "react";
import Container from "../../components/container";

function SeverityPill({ severity }) {
  const style =
    severity === "High"
      ? "border-red-300/40 bg-red-500/15 text-red-200"
      : severity === "Medium"
        ? "border-amber-300/40 bg-amber-500/15 text-amber-200"
        : "border-emerald-300/40 bg-emerald-500/15 text-emerald-200";

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}>
      {severity}
    </span>
  );
}

export default function VolunteerDashboardPage() {
  const [sessionData, setSessionData] = useState(() => {
    if (typeof window === "undefined") {
      return null;
    }

    try {
      const saved = window.sessionStorage.getItem("jaruratcare_volunteer_session");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const volunteer = sessionData?.volunteer;
  const assignments = sessionData?.assignments || [];

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem("jaruratcare_volunteer_session");
    } catch {
      // Ignore session storage errors.
    }
    setSessionData(null);
  };

  return (
    <section className="app-section">
      <Container className="max-w-5xl">
        {!sessionData ? (
          <div className="glass-card mx-auto max-w-xl p-6 text-center sm:p-8">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Volunteer Login Required</h1>
            <p className="mt-2 text-sm text-gray-300">
              Please login with your volunteer credentials to view assigned patients.
            </p>
            <Link href="/volunteer/login" className="btn-primary mt-6 w-full">
              Open Volunteer Login
            </Link>
          </div>
        ) : null}

        {sessionData ? (
          <div className="glass-card p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3 sm:mb-8">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-300/30 bg-emerald-500/20 text-emerald-200">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-2xl font-bold text-white sm:text-3xl">Volunteer Dashboard</h1>
                <p className="mt-1 text-sm text-gray-300 sm:text-base">
                  Stay ready to assist patients in your area.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              <div className="glass-card-soft p-4">
                <p className="text-xs tracking-wide text-gray-400 uppercase">Name</p>
                <p className="mt-1 text-base font-semibold text-white">{volunteer.name}</p>
              </div>
              <div className="glass-card-soft p-4">
                <p className="text-xs tracking-wide text-gray-400 uppercase">Skills</p>
                <p className="mt-1 text-base font-semibold text-white">{volunteer.skills}</p>
              </div>
              <div className="glass-card-soft p-4">
                <p className="text-xs tracking-wide text-gray-400 uppercase">Location</p>
                <p className="mt-1 text-base font-semibold text-white">{volunteer.location}</p>
              </div>
            </div>

            <div className="mt-7">
              <h2 className="text-lg font-semibold text-white sm:text-xl">Assigned Nearby Requests</h2>
              <div className="mt-3 space-y-3">
                {assignments.length > 0 ? assignments.map((item) => (
                  <article key={item._id} className="glass-card-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-base font-semibold text-white">{item.name}</p>
                      <SeverityPill severity={item.severity} />
                    </div>
                    <p className="mt-2 text-sm text-gray-200">{item.issue}</p>
                    <p className="mt-2 text-xs text-gray-400">{item.location} • {item.contact}</p>
                    <div className="mt-3 rounded-lg border border-cyan-300/20 bg-cyan-500/10 p-3">
                      <p className="text-xs tracking-wide text-cyan-200 uppercase">Immediate Instruction</p>
                      <p className="mt-1 text-sm text-cyan-100">{item.immediateInstruction}</p>
                    </div>
                    {item.hospitalInfo ? (
                      <div className="mt-3 rounded-lg border border-red-300/30 bg-red-500/10 p-3">
                        <p className="text-xs tracking-wide text-red-200 uppercase">Nearby Hospital Info</p>
                        <p className="mt-1 text-sm text-red-100">{item.hospitalInfo}</p>
                      </div>
                    ) : null}
                  </article>
                )) : (
                  <p className="text-sm text-gray-300">
                    No patient assignments yet. New nearby assignments will appear here.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/volunteer" className="btn-primary">
                Update Registration
              </Link>
              <button type="button" onClick={handleLogout} className="btn-secondary">
                Logout
              </button>
            </div>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
