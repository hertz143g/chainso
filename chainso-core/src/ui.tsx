import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { ArrowDownRight, Archive, Box, CalendarDays, Camera, ChevronRight, CircleUserRound, Clock3, Film, GitFork, Heart, House, Image, Layers3, LockKeyhole, Mail, Mic, PawPrint, Plus, Search, Sparkles, Users, X } from "lucide-react";
import { dateLabel, isSealed, memoryKinds, type Demo, type Memory, type Space, type MemoryKind } from "./model.ts";

export type Panel = {
  type: "write" | "memory" | "space" | "person" | "relation" | "search" | "capsule" | "capsule-view" | "artifact" | "invite" | "reset" | "access" | "confirm";
  id?: string; space?: string; kind?: MemoryKind; commit?: () => void; title?: string;
};
type Interface = { data: Demo; update: (fn: (value: Demo) => Demo, note?: string) => boolean; open: (panel: Panel) => void; close: () => void; navigate: (url: string) => void };
export const InterfaceContext = createContext<Interface | null>(null);
export const useCore = () => useContext(InterfaceContext)!;
export const icons = { home: House, spaces: Layers3, graph: GitFork, memories: Archive, profile: CircleUserRound, items: Box, capsules: Clock3 };
export const spaceIcons = { love: Heart, family: Users, frnds: Users, kids: Sparkles, drevo: GitFork, pets: PawPrint, thanx: Mail, memo: LockKeyhole };
export const memoryIcons = { photo: Camera, video: Film, text: Archive, audio: Mic, event: CalendarDays, letter: Mail };
export function Avatar({ name, src, className = "" }: { name: string; src?: string; className?: string }) {
  return <span aria-hidden="true" className={"avatar theme-avatar-surface " + className}>{src ? <img src={src} alt="" /> : name.split(" ").slice(0, 2).map(p => p[0]).join("")}</span>;
}
export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return <section className="section"><div className="section-head"><h2>{title}</h2>{action}</div>{children}</section>;
}
export function PageTitle({ label, title, caption, action }: { label?: string; title: string; caption?: string; action?: ReactNode }) {
  return <div className="page-title"><div>{label && <div className="eyebrow">{label}</div>}<h1>{title}</h1>{caption && <p>{caption}</p>}</div>{action}</div>;
}
export function Empty({ text = "Здесь пока нет записей." }: { text?: string }) { return <div className="empty theme-empty-state">{text}</div>; }
export function Add({ children = "Добавить", onClick }: { children?: ReactNode; onClick: () => void }) {
  return <button className="button primary theme-primary-button" onClick={onClick}><Plus size={17} />{children}</button>;
}
export function MemoryCard({ item, large = false, badge }: { item: Memory; large?: boolean; badge?: string }) {
  const { data, open } = useCore();
  const file = !isSealed(item) && data.media.find(m => m.id === item.mediaId && m.kind === "photo");
  const Icon = isSealed(item) ? LockKeyhole : memoryIcons[item.kind];
  return <button className={"memory-card theme-widget-card " + (large ? "memory-large" : "")} onClick={() => open({ type: "memory", id: item.id })}>
    <span className="memory-image theme-photo-inner">{file ? <img src={file.url} alt="" loading={large ? "eager" : "lazy"} /> : <Icon size={34} />}{badge && <span className="photo-tag">{badge}</span>}</span>
    <span className="memory-meta"><span>{dateLabel(item.date, { day: "numeric", month: "short", year: "numeric" })}</span><strong>{item.title}</strong><small>{item.place || memoryKinds[item.kind]}</small></span><ArrowDownRight className="card-arrow" size={17} />
  </button>;
}
export function MemoryRows({ items }: { items: Memory[] }) {
  const { open } = useCore();
  if (!items.length) return <Empty />;
  return <div className="rows">{items.map(m => {
    const Icon = memoryIcons[m.kind];
    return <button className="row" key={m.id} onClick={() => open({ type: "memory", id: m.id })}><span className="row-icon"><Icon size={19} /></span><span className="row-main"><strong>{m.title}</strong><small>{[dateLabel(m.date), m.place, memoryKinds[m.kind]].filter(Boolean).join(" · ")}</small></span><ChevronRight size={17} /></button>;
  })}</div>;
}
export function SpaceLink({ space, cover = false }: { space: Space; cover?: boolean }) {
  const Icon = spaceIcons[space.kind];
  return <a className={cover ? "space-tile theme-widget-card" : "row"} href={"#/spaces/" + space.id}>
    {cover && space.image ? <span className="space-thumbnail theme-photo-frame"><img src={space.image} alt="" loading="lazy" /></span> : <span className="row-icon"><Icon size={19} /></span>}
    <span className="row-main"><strong>{space.title}</strong><small>{space.subtitle}</small></span><ChevronRight size={17} />
  </a>;
}
export function Dialog({ title, children }: { title: string; children: ReactNode }) {
  const { close } = useCore();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const el = dialog.current; el?.showModal(); return () => el?.close(); }, []);
  return <dialog ref={dialog} onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }} aria-label={title}>
    <div className="dialog-content theme-panel"><header><h2>{title}</h2><button className="icon-btn" aria-label="Закрыть" onClick={close}><X size={21} /></button></header>{children}</div>
  </dialog>;
}
export { Search, Image };
