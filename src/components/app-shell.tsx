"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
const nav = [
  { href: "/", label: "Dashboard" },
  { href: "/plan", label: "交易清单" },
  { href: "/charts", label: "图表" },
  { href: "/journal", label: "交易日志" },
];
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="font-bold">Flow 助理</div>
            <Badge variant="outline">个人版 Demo</Badge>
          </div>
          <div className="flex items-center gap-2">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "px-3 h-9 rounded-full inline-flex items-center text-sm border",
                  path === n.href ? "bg-black text-white border-black" : "bg-white hover:bg-[rgb(var(--muted))]"
                )}
              >
                {n.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
