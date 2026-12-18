"use client";

import { useRef, useState } from "react";
import { createWidgetId, updateSettings, type RelationshipSettings } from "@/lib/relationship";

const prompts = [
  "За что хочется сказать спасибо?",
  "Какая мелочь сегодня тебя порадовала?",
  "В какой момент особенно чувствовалась забота?",
  "Что хочется запомнить из вашего дня?",
];

function Hearts() {
  return (
    <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="var(--theme-ring)">
      <path d="M17 25C9 21 3 17 3 11a5.8 5.8 0 0 1 11-2 5.8 5.8 0 0 1 11 2c0 5-4 10-8 14Z" transform="rotate(-12 14 15)" opacity=".55" />
      <path d="M21 28c-6-4-10-8-10-12a5 5 0 0 1 9-2 5 5 0 0 1 9 2c0 4-4 9-8 12Z" stroke="var(--theme-surface)" strokeWidth="1.5" />
    </svg>
  );
}

export default function Thanx({ settings }: { settings: RelationshipSettings }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [recipient, setRecipient] = useState(1);
  const [text, setText] = useState("");
  const [error, setError] = useState(false);
  const [prompt, setPrompt] = useState(0);
  const [index, setIndex] = useState<number | null>(null);
  const people = [
    { name: settings.name1.trim() || "Я", photo: settings.photo1DataUrl },
    { name: settings.name2.trim() || "Моя пара", photo: settings.photo2DataUrl },
  ];
  const notes = settings.thanx;
  const note = index === null ? null : notes[index];

  function open(at: number | null) {
    setIndex(at);
    setError(false);
    dialog.current?.showModal();
  }

  function save() {
    if (!text.trim()) return;
    const entry = {
      id: createWidgetId(), from: people[1 - recipient].name, to: people[recipient].name,
      text: text.trim(), createdAtISO: new Date().toISOString(),
    };
    try {
      updateSettings(prev => ({ ...prev, thanx: [entry, ...prev.thanx] }));
      setText("");
      setIndex(0);
      setError(false);
      dialog.current?.scrollTo(0, 0);
    } catch {
      setError(true);
    }
  }

  return (
    <section className="theme-glass mt-4 flex items-center rounded-[24px] px-4" aria-label="THANX">
      <button type="button" className="flex flex-1 items-center gap-3 py-3.5 text-left" onClick={() => open(null)}>
        <Hearts />
        <span>
          <strong className="theme-subtle-text block text-[10px] tracking-[.17em]">THANX</strong>
          <span className="text-[15px] font-bold">Сказать спасибо</span>
        </span>
        {!notes.length && <span className="ml-auto text-2xl font-light" aria-hidden="true">+</span>}
      </button>
      {notes.length > 0 && (
        <button type="button" className="theme-header-pill px-3 text-xs font-bold" onClick={() => open(0)}>
          Все · {notes.length}
        </button>
      )}

      <dialog ref={dialog} className="thanx-dialog" aria-label="THANX">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-black tracking-[.16em]"><Hearts />THANX</div>
          <button type="button" aria-label="Закрыть" className="theme-header-pill size-10 text-xl" onClick={() => dialog.current?.close()}>×</button>
        </div>
        {note && index !== null ? (
          <div className="text-center" aria-live="polite">
            <article key={note.id} className="theme-glass theme-panel-pop rounded-[24px] px-5 py-7 [overflow-wrap:anywhere]">
              <div className="text-sm font-bold">{note.from} → {note.to}</div>
              <p className="my-6 whitespace-pre-wrap text-[22px] font-semibold leading-snug tracking-tight">{note.text}</p>
              <time className="theme-subtle-text text-xs" dateTime={note.createdAtISO}>
                {new Date(note.createdAtISO).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
              </time>
            </article>
            <div className="my-4 flex items-center justify-center gap-5 text-sm">
              {notes.length > 1 && <button className="theme-header-pill size-11" aria-label="Новее" onClick={() => setIndex((index + notes.length - 1) % notes.length)}>←</button>}
              <span>{index + 1} из {notes.length}</span>
              {notes.length > 1 && <button className="theme-header-pill size-11" aria-label="Старше" onClick={() => setIndex((index + 1) % notes.length)}>→</button>}
            </div>
            <button type="button" className="theme-primary-button w-full rounded-full py-3.5 font-bold" onClick={() => setIndex(null)}>Написать ещё</button>
          </div>
        ) : (
          <form onSubmit={event => { event.preventDefault(); save(); }}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[23px] font-bold leading-tight tracking-tight" aria-live="polite">{prompts[prompt]}</h2>
              <button type="button" className="theme-header-pill size-10 shrink-0" aria-label="Другой вопрос" onClick={() => setPrompt((prompt + 1) % prompts.length)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 5v5h-5M4 19v-5h5M4.6 9a8 8 0 0 1 15-1l.4 2M4 14l.4 2a8 8 0 0 0 15-1"/>
                </svg>
              </button>
            </div>
            <fieldset className="mt-5">
              <legend className="theme-subtle-text mb-2 text-xs font-semibold">Кому</legend>
              <div className="grid grid-cols-2 gap-2">
                {people.map(({ name, photo }, i) => (
                  <button type="button" key={i} aria-pressed={i === recipient} onClick={() => setRecipient(i)}
                    className={`theme-header-pill min-w-0 justify-start gap-2 py-1.5 pr-3 pl-1.5 text-sm font-bold ${i === recipient ? "theme-header-pill-active" : ""}`}>
                    <span className="theme-glass grid size-8 shrink-0 place-items-center rounded-full">
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo} alt="" className="size-full object-cover" />
                      ) : name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="truncate">{name}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <textarea value={text} onChange={event => setText(event.target.value)} maxLength={500}
              className="theme-input mt-4 block min-h-32 w-full resize-y rounded-[20px] p-4 text-base outline-[var(--theme-ring)]"
              aria-label="Текст благодарности" placeholder="Спасибо тебе за…" />
            <div className="theme-subtle-text mt-2 flex justify-between gap-3 text-xs">
              <span className="truncate">От кого · {people[1 - recipient].name}</span>
              <span>{text.length}/500</span>
            </div>
            {error && <p role="alert" className="mt-3 text-sm">Не удалось сохранить. Освободите место и попробуйте ещё раз.</p>}
            <button type="submit" disabled={!text.trim()} className="theme-primary-button mt-5 w-full rounded-full py-3.5 font-bold disabled:opacity-45">Сказать спасибо</button>
          </form>
        )}
      </dialog>
    </section>
  );
}
