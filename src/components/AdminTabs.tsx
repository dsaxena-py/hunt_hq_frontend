import Link from "next/link";

const tabs = [
  { href: "/admin/trials", label: "Trial requests" },
  { href: "/admin/promos", label: "Promo codes" },
  { href: "/admin/regions", label: "Region requests" },
];

/** Links between the admin pages. */
export function AdminTabs({ current }: { current: string }) {
  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          transitionTypes={["nav-tab"]}
          aria-current={t.href === current ? "page" : undefined}
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
            t.href === current
              ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900"
              : "border border-neutral-200 text-neutral-600 hover:text-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:text-white"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
