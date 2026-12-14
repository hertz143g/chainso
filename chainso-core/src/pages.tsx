import { useState } from "react";
import { ArrowRight, Box, CalendarDays, ChevronRight, Clock3, Download, ExternalLink, LockKeyhole, RotateCcw, Star } from "lucide-react";
import { Add, Avatar, Empty, MemoryCard, MemoryRows, PageTitle, Section, SpaceLink, useCore } from "./ui.tsx";
import { familyDemoSpaces } from "./family-demo.ts";
import { cleanUrl, dateLabel, memoryKinds, roleIn, today, visibleMemories, type Memory } from "./model.ts";

const byDate = (a: Memory, b: Memory) => b.date.localeCompare(a.date);
export function Home() {
  const { data, open } = useCore();
  const me = data.people.find(p => p.id === data.account.personId)!;
  const items = visibleMemories(data).sort(byDate);
  const recent = items.filter(m => m.date <= today());
  const dock = items.find(m => m.id === "dock") ?? recent.find(m => m.mediaId) ?? recent[0];
  const photo = data.media.find(m => m.id === dock?.mediaId && m.kind === "photo");
  const now = today();
  const dates = items.filter(m => m.kind === "event").flatMap(m => {
    if (m.date >= now) return [{ m, date: m.date }];
    if (!data.events.some(e => e.id === m.eventId && e.annual)) return [];
    const year = Number(now.slice(0, 4));
    const monthDay = m.date.slice(4);
    const date = year + monthDay >= now ? year + monthDay : year + 1 + monthDay;
    return [{ m, date }];
  }).sort((a,b) => a.date.localeCompare(b.date)).slice(0,3);
  const firstDate = dates[0];
  const familyProfiles = familyDemoSpaces.flatMap(id => data.spaces.filter(space => space.id === id && roleIn(data, id)));
  const archive = [recent.find(m => m.id !== dock?.id && m.date.slice(5) === now.slice(5)), recent.find(m => m.id === "cake"), recent.find(m => m.id === "first")]
    .filter((m): m is Memory => !!m && m.id !== dock?.id);
  const picks = [...new Map([...archive, ...recent.filter(m => m.id !== dock?.id)].map(m => [m.id, m])).values()].slice(0, 2);
  return <>
    <div className="home-intro theme-reveal">
      <a className="home-person" href="#/profile" aria-label="Мой профиль"><Avatar name={me.name} src={me.image} className="theme-avatar-ring"/><span className="theme-header-pill">{me.name}</span></a>
      <h1>Моя история</h1>
    </div>
    <div className="home-focus theme-reveal theme-reveal-delay-1">
      {dock ? <button className="feature home-cover theme-widget-card" aria-label={"Открыть воспоминание: " + dock.title} onClick={() => open({ type: "memory", id: dock.id })}>
        {photo && <span className="feature-picture theme-photo-frame"><img src={photo.url} alt="" fetchPriority="high" /></span>}
        <span className="feature-copy"><span><strong>{dock.title}</strong><small>{[dock.place, dateLabel(dock.date)].filter(Boolean).join(" · ")}</small></span><ChevronRight size={20}/></span>
      </button> : <Empty />}
      <aside className="home-overview">
        {firstDate && <section className="next-date theme-panel"><h2>Ближайшая дата</h2><button className="next-event" onClick={()=>open({type:"memory",id:firstDate.m.id})}><CalendarDays size={20}/><span><strong>{firstDate.m.title}</strong><small>{dateLabel(firstDate.date,{day:"numeric",month:"long"})}</small></span><ChevronRight size={16}/></button></section>}
        {familyProfiles.length > 0 && <section className="family-quick-links theme-panel" aria-label="Пары и детство">
          <h2>Пары и детство</h2>
          {familyProfiles.map(space => <SpaceLink key={space.id} space={space} />)}
        </section>}
        <a className="overview-link theme-header-pill" href="#/spaces">Мои пространства <ArrowRight size={16}/></a>
      </aside>
    </div>
    {picks.length > 0 && <Section title="Из архива" action={<a className="text-link" href="#/memories">Смотреть все <ArrowRight size={16} /></a>}>
      <div className="home-picks">{picks.map(item => <MemoryCard key={item.id} item={item} />)}</div>
    </Section>}
    {(dates.length > 1 || data.people.length > 1) && <details className="quiet-disclosure"><summary>Люди и даты</summary>
      {dates.length > 1 && <div className="rows">{dates.map(({m,date})=><button className="row" key={m.id} onClick={()=>open({type:"memory",id:m.id})}><span className="row-main"><strong>{m.title}</strong><small>{dateLabel(date)}</small></span><ChevronRight size={16}/></button>)}</div>}
      <a className="text-link" href="#/graph">Все близкие <ArrowRight size={16}/></a>
    </details>}
  </>;
}

