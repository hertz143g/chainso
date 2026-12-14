import { useState } from "react";
import { ArrowLeft, ArrowRight, Box, Clock3, LockKeyhole, Mail, Users } from "lucide-react";
import { Graph } from "./graph.tsx";
import { LoveLink } from "./pages.tsx";
import { Add, Avatar, Empty, MemoryCard, MemoryRows, Section, useCore } from "./ui.tsx";
import { canWrite, dateLabel, image, roleIn, spaceNames, visibleMemories, type Space } from "./model.ts";
import { themes } from "./seed.ts";

export function SpacePage({ space }: { space: Space }) {
  const {data,open,update,navigate}=useCore();
  const [box,setBox]=useState(false);
  const [view,setView]=useState("Хронология");
  const role=roleIn(data,space.id);
  if(!role)return <Empty text="Для просмотра нужно подтверждённое участие в пространстве." />;
  const kind=space.kind;
  const theme=themes[kind];
  const subject=data.people.find(p=>p.id===space.subjectId);
  const me=data.people.find(p=>p.id===data.account.personId);
  const pet=data.pets.find(p=>p.spaceId===space.id);
  const items=visibleMemories(data).filter(m=>m.spaceIds.includes(space.id)).sort((a,b)=>b.date.localeCompare(a.date));
  const people=data.memberships.filter(m=>m.spaceId===space.id&&m.confirmed).flatMap(m=>data.people.filter(p=>p.id===m.personId));
  const boxItems=data.artifacts.filter(a=>a.spaceId===space.id&&a.box);
  const capsules=data.capsules.filter(c=>c.spaceId===space.id);
  const canEdit=canWrite(data,space.id);
  const typeAction=kind==="thanx"?"Написать письмо":kind==="kids"?"Записать событие":"Добавить воспоминание";
  const familyEvents=items.filter(m=>m.kind==="event");
  const cover=space.image??image(theme.cover);
  const settings = <div className="toolbar">
    <button className="button" onClick={()=>open({type:"access",space:space.id})}>Доступ</button>
    {role==="owner"&&<button className="button" onClick={()=>open({type:"space",id:space.id})}>Изменить пространство</button>}
  </div>;
  const keepsakes = <details className="quiet-disclosure"><summary>Письма на будущее и памятные вещи</summary><div className="home-lower">
      <Section title="Письма на будущее" action={canEdit&&<button className="button" onClick={()=>open({type:"capsule",space:space.id})}><Clock3 size={16}/> Создать</button>}><div className="rows">{capsules.map(c=><button key={c.id} className="row" onClick={()=>open({type:"capsule-view",id:c.id})}><LockKeyhole size={17}/><span className="row-main"><strong>{c.title}</strong><small>{dateLabel(c.opensOn)}</small></span></button>)}</div>{!capsules.length&&<Empty text="Пока нет писем на будущее."/>}</Section>
      <Section title="Памятные предметы" action={<a className="text-link" href="#/items">Мои предметы <ArrowRight size={15}/></a>}><div className="rows">{data.artifacts.filter(a=>a.spaceId===space.id&&!a.box).map(a=><button className="row" key={a.id} onClick={()=>open({type:"artifact",id:a.id})}><Box size={17}/><span className="row-main"><strong>{a.title}</strong><small>{a.kind}</small></span></button>)}</div>{!data.artifacts.some(a=>a.spaceId===space.id&&!a.box)&&<Empty text="Пока нет привязанных предметов."/>}</Section>
    </div></details>;
  if(kind==="love") return <div className="love-preview">
    <a className="text-link back" href="#/spaces"><ArrowLeft size={17}/> Все пространства</a>
    <div className="love-focus theme-reveal">
      <img className="love-heart" src="/love-design/heart.png" alt="" width="31" height="31"/>
      <div className="pair-avatars">
        {[me,subject].flatMap(p=>p?[<button key={p.id} onClick={()=>open({type:"person",id:p.id})}><Avatar name={p.name} src={p.image} className="theme-avatar-ring"/><span className="theme-header-pill">{p.name}</span></button>]:[])}
      </div>
      <h1>{space.title}</h1>
      <p className="theme-subtle-text">{space.subtitle}</p>
      <div className="toolbar">
        <LoveLink/>
        <a className="button" href="https://chainso.vercel.app/demo" target="_blank" rel="noopener noreferrer">Демо с фотографиями</a>
      </div>
    </div>
    <Section title="Воспоминания пары">
      <MemoryRows items={items.slice(0,2)}/>
      {items.length>2&&<details className="quiet-disclosure compact"><summary>Все записи пары</summary><MemoryRows items={items.slice(2)}/></details>}
    </Section>
    {(capsules.length>0 || data.artifacts.some(a=>a.spaceId===space.id&&!a.box))&&keepsakes}
    <details className="quiet-disclosure"><summary>Настройки пространства</summary>{settings}
      <p>Профили и воспоминания на этой странице вымышлены.</p>
      {role==="owner"&&<button className="button danger" onClick={()=>open({type:"confirm",title:"Покинуть пространство отношений?",commit:()=>{if(update(d=>({...d,memberships:d.memberships.filter(m=>m.spaceId!==space.id||m.personId!==d.account.personId)}),"Участие завершено"))navigate("/spaces");}})}>Покинуть пространство</button>}
    </details>
  </div>;
  return <div className={"space-page theme-"+kind}>
    <a className="text-link back" href="#/spaces"><ArrowLeft size={17}/> Все пространства</a>
    <header className="space-masthead theme-reveal">
      <span className="space-cover theme-photo-frame"><img src={cover} alt="" /></span>
      <div className="space-heading">
        <p className="space-kind theme-subtle-text">{spaceNames[kind]}</p>
        <h1>{space.title}</h1>
        {space.subtitle && <p className="theme-subtle-text">{space.subtitle}</p>}
      </div>
      {canEdit&&kind!=="drevo"&&kind!=="kids"&&<Add onClick={()=>open({type:"write",space:space.id,kind:kind==="thanx"?"letter":undefined})}>{typeAction}</Add>}
    </header>
    {kind==="drevo"&&<Graph tree />}
    {(kind==="kids"||kind==="memo")&&subject&&<div className="profile-summary theme-panel"><Avatar className="hero-avatar theme-avatar-ring" name={subject.name} src={subject.image}/><div><h2>{subject.name}</h2><p>{subject.bio}</p><small>{dateLabel(subject.birth)}{subject.died&&" — "+dateLabel(subject.died)}</small></div></div>}
    {kind==="kids"&&<>
      <Section title="Коробка воспоминаний"><div className={"keepsake theme-widget-card "+(box?"unsealed":"")}><img src={image("kids")} alt="Льняная коробка с памятными предметами"/><div><p>Бирка из роддома, рисунки и первая фотография.</p><button className="button primary" aria-expanded={box} onClick={()=>setBox(!box)}>{box?"Закрыть коробку":"Открыть коробку"}<ArrowRight size={16}/></button>
      {box&&<div className="box-items">{boxItems.map(a=><button className="button" key={a.id} onClick={()=>open(a.memoryId?{type:"memory",id:a.memoryId}:{type:"artifact",id:a.id})}>{a.title}</button>)}{boxItems.length===0&&<Empty/>}</div>}</div></div></Section>
      <Section title="Первые слова и шаги" action={canEdit&&<button className="button" onClick={()=>open({type:"write",space:space.id,kind:"event"})}>{typeAction}</button>}><MemoryRows items={familyEvents}/><div className="growth">{familyEvents.flatMap(m=>data.events.filter(e=>e.id===m.eventId&&e.growth).map(e=><span key={e.id}><b>{e.growth} см</b><small>{e.milestone} · {dateLabel(e.date)}</small></span>))}</div></Section>

    </>}
    {kind==="pets"&&pet&&<Section title={pet.memorial?"Память о питомце":"Профиль питомца"}><div className="settings theme-panel"><b>{pet.name} · знакомство {dateLabel(pet.birth)}</b><p>{pet.bio}</p>{role==="owner"&&<button className="button" onClick={()=>update(d=>({...d,pets:d.pets.map(p=>p.id===pet.id?{...p,memorial:!p.memorial}:p)}),"Профиль обновлён")}>{pet.memorial?"Вернуть обычную историю":"Сохранить мемориальную историю"}</button>}</div></Section>}
    {kind==="thanx"&&<Section title="Конверты"><div className="letter-shelf">{items.filter(m=>m.kind==="letter").map(m=><button className="envelope theme-widget-card" key={m.id} onClick={()=>open({type:"memory",id:m.id})}><Mail size={26}/><b>{m.title}</b><small>{m.opened||!m.opensOn?"Письмо":"Открытие "+dateLabel(m.opensOn)}</small></button>)}{!items.some(m=>m.kind==="letter")&&<Empty/>}</div></Section>}
    {(kind==="family"||kind==="frnds")&&<Section title={kind==="family"?"Состав семьи":"Участники"}><div className="people-strip">{people.map(p=><button key={p.id} onClick={()=>open({type:"person",id:p.id})}><Avatar name={p.name} src={p.image}/><span>{p.name.split(" ")[0]}</span></button>)}{role==="owner"&&<button onClick={()=>open({type:"invite",space:space.id})}><span className="avatar"><Users size={20}/></span><span>Пригласить</span></button>}</div></Section>}
    {kind!=="drevo"&&kind!=="thanx"&&<Section title={kind==="frnds"?"История дружбы":kind==="memo"?"Воспоминания близких":"История пространства"} action={<div className="segmented">{["Хронология","Альбом"].map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}</div>}>
      {view==="Альбом"?<div className="memory-grid">{items.filter(m=>m.mediaId).map(m=><MemoryCard key={m.id} item={m}/>)}</div>:<MemoryRows items={items}/>}
    </Section>}
    {kind!=="drevo"&&keepsakes}
    <details className="quiet-disclosure"><summary>Настройки пространства</summary>{settings}
      {kind==="kids"&&(role==="owner"&&<button className="button" onClick={()=>open({type:"confirm",title:"Запланировать передачу истории ребёнку?",commit:()=>{if(update(d=>({...d,handover:d.handover?undefined:new Date().toISOString()}),"Сценарий передачи обновлён"))open({type:"access",space:space.id});}})}>{data.handover?"Отменить план передачи":"Запланировать передачу истории"}</button>)}
    </details>
  </div>;
}
