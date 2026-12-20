"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { addImages, addYouTube, deleteMedia, reorderMedia, updateCaption, type FormState } from "@/app/admin/actions";
import { parseYouTubeId, youtubeThumb } from "@/lib/youtube";

type Item = { id: string; kind: "IMAGE" | "YOUTUBE"; url: string; youtubeId: string | null; caption: string | null };

/** Upload photos, paste YouTube links, drag to reorder. The first photo is the cover image on the site. */
export function MediaManager({ items, projectId, residenceId }: { items: Item[]; projectId?: string; residenceId?: string }) {
  const [list, setList] = useState(items);
  const [dragId, setDragId] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [ytState, ytAction, ytPending] = useActionState<FormState, FormData>(addYouTube, null);
  const [imgState, imgAction, imgPending] = useActionState<FormState, FormData>(addImages, null);
  const [link, setLink] = useState("");
  const ytForm = useRef<HTMLFormElement>(null);
  const imgForm = useRef<HTMLFormElement>(null);
  const preview = parseYouTubeId(link);

  useEffect(() => setList(items), [items]);
  useEffect(() => { if (ytState?.ok) { ytForm.current?.reset(); setLink(""); } }, [ytState]);
  useEffect(() => { if (imgState?.ok) imgForm.current?.reset(); }, [imgState]);

  const commitOrder = (next: Item[]) => { setList(next); start(() => reorderMedia(next.map((m) => m.id))); };
  const move = (id: string, d: number) => {
    const i = list.findIndex((m) => m.id === id);
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    commitOrder(next);
  };
  const onDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const next = list.filter((m) => m.id !== dragId);
    next.splice(next.findIndex((m) => m.id === targetId), 0, list.find((m) => m.id === dragId)!);
    setDragId(null);
    commitOrder(next);
  };
  const coverId = list.find((m) => m.kind === "IMAGE")?.id;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <form ref={imgForm} action={imgAction} className="flex flex-col gap-3 rounded-2xl border border-dashed border-bone/20 p-5">
          <input type="hidden" name="projectId" value={projectId ?? ""} />
          <input type="hidden" name="residenceId" value={residenceId ?? ""} />
          <span className="text-sm font-semibold">Add photos</span>
          <input type="file" name="files" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-bone file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink" />
          <input name="imageUrl" type="url" placeholder="…or paste an image link (https://)" className="field" />
          <div className="flex items-center gap-3">
            <button disabled={imgPending} className="btn-gold min-h-11 disabled:opacity-60">{imgPending ? "Uploading…" : "Add photos"}</button>
            {imgState && <span role={imgState.ok ? "status" : "alert"} className={`text-sm ${imgState.ok ? "text-emerald-300" : "text-red-300"}`}>{imgState.message}</span>}
          </div>
          <span className="text-xs text-faint">JPG, PNG, WebP or AVIF, up to 8 MB each.</span>
        </form>

        <form ref={ytForm} action={ytAction} className="flex flex-col gap-3 rounded-2xl border border-dashed border-gold/40 p-5">
          <input type="hidden" name="projectId" value={projectId ?? ""} />
          <input type="hidden" name="residenceId" value={residenceId ?? ""} />
          <span className="text-sm font-semibold">Add a YouTube film</span>
          <div className="flex gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <input name="url" required value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtube.com/watch?v=…" className="field" aria-label="YouTube link" />
              <input name="caption" placeholder="Caption, e.g. Film tour" className="field" aria-label="Film caption" />
            </div>
            <div className="flex aspect-video w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-panel-2 text-[11px] text-faint">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {preview ? <img src={youtubeThumb(preview)} alt="Video preview" className="h-full w-full object-cover" /> : link ? "Not a YouTube link" : "Preview"}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button disabled={ytPending || !preview} className="btn-gold min-h-11 disabled:opacity-50">{ytPending ? "Adding…" : "Add film"}</button>
            {ytState && <span role={ytState.ok ? "status" : "alert"} className={`text-sm ${ytState.ok ? "text-emerald-300" : "text-red-300"}`}>{ytState.message}</span>}
          </div>
          <span className="text-xs text-faint">The video stays on YouTube — nothing is uploaded to your server. It shows inside the photo gallery.</span>
        </form>
      </div>

      <div className="flex items-center justify-between text-sm text-muted">
        <span>{list.length} items · drag to reorder · the first photo is the cover</span>
        {pending && <span>Saving order…</span>}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((m, i) => (
          <li key={m.id} draggable onDragStart={() => setDragId(m.id)} onDragOver={(e) => e.preventDefault()} onDrop={() => onDrop(m.id)}
            className={`flex cursor-grab flex-col overflow-hidden rounded-2xl border bg-panel-2 ${dragId === m.id ? "border-gold opacity-60" : "border-bone/10"}`}>
            <div className="relative aspect-video bg-ink">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.kind === "YOUTUBE" && m.youtubeId ? youtubeThumb(m.youtubeId) : m.url} alt={m.caption ?? ""} className="h-full w-full object-cover" />
              <span className="chip absolute left-2 top-2 bg-ink/80 text-bone">{m.kind === "YOUTUBE" ? "▶ YouTube" : "Photo"}</span>
              {m.id === coverId && <span className="chip absolute right-2 top-2 bg-gold text-ink">Cover</span>}
            </div>
            <div className="flex flex-col gap-2 p-3">
              <input defaultValue={m.caption ?? ""} aria-label="Caption" placeholder="Caption"
                onBlur={(e) => { if (e.target.value !== (m.caption ?? "")) start(() => updateCaption(m.id, e.target.value)); }}
                className="h-10 rounded-lg border border-bone/10 bg-transparent px-3 text-sm focus:border-gold focus:outline-none" />
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => move(m.id, -1)} className="h-9 w-9 rounded-lg border border-bone/10 disabled:opacity-30">←</button>
                  <button type="button" aria-label="Move later" disabled={i === list.length - 1} onClick={() => move(m.id, 1)} className="h-9 w-9 rounded-lg border border-bone/10 disabled:opacity-30">→</button>
                </div>
                <button type="button" onClick={() => { if (confirm("Remove this item from the gallery?")) { setList(list.filter((x) => x.id !== m.id)); start(() => deleteMedia(m.id)); } }} className="text-xs text-red-300 hover:text-red-200">Remove</button>
              </div>
            </div>
          </li>
        ))}
        {list.length === 0 && <li className="text-sm text-muted">No photos or films yet.</li>}
      </ul>
    </div>
  );
}
