export type SpaceKind = "love" | "frnds" | "kids" | "family" | "drevo" | "pets" | "thanx" | "memo";
export type MemoryKind = "photo" | "video" | "text" | "audio" | "event" | "letter";
export type Role = "owner" | "editor" | "viewer";
export type Permission = "private" | "space";
export type Person = { id: string; name: string; birth?: string; died?: string; bio: string; image?: string; relation?: string; generation: number };
export type Account = { id: string; personId: string };
export type Relationship = { id: string; from: string; to: string; kind: string };
export type Space = { id: string; kind: SpaceKind; title: string; subtitle: string; image?: string; subjectId?: string; access: Permission };
export type Membership = { spaceId: string; personId: string; role: Role; confirmed: boolean };
export type Media = { id: string; kind: "photo" | "video" | "audio" | "document"; url: string; name: string };
export type Event = { id: string; date: string; place: string; milestone?: string; growth?: number; annual?: boolean };
export type Memory = { id: string; title: string; body: string; date: string; place: string; kind: MemoryKind; authorId: string; personIds: string[]; spaceIds: string[]; access: Permission; favorite: boolean; mediaId?: string; extraMediaIds?: string[]; eventId?: string; opensOn?: string; opened?: boolean };
export type Artifact = { id: string; title: string; code: string; kind: string; image?: string; memoryId?: string; spaceId?: string; active: boolean; box?: boolean };
export type Capsule = { id: string; title: string; body: string; opensOn: string; recipientId: string; spaceId?: string; mediaId?: string; opened: boolean };
export type Invitation = { id: string; personId: string; spaceId: string; role: Exclude<Role, "owner">; status: "pending" | "accepted" | "revoked" };
export type Family = { id: string; spaceId: string };
export type Pet = { id: string; spaceId: string; name: string; birth: string; bio: string; memorial: boolean };
export type Demo = { version: 1; familyDemoReady?: boolean; account: Account; people: Person[]; spaces: Space[]; memberships: Membership[]; relationships: Relationship[]; memories: Memory[]; events: Event[]; media: Media[]; artifacts: Artifact[]; capsules: Capsule[]; invitations: Invitation[]; families: Family[]; pets: Pet[]; loveUrl: string; loveUrlCustom?: boolean; handover?: string; inheritance?: string };
export const memoryKinds: Record<MemoryKind, string> = { photo: "Фото", video: "Видео", text: "Запись", audio: "Голос", event: "Событие", letter: "Письмо" };
export const spaceNames: Record<SpaceKind, string> = { love: "LOVE", frnds: "FRNDS", kids: "KIDS", family: "FAMILY", drevo: "DREVO", pets: "PETS", thanx: "THANX", memo: "MEMO" };
export const image = (name: string) => "/media/" + name + ".webp";
export const id = () => crypto.randomUUID();
export function today() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}
export function dateLabel(date?: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  if (!date) return "";
  return new Intl.DateTimeFormat("ru", { ...options, timeZone: "UTC" }).format(new Date(date + "T12:00:00Z")).replace(/ г\.$/, "");
}
export function roleIn(data: Demo, spaceId: string, personId = data.account.personId) {
  return data.memberships.find(m => m.spaceId === spaceId && m.personId === personId && m.confirmed)?.role;
}
export function canWrite(data: Demo, spaceId: string, personId = data.account.personId) {
  const role = roleIn(data, spaceId, personId);
  return role === "owner" || role === "editor";
}
export function visibleMemories(data: Demo, personId = data.account.personId) {
  return data.memories.filter(m => m.authorId === personId || (m.access === "space" && m.spaceIds.some(s => roleIn(data, s, personId))));
}
export function cleanUrl(input: string): string {
  const url = new URL(input);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error("Укажите обычный HTTP или HTTPS адрес без учётных данных.");
  return url.href;
}
export const DEFAULT_LOVE_URL = "https://chainso.vercel.app/";
const legacyLoveUrls = new Set(["http://localhost:3000/", "http://127.0.0.1:4321/"]);
export function resolveLoveUrl(data: Pick<Demo, "loveUrl" | "loveUrlCustom">, defaultUrl = DEFAULT_LOVE_URL) {
  try {
    const saved = cleanUrl(data.loveUrl);
    const custom = data.loveUrlCustom ?? !legacyLoveUrls.has(saved);
    return custom ? saved : defaultUrl;
  } catch {
    return defaultUrl;
  }
}
export function setInvitation(data: Demo, inviteId: string, status: Invitation["status"]) {
  const invite = data.invitations.find(item => item.id === inviteId);
  if (!invite || roleIn(data, invite.spaceId) !== "owner") return data;
  const memberships = data.memberships.filter(m => m.role === "owner" || m.spaceId !== invite.spaceId || m.personId !== invite.personId);
  if (status === "accepted" && !memberships.some(m => m.spaceId === invite.spaceId && m.personId === invite.personId)) {
    memberships.push({ spaceId: invite.spaceId, personId: invite.personId, role: invite.role, confirmed: true });
  }
  return { ...data, memberships, invitations: data.invitations.map(i => i.id === inviteId ? { ...i, status } : i) };
}
export function removeMemory(data: Demo, memoryId: string) {
  const memory = data.memories.find(m => m.id === memoryId && m.authorId === data.account.personId);
  if (!memory) return data;
  return { ...data, memories: data.memories.filter(m => m.id !== memoryId), events: data.events.filter(e => e.id !== memory.eventId), artifacts: data.artifacts.map(a => a.memoryId === memoryId ? { ...a, memoryId: undefined } : a) };
}
export function removeSpace(data: Demo, spaceId: string) {
  if (roleIn(data, spaceId) !== "owner") return data;
  return {
    ...data, spaces: data.spaces.filter(s => s.id !== spaceId), memberships: data.memberships.filter(m => m.spaceId !== spaceId),
    invitations: data.invitations.filter(i => i.spaceId !== spaceId), families: data.families.filter(f => f.spaceId !== spaceId),
    pets: data.pets.filter(p => p.spaceId !== spaceId), memories: data.memories.map(m => ({ ...m, spaceIds: m.spaceIds.filter(s => s !== spaceId) })),
    capsules: data.capsules.map(c => c.spaceId === spaceId ? { ...c, spaceId: undefined } : c),
    artifacts: data.artifacts.map(a => a.spaceId === spaceId ? { ...a, spaceId: undefined } : a),
  };
}
export function removePerson(data: Demo, personId: string): Demo {
  if (personId === data.account.personId) return data;
  return {
    ...data, people: data.people.filter(p => p.id !== personId), memberships: data.memberships.filter(m => m.personId !== personId),
    relationships: data.relationships.filter(r => r.from !== personId && r.to !== personId),
    spaces: data.spaces.map(s => s.subjectId === personId ? { ...s, subjectId: undefined } : s),
    memories: data.memories.map(m => ({ ...m, personIds: m.personIds.filter(p => p !== personId) })),
    invitations: data.invitations.filter(i => i.personId !== personId), capsules: data.capsules.filter(c => c.recipientId !== personId),
    inheritance: data.inheritance === personId ? undefined : data.inheritance,
  };
}
export function searchDemo(data: Demo, query: string, personId = data.account.personId) {
  const terms = query.toLocaleLowerCase("ru").trim().split(/\s+/).filter(Boolean);
  const match = (...values: (string | undefined)[]) => {
    const haystack = values.join(" ").toLocaleLowerCase("ru");
    return terms.length > 0 && terms.every(t => haystack.includes(t));
  };
  const spaces = data.spaces.filter(s => roleIn(data, s.id, personId));
  const readable = visibleMemories(data, personId);
  const known = new Set([personId, ...spaces.flatMap(s => [s.subjectId, ...data.memberships.filter(m => m.spaceId === s.id && m.confirmed).map(m => m.personId)]), ...readable.flatMap(m => m.personIds)]);
  return {
    spaces: spaces.filter(s => match(s.title, s.subtitle, spaceNames[s.kind])),
    people: data.people.filter(p => (personId === data.account.personId || known.has(p.id)) && match(p.name, p.birth, p.relation)),
    memories: readable.filter(m => match(m.title, isSealed(m) ? undefined : m.body, m.date, dateLabel(m.date), m.place,
      memoryKinds[m.kind], ...data.people.filter(p => m.personIds.includes(p.id)).map(p => p.name))),
  };
}
export function isSealed(memory: Memory) {
  return memory.kind === "letter" && Boolean(memory.opensOn) && !memory.opened;
}
export function activateArtifact(data: Demo, code: string, spaceId: string, memoryId: string) {
  const artifact = data.artifacts.find(a => a.code === code.trim().toUpperCase());
  if (!artifact) throw new Error("Код не найден. Попробуйте CORE-2048.");
  if (!canWrite(data, spaceId)) throw new Error("Для привязки нужен доступ на редактирование.");
  if (!visibleMemories(data).some(m => m.id === memoryId && m.spaceIds.includes(spaceId))) throw new Error("Выберите запись из этого пространства.");
  return { ...data, artifacts: data.artifacts.map(a => a.id === artifact.id ? { ...a, active: true, spaceId, memoryId } : a) };
}
export function pruneMedia(data: Demo) {
  const used = new Set([...data.memories.flatMap(m => [m.mediaId, ...(m.extraMediaIds ?? [])]), ...data.capsules.map(c => c.mediaId)]);
  return { ...data, media: data.media.filter(m => used.has(m.id)) };
}
