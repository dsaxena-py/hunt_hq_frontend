/** The user's profile picture, or their initial when they have none. A plain module: server and client components use it. */
export function Avatar({
  name,
  at,
  className = "size-8 text-base",
}: {
  name: string;
  /** avatar_at from GET /profile: 0 without a picture. */
  at: number;
  className?: string;
}) {
  const ring = "rounded-full ring-2 ring-white dark:ring-neutral-900";
  if (at) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- our own route, sized by CSS
      <img src={`/avatar?v=${at}`} alt="" className={`${ring} shrink-0 object-cover ${className}`} />
    );
  }
  return (
    <span
      className={`${ring} grid shrink-0 place-items-center bg-amber-100 font-display text-amber-900 dark:bg-amber-900 dark:text-amber-100 ${className}`}
      aria-hidden
    >
      {(name.trim()[0] ?? "?").toUpperCase()}
    </span>
  );
}
