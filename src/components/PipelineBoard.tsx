"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition, type CSSProperties, type DragEvent } from "react";

import { moveJob, type PipelineColumn } from "@/app/feature-actions";
import type { Job } from "@/lib/types";

import { Monogram } from "./ui";

const columns: { id: PipelineColumn; label: string; dot: string; empty: string }[] = [
  { id: "saved", label: "Saved", dot: "bg-neutral-400", empty: "Bookmark jobs on your board to line them up here." },
  { id: "applied", label: "Applied", dot: "bg-amber-500", empty: "Jobs you've applied to and are waiting on." },
  { id: "replied", label: "Replied", dot: "bg-sky-500", empty: "Drag a job here when a company gets back to you." },
  { id: "interview", label: "Interview", dot: "bg-emerald-500", empty: "Interviews in progress." },
  { id: "offer", label: "Offer", dot: "bg-emerald-700 dark:bg-emerald-300", empty: "Offers land here." },
  { id: "rejected", label: "Rejected", dot: "bg-red-500", empty: "Not this time. They still count in your report." },
];

/** The column a job sits in. */
function columnOf(job: Job): PipelineColumn {
  if (job.status === "saved") return "saved";
  return job.outcome || "applied";
}

function since(date?: string) {
  if (!date) return "";
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

/**
 * Saved and applied jobs as columns. Drag a card to another column, or use
 * its "Move to" menu (keyboard and touch).
 */
export function PipelineBoard({ jobs, due = [] }: { jobs: Job[]; /** Jobs with a follow-up due. */ due?: number[] }) {
  const [moves, addMove] = useOptimistic(new Map<number, PipelineColumn>(), (m, [id, col]: [number, PipelineColumn]) => {
    const next = new Map(m);
    next.set(id, col);
    return next;
  });
  const [, start] = useTransition();
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<PipelineColumn | null>(null);
  const [error, setError] = useState<string | null>(null);

  const where = (j: Job) => moves.get(j.id) ?? columnOf(j);
  const move = (job: Job, col: PipelineColumn) => {
    if (where(job) === col) return;
    setError(null);
    start(async () => {
      addMove([job.id, col]);
      const res = await moveJob(job.id, col);
      if (!res.ok) setError(`${job.title}: ${res.error}`);
    });
  };

  const onDrop = (col: PipelineColumn) => (e: DragEvent) => {
    e.preventDefault();
    const id = Number(e.dataTransfer.getData("text/plain"));
    const job = jobs.find((j) => j.id === id);
    if (job) move(job, col);
    setDragging(null);
    setOver(null);
  };

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300">
          {error}
        </p>
      )}
      <div className="-mx-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
        <ol className="grid min-w-[60rem] grid-cols-6 gap-2.5" aria-label="Pipeline">
          {columns.map((col, n) => {
            const items = jobs.filter((j) => where(j) === col.id);
            const isOver = over === col.id && dragging !== null;
            return (
              <li
                key={col.id}
                className="anim-rise flex min-h-80 flex-col rounded-2xl border border-neutral-200/80 bg-neutral-100/60 p-2 transition-colors dark:border-neutral-800 dark:bg-neutral-900/50 data-[over=true]:border-neutral-400 data-[over=true]:bg-neutral-200/60 dark:data-[over=true]:border-neutral-600 dark:data-[over=true]:bg-neutral-800/60"
                style={{ "--i": n } as CSSProperties}
                data-over={isOver}
                aria-label={`${col.label}: ${items.length}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (over !== col.id) setOver(col.id);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver((o) => (o === col.id ? null : o));
                }}
                onDrop={onDrop(col.id)}
              >
                <div className="flex items-center gap-2 px-2 pt-1.5 pb-2.5">
                  <span className={`size-2 rounded-full ${col.dot}`} aria-hidden />
                  <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">{col.label}</h2>
                  <span className="ml-auto rounded-full bg-white px-2 text-xs font-medium text-neutral-500 tabular-nums ring-1 ring-neutral-900/5 dark:bg-neutral-800 dark:ring-white/5">
                    {items.length}
                  </span>
                </div>
                {items.length === 0 ? (
                  <p className="m-1 rounded-xl border border-dashed border-neutral-300 px-3 py-6 text-center text-xs leading-relaxed text-neutral-500 dark:border-neutral-700">
                    {col.empty}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {items.map((job) => (
                      <li key={job.id}>
                        <PipelineCard
                          job={job}
                          column={col.id}
                          followUp={col.id === "applied" && due.includes(job.id)}
                          dragging={dragging === job.id}
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", String(job.id));
                            e.dataTransfer.effectAllowed = "move";
                            setDragging(job.id);
                          }}
                          onDragEnd={() => {
                            setDragging(null);
                            setOver(null);
                          }}
                          onMove={(c) => move(job, c)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function PipelineCard({
  job,
  column,
  followUp,
  dragging,
  onDragStart,
  onDragEnd,
  onMove,
}: {
  job: Job;
  column: PipelineColumn;
  followUp: boolean;
  dragging: boolean;
  onDragStart: (e: DragEvent) => void;
  onDragEnd: () => void;
  onMove: (c: PipelineColumn) => void;
}) {
  const when = column === "saved" ? "" : column === "applied" ? since(job.applied_at) : since(job.outcome_at ?? job.applied_at);
  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`group cursor-grab rounded-xl border border-neutral-200/80 bg-white p-2.5 shadow-sm transition active:cursor-grabbing dark:border-neutral-800 dark:bg-neutral-900 ${
        dragging ? "opacity-40" : "hover:-translate-y-0.5 hover:shadow-md"
      }`}
    >
      <div className="flex items-center gap-2">
        <Monogram name={job.company} logo={job.company_logo} size="sm" />
        <p className="min-w-0 flex-1 truncate text-xs text-neutral-600 dark:text-neutral-400">{job.company}</p>
      </div>
      <Link
        href={`/jobs/${job.id}`}
        transitionTypes={["nav-forward"]}
        draggable={false}
        className="mt-2 line-clamp-3 text-sm leading-snug font-semibold text-neutral-900 hover:underline dark:text-neutral-50"
      >
        {job.title}
      </Link>
      {(when || job.match_score != null) && (
        <p className="mt-1 truncate text-[11px] text-neutral-500">
          {when ? (column === "applied" ? `Applied ${when}` : `Updated ${when}`) : `${job.match_score}% match`}
        </p>
      )}
      {followUp && (
        <a
          href="#follow-ups"
          draggable={false}
          className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-700/15 ring-inset hover:bg-amber-100 dark:bg-amber-950 dark:text-amber-300 dark:ring-amber-300/15"
        >
          <span className="size-1.5 rounded-full bg-amber-500" aria-hidden />
          Follow up
        </a>
      )}
      <label className="mt-2.5 block">
        <span className="sr-only">Move {job.title} to</span>
        <select
          value={column}
          onChange={(e) => onMove(e.target.value as PipelineColumn)}
          className="h-7 w-full cursor-pointer rounded-full border border-neutral-200 bg-neutral-50 py-0 text-xs text-neutral-700 hover:border-neutral-300 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
          style={{ paddingInlineStart: "0.625rem", paddingInlineEnd: "1.75rem", backgroundPosition: "right 0.5rem center", backgroundSize: "0.8rem" }}
        >
          {columns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}
