"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "User Orang Tua" },
  { href: "/admin/students", label: "Data Murid" },
  { href: "/admin/subjects", label: "Mata Pelajaran" },
  { href: "/admin/grades", label: "Nilai" },
  { href: "/admin/development-notes", label: "Catatan Perkembangan" },
  { href: "/admin/payments", label: "Pembayaran" },
];

// Navigasi admin versi mobile (sidebar disembunyikan di layar kecil)
export function AdminMobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(!open)}
        aria-label="Buka menu"
        className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
      >
        {open ? <X size={16} /> : <Menu size={16} />}
        Menu
      </button>
      {open && (
        <nav className="absolute left-4 right-4 top-28 z-20 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          {NAV.map(({ href, label }) => {
            const active =
              href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`block rounded-lg px-3 py-2 text-sm ${
                  active
                    ? "bg-sky-50 font-semibold text-sky-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
