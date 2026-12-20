"use client";

import { BarChart3, Briefcase, CalendarClock, Compass, FilePen, GraduationCap, HandCoins, KanbanSquare, Landmark, Mail, Plane, Send } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Mode } from "@/lib/types";

const jobLinks = [
  { href: "/", label: "Jobs", icon: Briefcase, match: (p: string) => p === "/" || p.startsWith("/jobs") },
  { href: "/apply", label: "Apply", icon: Send, match: (p: string) => p.startsWith("/apply") },
  { href: "/pipeline", label: "Pipeline", icon: KanbanSquare, match: (p: string) => p.startsWith("/pipeline") },
  { href: "/sources", label: "Searches", icon: Compass, match: (p: string) => p.startsWith("/sources") },
  { href: "/report", label: "Report", icon: BarChart3, match: (p: string) => p.startsWith("/report") },
];

const collegeLinks = [
  { href: "/", label: "Shortlist", icon: GraduationCap, match: (p: string) => p === "/" || p.startsWith("/college/programs") || p.startsWith("/college/compare") },
  { href: "/college/deadlines", label: "Deadlines", icon: CalendarClock, match: (p: string) => p.startsWith("/college/deadlines") },
  { href: "/college/essays", label: "Essays", icon: FilePen, match: (p: string) => p.startsWith("/college/essays") },
  { href: "/college/letters", label: "Letters", icon: Mail, match: (p: string) => p.startsWith("/college/letters") },
  { href: "/college/scholarships", label: "Funding", icon: HandCoins, match: (p: string) => p.startsWith("/college/scholarships") },
  { href: "/college/visas", label: "Visas", icon: Plane, match: (p: string) => p.startsWith("/college/visas") },
  { href: "/college/universities", label: "Universities", icon: Landmark, match: (p: string) => p.startsWith("/college/universities") },
];

/** Top-level sections of the user's mode, with a pill that slides to the current one. */
export function NavLinks({ mode = "jobs" }: { mode?: Mode }) {
  const path = usePathname();
  const links = mode === "college" ? collegeLinks : jobLinks;
  return (
    <LayoutGroup>
      <div className="flex items-center gap-0.5 rounded-full border border-neutral-200/80 bg-white/70 p-1 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/70">
        {links.map(({ href, label, icon: Icon, match }) => {
          const active = match(path);
          return (
            <Link
              key={href}
              href={href}
              transitionTypes={["nav-tab"]}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors ${
                active
                  ? "text-neutral-50 dark:text-neutral-900"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-neutral-900 dark:bg-neutral-100"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className="relative size-4 shrink-0" strokeWidth={1.8} aria-hidden />
              <span className="relative hidden sm:inline">{label}</span>
              <span className="sr-only sm:hidden">{label}</span>
            </Link>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
