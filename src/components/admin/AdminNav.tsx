"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/auth-actions";

export function AdminNav() {
  const pathname = usePathname();
  if (pathname === "/admin/login") return null;

  return (
    <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
      <nav className="flex gap-4 text-sm font-medium">
        <Link href="/admin">Panel</Link>
        <Link href="/admin/players">Oyuncular</Link>
        <Link href="/admin/seasons">Sezonlar</Link>
      </nav>
      <form action={logoutAction}>
        <button type="submit" className="text-sm text-slate-500 hover:text-slate-900">
          Çıkış
        </button>
      </form>
    </div>
  );
}