export function Spaces() {
  const { data, open } = useCore();
  const spaces = data.spaces.filter(s => roleIn(data, s.id));
  const firstSpaces = [...familyDemoSpaces, "family"];
  const mainSpaces = firstSpaces.flatMap(id => spaces.filter(s => s.id === id));
  const otherSpaces = spaces.filter(s => !firstSpaces.includes(s.id));
  return <><PageTitle title="Пространства" action={<Add onClick={() => open({ type: "space" })}>Новое пространство</Add>} />
    {!spaces.length && <Empty text="Создайте первое пространство." />}
    {!!mainSpaces.length && <div className="space-index">{mainSpaces.map(s => <SpaceLink key={s.id} space={s} cover />)}</div>}
    {!!otherSpaces.length && <Section title="Другие пространства"><div className="space-index-other">{otherSpaces.map(s => <SpaceLink key={s.id} space={s} />)}</div></Section>}</>;

}

export function Memories({ personal = false }: { personal?: boolean }) {
  const { data, open } = useCore();
  const [mode, setMode] = useState("Хронология");
  const [query, setQuery] = useState("");
  const [person, setPerson] = useState("");
  const [space, setSpace] = useState("");
  const [kind, setKind] = useState("");
  const [date, setDate] = useState("");
  const [favorite, setFavorite] = useState(false);
  const [anniversary, setAnniversary] = useState(false);
  const all = visibleMemories(data).filter(m => !personal || m.authorId === data.account.personId);
  const items = all.filter(m => [m.title,m.place,m.date,dateLabel(m.date)].join(" ").toLowerCase().includes(query.toLowerCase().trim()) &&
    (!person || m.personIds.includes(person)) && (!space || m.spaceIds.includes(space)) && (!kind || m.kind === kind) &&
    (!date || m.date.startsWith(date)) && (!favorite || m.favorite) && (!anniversary || m.date.slice(5) === today().slice(5))).sort(byDate);
  function period(m: Memory) {
    const year = Number(m.date.slice(0,4));
    const birth = Number(data.people.find(p => p.id === data.account.personId)?.birth?.slice(0,4));
    return year < birth ? "До меня" : year < birth+13 ? "Детство" : year < birth+20 ? "Школьные и студенческие годы" : "Взрослая жизнь";
  }
  const label = (m: Memory) => mode === "Периоды" ? period(m) : m.date.slice(0,4);
  return <>{!personal && <PageTitle title="Воспоминания" action={<Add onClick={() => open({type:"write"})}>Добавить запись</Add>} />}
    <div className="toolbar"><div className="segmented" aria-label="Вид архива">{["Хронология","Альбомы","Периоды"].map(v => <button key={v} aria-pressed={mode===v} onClick={() => setMode(v)}>{v}</button>)}</div>
    <button className="button" aria-pressed={favorite} onClick={() => setFavorite(!favorite)}><Star size={16}/>Избранное</button><button className="button" aria-pressed={anniversary} onClick={() => setAnniversary(!anniversary)}><CalendarDays size={16}/>В этот день</button></div>
    <details className="archive-filter"><summary>Фильтры и поиск</summary><div className="filters"><input aria-label="Поиск в архиве" placeholder="Поиск в архиве" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select aria-label="Люди" value={person} onChange={e=>setPerson(e.target.value)}><option value="">Все люди</option>{data.people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <select aria-label="Пространство" value={space} onChange={e=>setSpace(e.target.value)}><option value="">Все пространства</option>{data.spaces.filter(s=>roleIn(data,s.id)).map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select>
      <select aria-label="Тип записи" value={kind} onChange={e=>setKind(e.target.value)}><option value="">Все типы</option>{Object.entries(memoryKinds).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
      <input type="month" aria-label="Месяц и год" value={date} onChange={e=>setDate(e.target.value)}/></div></details>
    {items.length === 0 ? <Empty text="По этим условиям ничего нет." /> : mode === "Альбомы" ? <div className="memory-grid">{items.map(m=><MemoryCard key={m.id} item={m}/>)}</div> :
      [...new Set(items.map(label))].map(group => <Section key={group} title={group}>{mode === "Периоды" ? <div className="memory-grid">{items.filter(m=>label(m)===group).map(m=><MemoryCard key={m.id} item={m}/>)}</div> : <MemoryRows items={items.filter(m=>label(m)===group)}/>}</Section>)}
  </>;
}

export function Profile() {
  const { data, open, update } = useCore();
  const me = data.people.find(p => p.id === data.account.personId)!;
  const [error,setError]=useState("");
  return <><PageTitle label="CHAINSO ID" title={me.name} caption="Приватный профиль" action={<button className="button" onClick={() => open({ type: "person", id: me.id })}>Редактировать профиль</button>} />
    <div className="profile-summary theme-panel"><Avatar className="hero-avatar theme-avatar-ring" name={me.name} src={me.image}/><div><h2>О себе</h2><p>{me.bio}</p><small>{dateLabel(me.birth)}</small></div></div>
    <Section title="Моя хронология" action={<Add onClick={()=>open({type:"write",kind:"event"})}>Добавить событие</Add>}><Memories personal /></Section>
    <Section title="Приватность и данные"><div className="settings theme-panel">
      <p><LockKeyhole size={17}/> Профиль хранится в этом браузере. Доступ к общим пространствам изменяется через их участников.</p>
      <label>Доверенный человек для цифрового наследия<select value={data.inheritance ?? ""} onChange={e=>update(d=>({...d,inheritance:e.target.value || undefined}),"Настройка сохранена")}><option value="">Не выбран</option>{data.people.filter(p=>p.id!==me.id).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <form className="inline-form" onSubmit={e=>{ e.preventDefault(); try {const value=cleanUrl(String(new FormData(e.currentTarget).get("love"))); setError(""); update(d=>({...d,loveUrl:value,loveUrlCustom:true}),"Адрес LOVE сохранён");} catch {setError("Введите адрес, начинающийся с http:// или https://.");} }}>
        <label>Адрес CHAINSO LOVE<input type="url" name="love" defaultValue={data.loveUrl} required/></label><button className="button">Сохранить</button>
      </form>{error && <p role="alert">{error}</p>}
      <div className="toolbar"><button className="button" onClick={()=>{const file=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}); const url=URL.createObjectURL(file); const link=document.createElement("a"); link.href=url; link.download="chainso-demo.json"; link.click(); setTimeout(()=>URL.revokeObjectURL(url),2000);}}><Download size={17}/> Экспорт данных</button><button className="button danger" onClick={()=>open({type:"reset"})}><RotateCcw size={17}/> Сбросить демо</button></div>
    </div></Section></>;
}
export function Capsules() {
  const {data,open}=useCore();
  return <><PageTitle title="Письма на будущее" action={<Add onClick={()=>open({type:"capsule"})}>Создать капсулу</Add>}/>
    {[false,true].map(opened=><Section key={String(opened)} title={opened?"Открытые":"Запечатанные"}><div className="rows">{data.capsules.filter(c=>c.opened===opened).map(c=><button className="row" key={c.id} onClick={()=>open({type:"capsule-view",id:c.id})}><span className="row-icon"><Clock3 size={20}/></span><span className="row-main"><strong>{c.title}</strong><small>{data.people.find(p=>p.id===c.recipientId)?.name} · {dateLabel(c.opensOn)}</small></span><ChevronRight size={16}/></button>)}</div>{!data.capsules.some(c=>c.opened===opened)&&<Empty/>}</Section>)}</>;
}
export function Items() {
  const {data,open}=useCore();
  return <><PageTitle title="Памятные вещи" action={<Add onClick={()=>open({type:"artifact"})}>Активировать предмет</Add>}/>
    <div className="object-grid">{data.artifacts.filter(a=>!a.box).map(a=><button className="object-tile theme-widget-card" key={a.id} onClick={()=>open({type:"artifact",id:a.id})}>{a.image ? <img src={a.image} alt="" loading="lazy"/> : <Box/>}<div><small>{a.kind} · {a.active?"Привязан":"Ожидает активации"}</small><strong>{a.title}</strong></div><ChevronRight size={18}/></button>)}</div></>;
}
export function LoveLink() {
  const {data}=useCore();
  return <a className="button primary theme-primary-button" href={data.loveUrl} target="_blank" rel="noopener noreferrer">Открыть LOVE <ExternalLink size={16}/></a>;
}
