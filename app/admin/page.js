"use client";

import { Lock, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import Container from "../components/container";
import DashboardStatCard from "../components/dashboard-stat-card";
import RequestRow from "../components/request-row";
import ValidatedField from "../components/validated-field";

export default function AdminPage() {
  const [passcode, setPasscode] = useState("");
  const [touched, setTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [overview, setOverview] = useState(null);

  const stats = useMemo(
    () => [
      {
        title: "Total Patient Requests",
        value: overview?.totalPatients ?? 0,
        icon: ShieldCheck,
        accentClass: "border-blue-300/35 bg-blue-500/20 text-blue-200",
      },
      {
        title: "Emergency Cases",
        value: overview?.emergencyCases ?? 0,
        icon: Lock,
        accentClass: "border-red-300/35 bg-red-500/20 text-red-200",
      },
      {
        title: "Total Volunteers",
        value: overview?.totalVolunteers ?? 0,
        icon: ShieldCheck,
        accentClass: "border-emerald-300/35 bg-emerald-500/20 text-emerald-200",
      },
    ],
    [overview]
  );

  const handleUnlock = async (event) => {
    event.preventDefault();
    setTouched(true);

    if (passcode.trim().length < 4) {
      setErrorMessage("Passcode must be at least 4 characters.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/admin/overview", {
        method: "GET",
        headers: {
          "x-admin-passcode": passcode,
        },
      });

      const payload = await response.json();
      if (!response.ok || !payload?.success || !payload?.data) {
        throw new Error(payload?.error || "Invalid passcode");
      }

      setOverview(payload.data);
    } catch (error) {
      setOverview(null);
      setErrorMessage(error.message || "Unable to load admin dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="app-section">
      <Container>
        <header className="mb-7 sm:mb-9">
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Secure access for NGO coordinators to monitor patients and volunteers.
          </p>
        </header>

        {!overview ? (
          <div className="glass-card mx-auto max-w-xl p-6 sm:p-8">
            <form className="space-y-5" onSubmit={handleUnlock}>
              <ValidatedField
                id="adminPasscode"
                label="Admin Passcode"
                name="adminPasscode"
                type="password"
                value={passcode}
                onChange={(event) => setPasscode(event.target.value)}
                onBlur={() => setTouched(true)}
                placeholder="Enter admin passcode"
                icon={Lock}
                touched={touched}
                error={passcode.trim().length < 4 ? "Passcode must be at least 4 characters." : ""}
                helperText="Only authorized NGO coordinators can access this panel."
              />

              {errorMessage ? (
                <div className="alert-error" role="alert">
                  {errorMessage}
                </div>
              ) : null}

              <button type="submit" disabled={isLoading} className="btn-primary w-full">
                {isLoading ? "Unlocking..." : "Unlock Admin Panel"}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 transition-all duration-300 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {stats.map((stat) => (
                <DashboardStatCard
                  key={stat.title}
                  icon={stat.icon}
                  title={stat.title}
                  value={stat.value.toLocaleString()}
                  accentClass={stat.accentClass}
                />
              ))}
            </div>

            <section className="glass-card mt-7 p-5 sm:mt-9 sm:p-6 w-full overflow-hidden">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-white sm:text-xl">Recent Requests</h2>
                <button
                  type="button"
                  className="btn-secondary px-3 py-1.5 text-xs shrink-0"
                  onClick={() => setOverview(null)}
                >
                  Lock Panel
                </button>
              </div>

              <div className="w-full space-y-3 overflow-x-auto pb-1">
                <div className="min-w-[280px] space-y-3">
                  {(overview.recentRequests || []).map((request) => (
                    <RequestRow key={request._id} request={request} />
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </Container>
    </section>
  );
}
