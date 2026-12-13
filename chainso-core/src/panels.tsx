import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Box, Clock3, LockKeyhole, Mail, Plus, Search, Star } from "lucide-react";
import { Avatar, Dialog, Empty, MemoryRows, SpaceLink, memoryIcons, useCore, type Panel } from "./ui.tsx";
import { activateArtifact, canWrite, dateLabel, id, image, isSealed, memoryKinds, removeMemory, removePerson, removeSpace, roleIn, searchDemo, setInvitation, spaceNames, today, visibleMemories, type Demo, type Media, type Memory, type MemoryKind, type Permission, type SpaceKind } from "./model.ts";
import { freshDemo } from "./repository.ts";
import { Recorder } from "./recorder.tsx";
import { themes } from "./seed.ts";

const value=(form:FormData,key:string)=>String(form.get(key)??"").trim();
type Save=(form:FormData)=>void|Promise<void>;
function Form({ children, save, label="Сохранить", action }: {children:ReactNode;save:Save;label?:string;action?:ReactNode}) {
  const [error,setError]=useState("");
  const [pending,setPending]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    setError("");setPending(true);
    try{await save(form);}catch(err){setError(err instanceof Error?err.message:"Действие не завершилось.");}finally{setPending(false);}
  }
  return <form className="editor" onSubmit={submit}>{children}{error&&<p role="alert" className="error">{error}</p>}<footer>{action}<button className="button primary" disabled={pending}>{label}</button></footer></form>;
}
function fileOf(file:FormDataEntryValue|null, allowed:Media["kind"]): Promise<Media|undefined> {
  if(!(file instanceof File)||!file.size)return Promise.resolve(undefined);
  const mime=allowed==="photo"?"image/":allowed+"/";
  if(!file.type.startsWith(mime)||file.type==="image/svg+xml")throw new Error("Выберите поддерживаемый файл нужного типа.");
  if(file.size>2_500_000)throw new Error("Добавьте файл до 2,5 МБ.");
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error("Файл не удалось прочитать."));
    reader.onload=()=>resolve({id:id(),kind:allowed,url:String(reader.result),name:file.name});
    reader.readAsDataURL(file);
  });
}
function FormPeople({ selected=[], single=false, label="Люди", name="people" }: {selected?:string[];single?:boolean;label?:string;name?:string}) {
  const {data}=useCore();
  return single?<label>{label}<select name={name} aria-label={label} defaultValue={selected[0]??""} required><option value="" disabled>Выберите человека</option>{data.people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>:
  <fieldset><legend>{label}</legend><div className="checks">{data.people.map(p=><label key={p.id}><input type="checkbox" name={name} value={p.id} defaultChecked={selected.includes(p.id)}/>{p.name}</label>)}</div></fieldset>;
}
function FormSpaces({ selected=[], single=false, required=false, onChange }: {selected?:string[];single?:boolean;required?:boolean;onChange?:(s:string)=>void}) {
  const {data}=useCore();
  const valid=data.spaces.filter(s=>canWrite(data,s.id));
  const options=valid.map(s=><option key={s.id} value={s.id}>{s.title}</option>);
  return single?<label>Пространство<select name="space" aria-label="Пространство" defaultValue={selected[0]??""} required={required} onChange={e=>onChange?.(e.target.value)}><option value="">{required?"Выберите пространство":"Личная история"}</option>{options}</select></label>:
  <fieldset><legend>Пространства</legend><div className="checks">{valid.map(s=><label key={s.id}><input type="checkbox" name="spaces" value={s.id} defaultChecked={selected.includes(s.id)}/>{s.title}</label>)}</div></fieldset>;
}
function MediaView({ media }: {media?:Media}) {
  if(!media)return null;
  if(media.kind==="photo")return <img className="dialog-photo" src={media.url} alt={media.name}/>;
  if(media.kind==="video")return <video className="dialog-photo" controls src={media.url}/>;
  if(media.kind==="audio")return <audio controls src={media.url}/>;
  return <a className="button" download={media.name} href={media.url}>Скачать документ</a>;
}
function Write({panel}:{panel:Panel}) {
  const {data,open,update,close}=useCore();
  const item=data.memories.find(m=>m.id===panel.id);
  const [kind,setKind]=useState(panel.kind??item?.kind??"");
  const [recording,setRecording]=useState<File>();
  async function save(form:FormData) {
    const title=value(form,"title"), date=value(form,"date");
    if(!title||!date)throw new Error("Укажите название и дату.");
    const body=value(form,"body"),place=value(form,"place");
    const spaceIds=[...new Set([...form.getAll("spaces").map(String), ...(item?.spaceIds.filter(s=>!canWrite(data,s))??[])])];
    const personIds=form.getAll("people").map(String);
    const file=await fileOf(kind==="audio"&&recording?null:form.get("media"),kind==="video"?"video":kind==="audio"?"audio":"photo");
    const voice=kind==="letter"||kind==="audio"?await fileOf(recording??form.get("voice"),"audio"):undefined;
    const attachments=[file,voice].filter((media):media is Media=>!!media);
    const previous=data.media.filter(m=>[item?.mediaId,...(item?.extraMediaIds??[])].includes(m.id));
    const retained=previous.filter(m=>!attachments.some(a=>a.kind===m.kind));
    const mediaIds=[...attachments,...retained].map(m=>m.id);
    const eventId=kind==="event"?item?.eventId??id():undefined;
    const event=eventId?{id:eventId,date,place,milestone:value(form,"milestone")||undefined,growth:Number(value(form,"growth"))||undefined,annual:form.has("annual")}:null;
    const next:Memory={id:item?.id??id(),kind:kind as MemoryKind,title,body,date,place,spaceIds,personIds,access:value(form,"permission")==="space"&&spaceIds.length?"space":"private",favorite:item?.favorite??false,authorId:data.account.personId,eventId,mediaId:mediaIds[0],extraMediaIds:mediaIds.slice(1),opensOn:value(form,"opensOn")||undefined,opened:item?.opensOn===value(form,"opensOn")?item?.opened:false};
    if(update(d=>({...d,memories:[...d.memories.filter(m=>m.id!==next.id),next],media:[...d.media,...attachments],events:[...d.events.filter(e=>e.id!==item?.eventId),...(event?[event]:[])]}),"Запись сохранена"))close();
  }
  const oldEvent=data.events.find(e=>e.id===item?.eventId);
  return <Dialog title={item?"Редактировать запись":"Добавить воспоминание"}>{!kind?<div className="add-grid">{Object.entries(memoryKinds).map(([v,n])=>{const Icon=memoryIcons[v as MemoryKind];return <button key={v} className="button" onClick={()=>setKind(v)}><Icon size={20}/>{v==="audio"?"Голосовая запись":v==="text"?"Текст":n}</button>;})}<button className="button" onClick={()=>open({type:"artifact",space:panel.space})}><Box size={20}/>Привязать памятную вещь</button><button className="button" onClick={()=>open({type:"capsule",space:panel.space})}><Clock3 size={20}/>Письмо на будущее</button></div>:
    <Form save={save}><label>Тип<select value={kind} onChange={e=>setKind(e.target.value as MemoryKind)}>{Object.entries(memoryKinds).map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>
      <label>Название<input name="title" defaultValue={item?.title} maxLength={100} required autoFocus/></label>
      <div className="form-pair"><label>Дата<input type="date" name="date" defaultValue={item?.date??today()} min="1000-01-01" max="9999-12-31" required/></label><label>Место<input name="place" defaultValue={item?.place} maxLength={100}/></label></div>
      <label>Текст<textarea name="body" defaultValue={item?.body} rows={4} maxLength={6000}/></label>
      {kind==="letter"&&<label>Дата открытия<input type="date" name="opensOn" defaultValue={item?.opensOn}/></label>}
      <label>{kind==="audio"?"Голосовой файл":kind==="video"?"Видеофайл":"Фото"} <input type="file" name="media" accept={kind==="audio"?"audio/*":kind==="video"?"video/*":"image/png,image/jpeg,image/webp,image/gif"} /><small>До 2,5 МБ</small></label>
      {kind==="letter"&&<label>Голосовой файл<input type="file" name="voice" accept="audio/*"/></label>}
      {(kind==="audio"||kind==="letter")&&<Recorder onFile={setRecording}/>}
      {kind==="event"&&<><label className="check"><input type="checkbox" name="annual" defaultChecked={oldEvent?.annual}/>Повторять ежегодно</label><div className="form-pair"><label>Веха<input name="milestone" defaultValue={oldEvent?.milestone}/></label><label>Рост, см<input type="number" name="growth" min={10} max={250} defaultValue={oldEvent?.growth}/></label></div></>}
      <FormPeople selected={item?.personIds??(panel.space?data.spaces.filter(s=>s.id===panel.space&&s.subjectId).map(s=>s.subjectId!):[])} label={kind==="letter"?"Получатели":"Люди"}/><FormSpaces selected={item?.spaceIds??(panel.space?[panel.space]:[])}/>
      <label>Видимость<select name="permission" aria-label="Видимость" defaultValue={item?.access??"private"}><option value="private">Только я</option><option value="space">Подтверждённые участники выбранных пространств</option></select></label>
    </Form>}</Dialog>;
}
function MemoryDetail({item}:{item:Memory}) {
  const {data,open,update,close,navigate}=useCore();
  const sealed=isSealed(item);
  return <Dialog title={item.title}><div className="detail-meta">{[dateLabel(item.date),item.place,memoryKinds[item.kind]].filter(Boolean).join(" · ")}</div>
    {sealed?<div className="opening"><Mail size={38}/><p>Письмо будет доступно {dateLabel(item.opensOn)}.</p><button className="button primary" onClick={()=>update(d=>({...d,memories:d.memories.map(m=>m.id===item.id?{...m,opened:true}:m)}),"Письмо открыто")}>{today()>=(item.opensOn??"")?"Открыть письмо":"Проверить открытие письма в демо"}</button></div>:
      <div className="reveal">{[item.mediaId,...(item.extraMediaIds??[])].filter(Boolean).map(key=><MediaView key={key} media={data.media.find(m=>m.id===key)}/>)}<p className="body-copy">{item.body}</p></div>}
    <div className="toolbar">{data.people.filter(p=>item.personIds.includes(p.id)).map(p=><button className="button" key={p.id} onClick={()=>open({type:"person",id:p.id})}>{p.name}</button>)}</div>
    <div className="toolbar">{data.spaces.filter(s=>item.spaceIds.includes(s.id)&&roleIn(data,s.id)).map(s=><button className="button" key={s.id} onClick={()=>navigate("/spaces/"+s.id)}>{s.title}<ArrowRight size={14}/></button>)}</div>
    <div className="dialog-actions"><button className="button" aria-pressed={item.favorite} onClick={()=>update(d=>({...d,memories:d.memories.map(m=>m.id===item.id?{...m,favorite:!m.favorite}:m)}),item.favorite?"Убрано из избранного":"В избранном")}><Star size={16}/>Избранное</button>
    <button className="button" onClick={()=>open({type:"write",id:item.id})}>Редактировать</button><button className="button danger" onClick={()=>open({type:"confirm",title:"Удалить воспоминание?",commit:()=>{if(update(d=>removeMemory(d,item.id),"Запись удалена"))close();}})}>Удалить</button></div>
  </Dialog>;
}
function SpaceEditor({panel}:{panel:Panel}) {
  const {data,open,update,navigate}=useCore();
  const space=data.spaces.find(s=>s.id===panel.id);
  const [kind,setKind]=useState<SpaceKind>(space?.kind??"frnds");
  function save(form:FormData) {
    const title=value(form,"title"); if(!title)throw new Error("Введите название.");
    const key=space?.id??id(), owner=data.account.personId;
    const s={id:key,kind,title,subtitle:value(form,"subtitle"),image:space?.image??image(themes[kind].cover),access:"private" as const,subjectId:value(form,"subject")||undefined};
    if(update(d=>({...d,spaces:[...d.spaces.filter(x=>x.id!==key),s],
      memberships:space?d.memberships:[...d.memberships,{spaceId:key,personId:owner,confirmed:true,role:"owner"}],
      pets:kind==="pets"?[...d.pets.filter(p=>p.spaceId!==key),{id:d.pets.find(p=>p.spaceId===key)?.id??id(),name:title,spaceId:key,bio:s.subtitle,birth:value(form,"birth")||today(),memorial:d.pets.find(p=>p.spaceId===key)?.memorial??false}]:d.pets,
      families:kind==="family"&&!d.families.some(f=>f.spaceId===key)?[...d.families,{id:id(),spaceId:key}]:d.families,
    }),"Пространство сохранено"))navigate("/spaces/"+key);
  }
  return <Dialog title={space?"Изменить пространство":"Новое пространство"}><Form save={save} action={space&&<button type="button" className="button danger" onClick={()=>open({type:"confirm",title:"Удалить пространство и его доступы?",commit:()=>{if(update(d=>removeSpace(d,space.id),"Пространство удалено"))navigate("/spaces");}})}>Удалить</button>}>
    {!space&&<label>Направление<select value={kind} onChange={e=>setKind(e.target.value as SpaceKind)}>{Object.entries(spaceNames).filter(([k])=>k!=="love").map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label>}
    <label>Название<input name="title" defaultValue={space?.title} maxLength={80} required/></label><label>Описание<textarea name="subtitle" defaultValue={space?.subtitle} maxLength={280}/></label>
    {["kids","memo","love","frnds"].includes(kind)&&<label>Человек<select name="subject" defaultValue={space?.subjectId??""}><option value="">Не выбран</option>{data.people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}{kind==="pets"&&<label>Дата рождения или знакомства<input type="date" name="birth" defaultValue={data.pets.find(p=>p.spaceId===space?.id)?.birth??today()}/></label>}
  </Form></Dialog>;
}
function PersonEditor({panel}:{panel:Panel}) {
  const {data,update,open,close}=useCore();
  const p=data.people.find(p=>p.id===panel.id);
  const [edit,setEdit]=useState(!p);
  return <Dialog title={p?.name??"Новый человек"}>{p&&!edit?<><div className="profile-summary"><Avatar className="hero-avatar" name={p.name} src={p.image}/><div><p>{p.bio}</p><small>{dateLabel(p.birth)}{p.died&&" — "+dateLabel(p.died)}</small></div></div><div className="toolbar"><button className="button" onClick={()=>setEdit(true)}>Редактировать</button><button className="button" onClick={()=>open({type:"relation",id:p.id})}>Добавить связь</button></div><h3>Воспоминания</h3><MemoryRows items={visibleMemories(data).filter(m=>m.personIds.includes(p.id)).slice(0,6)}/></>:<Form save={async form=>{
    const name=value(form,"name");if(!name)throw new Error("Введите имя.");
    const photo=await fileOf(form.get("photo"),"photo");
    const next={id:p?.id??id(),name,birth:value(form,"birth")||undefined,died:value(form,"died")||undefined,bio:value(form,"bio"),relation:value(form,"relation"),generation:Number(value(form,"generation")),image:photo?.url??p?.image};
    if(next.birth&&next.died&&next.died<next.birth)throw new Error("Проверьте даты.");
    if(update(d=>({...d,people:[...d.people.filter(x=>x.id!==next.id),next]}),"Профиль сохранён"))open({type:"person",id:next.id});
  }} action={p&&p.id!==data.account.personId&&<button type="button" className="button danger" onClick={()=>open({type:"confirm",title:"Удалить профиль и связи человека?",commit:()=>{if(update(d=>removePerson(d,p.id),"Профиль удалён"))close();}})}>Удалить</button>}>
    <label>Имя<input name="name" defaultValue={p?.name} required maxLength={80}/></label><div className="form-pair"><label>Дата рождения<input type="date" name="birth" defaultValue={p?.birth}/></label><label>Дата ухода<input type="date" name="died" defaultValue={p?.died}/></label></div>
    <label>Биография<textarea name="bio" defaultValue={p?.bio} maxLength={2000}/></label><label>Фотография<input type="file" name="photo" accept="image/png,image/jpeg,image/webp"/></label><div className="form-pair"><label>Кто это для вас<input name="relation" defaultValue={p?.relation} maxLength={50}/></label><label>Поколение древа<input name="generation" type="number" defaultValue={p?.generation??2} min={-10} max={20} required/></label></div>
  </Form>}</Dialog>;
}
function Relation({panel}:{panel:Panel}) {
  const {data,update,close}=useCore();
  return <Dialog title="Связи между людьми"><Form save={f=>{const from=value(f,"from"),to=value(f,"to"),kind=value(f,"kind");if(from===to||data.relationships.some(r=>r.kind===kind&&((r.from===from&&r.to===to)||(r.from===to&&r.to===from))))throw new Error("Выберите двух разных людей и новую связь.");if(update(d=>({...d,relationships:[...d.relationships,{id:id(),from,to,kind}]}),"Связь создана"))close();}}>
    <FormPeople single selected={[panel.id??data.account.personId]} name="from" label="От кого"/><FormPeople single name="to" label="К кому"/><label>Тип связи<select name="kind">{["Родитель","Приёмный родитель","Партнёр","Бывший партнёр","Друг","Брат / сестра","Родственник"].map(k=><option key={k}>{k}</option>)}</select></label>
  </Form><div className="rows">{data.relationships.filter(r=>!panel.id||r.from===panel.id||r.to===panel.id).map(r=><div className="row" key={r.id}><span className="row-main"><strong>{data.people.find(p=>p.id===r.from)?.name} → {data.people.find(p=>p.id===r.to)?.name}</strong><small>{r.kind}</small></span><button className="button danger" onClick={()=>update(d=>({...d,relationships:d.relationships.filter(x=>x.id!==r.id)}),"Связь удалена")}>Удалить</button></div>)}</div></Dialog>;
}
function CapsuleEditor({panel}:{panel:Panel}) {
  const {update,open}=useCore();
  return <Dialog title="Новая капсула времени"><Form label="Запечатать" save={async f=>{
    const title=value(f,"title"),body=value(f,"body"),recipientId=value(f,"people"),opensOn=value(f,"opensOn");
    if(!title||!body||!opensOn)throw new Error("Заполните название, послание и дату.");
    const photo=await fileOf(f.get("photo"),"photo");
    const key=id();
    if(update(d=>({...d,media:photo?[...d.media,photo]:d.media,capsules:[...d.capsules,{id:key,title,body,recipientId,opensOn,opened:false,spaceId:value(f,"space")||undefined,mediaId:photo?.id}]}),"Капсула запечатана"))open({type:"capsule-view",id:key});
  }}><label>Название<input name="title" required maxLength={110}/></label><FormPeople single label="Получатель"/><label>Дата открытия<input type="date" name="opensOn" defaultValue={today()} required/></label><label>Послание<textarea name="body" rows={5} required maxLength={6000}/></label><label>Фото<input name="photo" type="file" accept="image/png,image/jpeg,image/webp"/></label><FormSpaces single selected={panel.space?[panel.space]:[]}/></Form></Dialog>;
}
function CapsuleDetail({panel}:{panel:Panel}) {
  const {data,update,open,close}=useCore();
  const c=data.capsules.find(c=>c.id===panel.id);
  if(!c)return <Missing/>;
  return <Dialog title={c.title}><div className={c.opened?"opening reveal":"opening"}><Clock3 size={40}/><p>{data.people.find(p=>p.id===c.recipientId)?.name} · {dateLabel(c.opensOn)}</p>
    {c.opened?<><MediaView media={data.media.find(m=>m.id===c.mediaId)}/><p className="body-copy">{c.body}</p></>:<button className="button primary" onClick={()=>update(d=>({...d,capsules:d.capsules.map(x=>x.id===c.id?{...x,opened:true}:x)}),"Капсула открыта")}>{c.opensOn<=today()?"Открыть капсулу":"Проверить открытие капсулы в демо"}</button>}</div>
    <div className="dialog-actions"><button className="button danger" onClick={()=>open({type:"confirm",title:"Удалить капсулу?",commit:()=>{if(update(d=>({...d,capsules:d.capsules.filter(x=>x.id!==c.id)}),"Капсула удалена"))close();}})}>Удалить</button></div>
  </Dialog>;
}
function ArtifactEditor({panel}:{panel:Panel}) {
  const {data,update,open,close}=useCore();
  const a=data.artifacts.find(a=>a.id===panel.id);
  const [space,setSpace]=useState(a?.spaceId??panel.space??"");
  const choices=visibleMemories(data).filter(m=>m.spaceIds.includes(space));
  return <Dialog title={a?.title??"Активация предмета"}>{a?.image&&<img className="dialog-photo" src={a.image} alt=""/>}
    {a?.active&&a.memoryId&&visibleMemories(data).some(m=>m.id===a.memoryId)&&<button className="button" onClick={()=>open({type:"memory",id:a.memoryId})}>Открыть привязанное воспоминание <ArrowRight size={16}/></button>}
    <p className="detail-meta">Демо NFC и QR через код. Код открывает форму привязки.</p>
    <Form label={a?.active?"Сохранить привязку":"Активировать"} save={f=>{const next=activateArtifact(data,value(f,"code"),value(f,"space"),value(f,"memory"));if(update(()=>next,"Предмет привязан"))close();}}>
      <label>Код предмета<input name="code" placeholder="CORE-2048" defaultValue={a?.code} required maxLength={25}/></label>
      <FormSpaces single required selected={space?[space]:[]} onChange={setSpace}/><label>Воспоминание<select key={space} name="memory" aria-label="Воспоминание" defaultValue={a?.memoryId??""} required><option value="">Выберите запись</option>{choices.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
    </Form>
    {a&&<div className="dialog-actions"><button className="button danger" onClick={()=>open({type:"confirm",title:"Удалить предмет из демо?",commit:()=>{if(update(d=>({...d,artifacts:d.artifacts.filter(x=>x.id!==a.id)}),"Предмет удалён"))close();}})}>Удалить</button></div>}
  </Dialog>;
}
function Access({panel,invite=false}:{panel:Panel;invite?:boolean}) {
  const {data,update,open}=useCore();
  const s=data.spaces.find(s=>s.id===panel.space);
  const [guest,setGuest]=useState("");
  if(!s||!roleIn(data,s.id))return <Missing/>;
  const owner=roleIn(data,s.id)==="owner";
  const members=data.memberships.filter(m=>m.spaceId===s.id&&m.confirmed);
  return <Dialog title={invite?"Демонстрационное приглашение":"Доступ к пространству"}>{invite?<Form label="Создать приглашение" save={f=>{
    const personId=value(f,"people"), role=value(f,"role")==="editor"?"editor":"viewer";
    if(!owner||members.some(m=>m.personId===personId)||data.invitations.some(i=>i.spaceId===s.id&&i.personId===personId&&i.status==="pending"))throw new Error("Человек уже участвует или приглашён.");
    if(update(d=>({...d,invitations:[...d.invitations,{id:id(),personId,spaceId:s.id,role,status:"pending"}]}),"Приглашение создано"))open({type:"access",space:s.id});
  }}><p className="notice">Приглашение появляется только в этом демо.</p><FormPeople single label="Кого пригласить"/><label>Роль<select name="role"><option value="viewer">Просмотр</option><option value="editor">Редактирование</option></select></label></Form>:
    <><p className="notice"><LockKeyhole size={17}/>Записи открываются участникам только после подтверждения и при общей видимости записи.</p><div className="rows">{members.map(m=><div className="row" key={m.personId}><span className="row-main"><strong>{data.people.find(p=>p.id===m.personId)?.name}</strong><small>{{owner:"Владелец",editor:"Редактор",viewer:"Просмотр"}[m.role]}</small></span>{owner&&m.role!=="owner"&&<button className="button danger" onClick={()=>update(d=>({...d,memberships:d.memberships.filter(x=>x.spaceId!==s.id||x.personId!==m.personId),invitations:d.invitations.map(i=>i.spaceId===s.id&&i.personId===m.personId?{...i,status:"revoked"}:i)}),"Доступ отозван")}>Отозвать</button>}</div>)}</div>
    {owner&&<div className="toolbar"><button className="button" onClick={()=>open({type:"invite",space:s.id})}><Plus size={16}/> Пригласить</button></div>}
    {data.invitations.filter(i=>i.spaceId===s.id&&i.status==="pending").map(i=><div className="row" key={i.id}><span className="row-main"><strong>{data.people.find(p=>p.id===i.personId)?.name}</strong><small>Ожидает подтверждения</small></span><button className="button" onClick={()=>update(d=>setInvitation(d,i.id,"accepted"),"Участие подтверждено в демо")}>Подтвердить в демо</button><button className="button danger" onClick={()=>update(d=>setInvitation(d,i.id,"revoked"),"Приглашение отозвано")}>Отозвать</button></div>)}
    <label className="guest-preview">Предпросмотр доступа<select value={guest} aria-label="Предпросмотр доступа" onChange={e=>setGuest(e.target.value)}><option value="">Выберите человека</option>{data.people.filter(p=>p.id!==data.account.personId).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    {guest&&<div className="rows">{roleIn(data,s.id,guest)?visibleMemories(data,guest).filter(m=>m.spaceIds.includes(s.id)).map(m=><div className="row" key={m.id}><span className="row-main"><strong>{m.title}</strong></span></div>):<Empty text="У человека нет доступа."/>}</div>}
    {s.kind==="kids"&&data.handover&&<p>Запланирована демонстрационная передача истории. Права участников остаются прежними.</p>}</>}
  </Dialog>;
}
function GlobalSearch() {
  const {data,open,close}=useCore();
  const [query,setQuery]=useState("");
  const hits=searchDemo(data,query);
  return <Dialog title="Поиск"><label className="search-field"><Search size={20}/><input autoFocus aria-label="Глобальный поиск" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Имя, дата, событие или пространство"/></label>
    {!!hits.people.length&&<><h3>Люди</h3><div className="rows">{hits.people.map(p=><button key={p.id} className="row" onClick={()=>open({type:"person",id:p.id})}><Avatar name={p.name} src={p.image}/><span className="row-main"><strong>{p.name}</strong><small>{p.relation}</small></span></button>)}</div></>}
    {!!hits.spaces.length&&<><h3>Пространства</h3><div className="rows" onClick={close}>{hits.spaces.map(s=><SpaceLink key={s.id} space={s}/>)}</div></>}
    {!!hits.memories.length&&<><h3>Воспоминания и события</h3><MemoryRows items={hits.memories}/></>}
    {query.trim()&&Object.values(hits).every(x=>!x.length)&&<Empty text="Ничего не найдено."/>}
  </Dialog>;
}
function Missing(){return <Dialog title="Запись недоступна"><Empty text="Проверьте, осталась ли запись в вашем архиве."/></Dialog>;}
export function PanelView({panel}:{panel:Panel}) {
  const {data,update,close,navigate}=useCore();
  switch(panel.type){
    case "write":return <Write panel={panel}/>;
    case "memory":{const item=visibleMemories(data).find(m=>m.id===panel.id);return item?<MemoryDetail item={item}/>:<Missing/>;}
    case "space":return <SpaceEditor panel={panel}/>;
    case "person":return <PersonEditor panel={panel}/>;
    case "relation":return <Relation panel={panel}/>;
    case "search":return <GlobalSearch/>;
    case "capsule":return <CapsuleEditor panel={panel}/>;
    case "capsule-view":return <CapsuleDetail panel={panel}/>;
    case "artifact":return <ArtifactEditor panel={panel}/>;
    case "access":return <Access panel={panel}/>;
    case "invite":return <Access panel={panel} invite/>;
    case "confirm":return <Dialog title={panel.title??"Подтвердите действие"}><div className="dialog-actions"><button className="button" onClick={close}>Отмена</button><button className="button danger" onClick={panel.commit}>Подтвердить</button></div></Dialog>;
    case "reset":return <Dialog title="Вернуть исходное состояние демо?"><p>Ваши записи, профили, настройки и загруженные файлы в CORE будут удалены.</p><div className="dialog-actions"><button className="button" onClick={close}>Отмена</button><button className="button danger" onClick={()=>{if(update(freshDemo,"Демо сброшено"))navigate("/");}}>Сбросить данные</button></div></Dialog>;
  }
}
