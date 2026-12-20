"use client";

import { Camera, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";

import { removeAvatar, uploadAvatar } from "@/app/(app)/profile/actions";
import type { ActionResult } from "@/lib/types";

import { Avatar } from "./Avatar";
import { Card, buttonClass } from "./ui";

/** Side of the square JPEG the browser sends; the backend stores it at 256px. */
const SEND_SIZE = 512;

/**
 * Crops the photo to a centered square and shrinks it in the browser, so a
 * 10 MB phone photo uploads as a few KB, and any format the browser can open
 * (HEIC on Safari, WebP) arrives as JPEG.
 */
async function squareJPEG(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const out = Math.min(side, SEND_SIZE);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = out;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, out, out);
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, out, out);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.9),
  );
}

/** Upload, change or remove the profile picture (/profile). */
export function AvatarPicker({ name, at }: { name: string; at: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const [preview, setPreview] = useState<string | null>(null);

  async function onPick(file: File | undefined) {
    if (!file) return;
    setState(null);
    let blob: Blob;
    try {
      blob = await squareJPEG(file);
    } catch {
      setState({ ok: false, error: "Couldn't open that file. Choose a JPEG or PNG photo." });
      return;
    }
    const url = URL.createObjectURL(blob);
    setPreview(url);
    const fd = new FormData();
    fd.set("file", blob, "avatar.jpg");
    start(async () => {
      const r = await uploadAvatar(fd);
      setState(r);
      setPreview(null);
      URL.revokeObjectURL(url);
    });
  }

  function onRemove() {
    setState(null);
    start(async () => setState(await removeAvatar()));
  }

  return (
    <Card id="photo" className="anim-rise scroll-mt-24">
      <div className="flex flex-wrap items-center gap-5">
        <div className="relative">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- a local preview (blob URL)
            <img src={preview} alt="" className="size-20 rounded-full object-cover ring-2 ring-white dark:ring-neutral-900" />
          ) : (
            <Avatar name={name} at={at} className="size-20 text-4xl" />
          )}
          {pending && (
            <span className="absolute inset-0 grid place-items-center rounded-full bg-black/35" aria-hidden>
              <span className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl text-neutral-900 dark:text-neutral-100">Profile picture</h2>
          <p className="text-sm text-neutral-500">Shown in the header. Only you see it; it&apos;s never sent to employers.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              ref={input}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => {
                void onPick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button type="button" className={buttonClass.secondary} disabled={pending} onClick={() => input.current?.click()}>
              <Camera className="size-4" strokeWidth={1.8} aria-hidden />
              {at ? "Change photo" : "Upload photo"}
            </button>
            {at > 0 && (
              <button type="button" className={buttonClass.ghost} disabled={pending} onClick={onRemove}>
                <Trash2 className="size-4" strokeWidth={1.8} aria-hidden />
                Remove
              </button>
            )}
            {state && (
              <p
                role={state.ok ? "status" : "alert"}
                className={`text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
              >
                {state.ok ? state.message : state.error}
              </p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
