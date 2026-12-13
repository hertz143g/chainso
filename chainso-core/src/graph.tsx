import { useLayoutEffect, useRef, useState } from "react";
import { Box, ChevronRight, GitFork, List, MapPin, Minus, Plus, ScanLine } from "lucide-react";
import { Add, Avatar, Empty, MemoryRows, PageTitle, Section, useCore } from "./ui.tsx";
import { visibleMemories, type Person } from "./model.ts";

export function Graph({ tree = false }: { tree?: boolean }) {
  const {data,open}=useCore();
  const me=data.account.personId;
  const [selected,setSelected]=useState(me);
  const [list,setList]=useState(()=>matchMedia("(max-width: 650px)").matches && !tree);
  const [category,setCategory]=useState("Все");
  const [zoom,setZoom]=useState(1);
  const viewport=useRef<HTMLDivElement>(null);
  const [available,setAvailable]=useState(800);
  useLayoutEffect(()=>{
    const element=viewport.current;
    if(!element)return;
    setAvailable(element.clientWidth);
    const observer=new ResizeObserver(([entry])=>setAvailable(Math.round(entry.contentRect.width)));
    observer.observe(element);
    return ()=>observer.disconnect();
  },[list]);
  const drag=useRef<{x:number;y:number;left:number;top:number}|null>(null);
  const relationships=data.relationships.filter(r=>!tree || r.kind!=="Друг");
  const relatives=new Set(relationships.flatMap(r=>[r.from,r.to]));
  const people=data.people.filter(p=>!tree || p.id===me || relatives.has(p.id));
  const person=people.find(p=>p.id===selected);
  const related=visibleMemories(data).filter(m=>m.personIds.includes(selected));
  const actual = people.filter(p => category==="Все" || category==="Люди" || p.id===me);
  const width=Math.max(tree?340:500,available);
  const cx=width/2;
  const radius=Math.min(300,cx-68);
  const generations=[...new Set(actual.map(p=>p.generation))].sort((a,b)=>a-b);
  const height=tree?Math.max(440, generations.length*114):490;
  const rows=generations.map(g=>actual.filter(p=>p.generation===g));
  const node=(p:Person,x:number,y:number)=>({key:p.id,label:p.name,x,y,avatar:p.image,person:true,type:p.relation??""});
  const nodes=tree?rows.flatMap((row,idx)=>row.map((p,i)=>node(p,(i+1)*width/(row.length+1),65+idx*112))):
    actual.map((p,i)=>{
      if(p.id===me)return node(p,cx,244);
      const angle=(i-1)*Math.PI*2/Math.max(1,actual.length-1)-Math.PI/2;
      return node(p,cx+radius*Math.cos(angle),244+180*Math.sin(angle));
    });
  const extras=category==="Истории" ? visibleMemories(data).slice(0,7).map(m=>({key:m.id,label:m.title,type:"Воспоминание",action:()=>open({type:"memory",id:m.id})})) :
    category==="Предметы" ? data.artifacts.filter(a=>a.active).map(a=>({key:a.id,label:a.title,type:"Предмет",action:()=>open({type:"artifact",id:a.id})})) :
    category==="Питомцы" ? data.pets.map(p=>({key:p.id,label:p.name,type:"Питомец",action:()=>{location.hash="/spaces/"+p.spaceId;}})) : [];
  const links=tree?relationships:relationships.filter(r=>r.from===me||r.to===me);
  const choose=(p:string)=>setSelected(p);
  return <>
    {!tree&&<PageTitle title="Мои связи" caption="Люди и истории, которые нас связывают." action={<Add onClick={()=>open({type:"person"})}>Добавить человека</Add>}/>}
    <div className="toolbar graph-tools"><div className="segmented"><button aria-pressed={!list} onClick={()=>setList(false)}><GitFork size={16}/> {tree?"Древо":"Граф"}</button><button aria-pressed={list} onClick={()=>setList(true)}><List size={16}/> Список</button></div>
    {!tree&&<select aria-label="Категория связей" value={category} onChange={e=>setCategory(e.target.value)}>{["Все","Люди","Истории","Предметы","Питомцы"].map(c=><option key={c}>{c}</option>)}</select>}
    {tree&&<Add onClick={()=>open({type:"person"})}>Добавить родственника</Add>}
    <button className="button" onClick={()=>open({type:"relation", id:selected})}>Создать связь</button>
    {!list&&<div className="zoom"><button className="icon-btn" aria-label="Уменьшить" onClick={()=>setZoom(z=>Math.max(.7,z-.15))}><Minus size={17}/></button><span>{Math.round(zoom*100)}%</span><button className="icon-btn" aria-label="Приблизить" onClick={()=>setZoom(z=>Math.min(1.7,z+.15))}><Plus size={17}/></button><button className="icon-btn" aria-label="Сбросить вид" onClick={()=>{setZoom(1);viewport.current?.scrollTo(0,0);}}><ScanLine size={17}/></button></div>}
    </div>
    <div className="graph-layout">
      {list?<div className="rows">{actual.map(p=><button key={p.id} className="row" aria-pressed={selected===p.id} onClick={()=>choose(p.id)}><Avatar name={p.name} src={p.image}/><span className="row-main"><strong>{p.name}</strong><small>{p.relation}</small></span><ChevronRight size={16}/></button>)}{extras.map(x=><button key={x.key} className="row" onClick={x.action}><span className="row-icon"><Box size={17}/></span><span className="row-main"><strong>{x.label}</strong><small>{x.type}</small></span></button>)}</div> :
      <div className="graph-scroll" ref={viewport} tabIndex={0} aria-label="Карта связей. Используйте прокрутку для перемещения."
        onPointerDown={e=>{if(e.pointerType==="mouse" && !(e.target as Element).closest("button")){e.currentTarget.setPointerCapture(e.pointerId); drag.current={x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};}}}
        onPointerMove={e=>{if(drag.current){const {x,y,left,top}=drag.current;e.currentTarget.scrollLeft=left+x-e.clientX;e.currentTarget.scrollTop=top+y-e.clientY;}}}
        onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
        <div className="graph-world" style={{width:width*zoom,height:height*zoom}}><div className="plane" style={{width,height,transform:"scale("+zoom+")"}}>
          <svg width={width} height={height} aria-hidden="true">{links.map(r=>{const a=nodes.find(x=>x.key===r.from),b=nodes.find(x=>x.key===r.to);if(!a||!b)return null;return <path key={r.id} d={tree?"M"+a.x+" "+a.y+" C"+a.x+" "+((a.y+b.y)/2)+" "+b.x+" "+((a.y+b.y)/2)+" "+b.x+" "+b.y:"M"+a.x+" "+a.y+" L"+b.x+" "+b.y}/>;})}
          {extras.map((x,i)=><path key={x.key} d={"M"+cx+" 244 L"+(cx+radius*Math.cos(i*2*Math.PI/extras.length-Math.PI/2))+" "+(244+175*Math.sin(i*2*Math.PI/extras.length-Math.PI/2))}/>)}</svg>
          {nodes.map(n=><button key={n.key} className="node" aria-pressed={n.key===selected} style={{left:n.x,top:n.y}} onClick={()=>choose(n.key)}><Avatar name={n.label} src={n.avatar}/><strong>{n.label}</strong><small>{n.type}</small></button>)}
          {extras.map((x,i)=><button key={x.key} className="node" style={{left:cx+radius*Math.cos(i*2*Math.PI/extras.length-Math.PI/2),top:244+175*Math.sin(i*2*Math.PI/extras.length-Math.PI/2)}} onClick={x.action}><span className="row-icon"><MapPin size={19}/></span><strong>{x.label}</strong><small>{x.type}</small></button>)}
        </div></div>
      </div>}
      <aside className="graph-detail">{person?<><Avatar name={person.name} src={person.image}/><h2>{person.name}</h2><p>{person.bio}</p><button className="button" onClick={()=>open({type:"person",id:person.id})}>Открыть профиль</button></>:<Empty text="Выберите человека."/>}</aside>
    </div>
    <Section title={tree?"Семейные события":"Общая история"}><MemoryRows items={related.filter(m=>!tree||m.spaceIds.some(s=>data.spaces.some(p=>p.id===s&&["family","drevo","memo"].includes(p.kind)))).slice(0,6)}/></Section>
  </>;
}
