"use client";

import { useRef, useState } from "react";
import { createWidgetId, updateSettings, type RelationshipSettings } from "@/lib/relationship";

const ideas = ["За заботу", "За поддержку", "За утро вместе", "За твой юмор"];

export default function Thanx({ settings }: { settings: RelationshipSettings }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [reverse, setReverse] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const names = [settings.name1.trim() || "Я", settings.name2.trim() || "Моя пара"];
  const [from, to] = reverse ? names.reverse() : names;
  const notes = settings.thanx;

  function save() {
    if (!text.trim()) return;
    const note = { id: createWidgetId(), from, to, text: text.trim(), createdAtISO: new Date().toISOString() };
    try {
      updateSettings(prev => ({ ...prev, thanx: [note, ...prev.thanx] }));
      setText("");
      setExpanded(false);
      dialog.current?.close();
    } catch {
      setError(true);
    }
  }

  return (
    <section className="thanx" aria-label="THANX">
      <button type="button" className="thanx-open" onClick={() => {
        setError(false);
        dialog.current?.showModal();
      }}>
        <svg width="56" height="48" viewBox="0 0 56 48" fill="none" aria-hidden="true">
          <g transform="rotate(-10 28 24)">
            <rect x="4" y="8" width="48" height="33" rx="6" fill="#fff3df" />
            <path d="M5 38 25 21Q28 19 31 21L51 38" stroke="#dfbaa7" />
            <path d="m5 11 20 16q3 2 6 0l20-16" fill="#fffaf0" stroke="#dfbaa7" />
            <circle cx="28" cy="26" r="9" fill="#ac384e" />
            <path d="M28 31c-9-6-3-12 0-7 3-5 9 1 0 7" fill="#fff1db" />
          </g>
        </svg>
        <span className="flex-1 text-left"><strong className="block text-xl font-black tracking-tight">THANX</strong>Сказать спасибо</span>
        <span className="grid size-10 place-items-center rounded-full border border-white/30 text-xl" aria-hidden="true">↗</span>
      </button>
      <div aria-live="polite">
        {(expanded ? notes : notes.slice(0, 1)).map(note => (
          <article key={note.id} className="thanx-note">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span>{note.from} → {note.to}</span>
              <time className="font-normal opacity-75" dateTime={note.createdAtISO}>
                {new Date(note.createdAtISO).toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" })}
              </time>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-[17px] leading-snug">{note.text}</p>
          </article>
        ))}
      </div>
      {notes.length > 1 && (
        <button type="button" className="w-full py-3 text-xs font-bold" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Свернуть" : `Все благодарности · ${notes.length}`}
        </button>
      )}
      <dialog ref={dialog} aria-labelledby="thanx-title" className="thanx-dialog">
        <form onSubmit={event => { event.preventDefault(); save(); }}>
          <div className="flex items-center justify-between">
            <strong className="text-sm font-black tracking-widest">THANX</strong>
            <button type="button" aria-label="Закрыть" className="size-10 rounded-full bg-black/5 text-xl" onClick={() => dialog.current?.close()}>×</button>
          </div>
          <h2 id="thanx-title" className="my-4 text-[26px] font-bold leading-tight tracking-tight">За что хочется сказать спасибо?</h2>
          <button type="button" className="flex w-full items-center justify-center gap-3 rounded-2xl bg-black/5 px-3 py-3 text-sm font-bold [overflow-wrap:anywhere]" onClick={() => setReverse(!reverse)} aria-label={`От кого: ${from}. Кому: ${to}. Поменять местами`}>
            <span>{from}</span><span aria-hidden="true">→</span><span>{to}</span><span aria-hidden="true">⇄</span>
          </button>
          <textarea ref={input} value={text} onChange={event => setText(event.target.value)} maxLength={500}
            className="my-3 block min-h-28 w-full resize-y rounded-2xl border border-black/10 bg-white/70 p-4 text-base outline-[#913850]"
            aria-label="Текст благодарности" placeholder="Спасибо, что сегодня…" />
          <div className="flex flex-wrap gap-1.5">
            {ideas.map(idea => (
              <button type="button" key={idea} className="rounded-full border border-black/15 px-3 py-2 text-xs font-semibold" onClick={() => {
                setText(current => (current.trim() ? current.trim() + " " + idea : "Спасибо " + idea.toLowerCase()).slice(0, 500));
                input.current?.focus();
              }}>{idea}</button>
            ))}
          </div>
          {error && <p role="alert" className="mt-3 text-sm">Не удалось сохранить. Проверьте свободное место в браузере.</p>}
          <button type="submit" disabled={!text.trim()} className="mt-5 w-full rounded-2xl bg-[#89334e] py-3.5 font-bold text-white disabled:opacity-40">Оставить благодарность</button>
          <p className="mt-3 text-center text-xs opacity-70">Сохранится только в этом браузере</p>
        </form>
      </dialog>
    </section>
  );
}
