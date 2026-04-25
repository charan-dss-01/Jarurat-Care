"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Container from "./container";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Get Help", href: "/patient" },
  { label: "Volunteer", href: "/volunteer" },
  { label: "Volunteer Dashboard", href: "/volunteer/dashboard" },
  { label: "Admin", href: "/admin" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-gray-900/70 backdrop-blur-xl">
      <Container>
        <nav className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-3">
          <Link
            href="/"
            className="focus-ring rounded-md text-lg font-semibold tracking-tight text-white transition-colors duration-300 hover:text-cyan-300"
          >
            Jarurat Care
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-3">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`focus-ring inline-flex rounded-full px-2.5 py-1.5 text-xs font-medium transition-all duration-300 sm:px-3 sm:py-2 sm:text-sm ${
                  pathname === item.href
                    ? "bg-white/10 text-cyan-200"
                    : "text-gray-300 hover:bg-white/10 hover:text-cyan-300"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/patient"
              className="btn-primary rounded-full px-3 py-2 text-xs sm:px-4 sm:text-sm"
            >
              Request Help
            </Link>
          </div>
        </nav>
      </Container>
    </header>
  );
}
