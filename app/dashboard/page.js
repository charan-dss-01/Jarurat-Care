"use client";

import Link from "next/link";
import { ShieldCheck, UsersRound } from "lucide-react";
import Container from "../components/container";

export default function DashboardPage() {
  return (
    <section className="app-section">
      <Container className="max-w-5xl">
        <header className="mb-7 sm:mb-9">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Dashboard Access</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
            Choose your role to open the right panel.
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-2">
          <article className="glass-card-soft p-6 transition-all duration-300 hover:scale-[1.01] hover:border-cyan-300/40">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-500/15 text-cyan-200">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-xl font-semibold text-white">Admin Access</h2>
            <p className="mt-2 text-sm text-gray-300">
              Open the secure admin panel to monitor real-time patient requests and volunteers.
            </p>
            <Link href="/admin" className="btn-primary mt-5 w-full">
              Open Admin Login
            </Link>
          </article>

          <article className="glass-card-soft p-6 transition-all duration-300 hover:scale-[1.01] hover:border-emerald-300/40">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-300/30 bg-emerald-500/15 text-emerald-200">
              <UsersRound className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-xl font-semibold text-white">Volunteer Access</h2>
            <p className="mt-2 text-sm text-gray-300">
              Login with your volunteer username and password to see assigned nearby patients.
            </p>
            <Link href="/volunteer/login" className="btn-primary mt-5 w-full">
              Open Volunteer Login
            </Link>
          </article>
        </div>
      </Container>
    </section>
  );
}
