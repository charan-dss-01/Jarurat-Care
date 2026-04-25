"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-gray-900/70 backdrop-blur-xl">
      <Container>
        <nav className="flex min-h-16 items-center justify-between py-3">
          <Link
            href="/"
            className="focus-ring rounded-md text-lg font-semibold tracking-tight text-white transition-colors duration-300 hover:text-cyan-300"
            onClick={() => setIsMenuOpen(false)}
          >
            Jarurat Care
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-3">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`focus-ring inline-flex rounded-full px-3 py-2 text-sm font-medium transition-all duration-300 ${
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
              className="btn-primary rounded-full px-4 py-2 text-sm ml-2"
            >
              Request Help
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-3 md:hidden">
            <Link
              href="/patient"
              className="btn-primary rounded-full px-3 py-1.5 text-xs"
              onClick={() => setIsMenuOpen(false)}
            >
              Request Help
            </Link>
            <button
              type="button"
              className="btn-icon text-gray-300 border border-white/10 bg-white/5 shrink-0"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Nav Content */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    pathname === item.href
                      ? "bg-white/10 text-cyan-200"
                      : "text-gray-300 hover:bg-white/5 hover:text-cyan-300"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}
