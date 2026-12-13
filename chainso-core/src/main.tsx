import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ChevronDown, Link2, Plus, Search } from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/lora";
import "./style.css";
import { Home, Memories, Spaces, Profile, Capsules, Items } from "./pages.tsx";
import { Graph } from "./graph.tsx";
import { SpacePage } from "./spaces.tsx";
import { PanelView } from "./panels.tsx";
import { Avatar, Empty, InterfaceContext, icons, type Panel } from "./ui.tsx";
import { loadDemo, saveDemo } from "./repository.ts";
import type { Demo } from "./model.ts";

const nav = [
  ["home","/","Моя история"],["spaces","/spaces","Пространства"],["graph","/graph","Близкие"],["memories","/memories","Архив"],
  ["profile","/profile","Профиль"],["items","/items","Памятные вещи"],["capsules","/capsules","Письма на будущее"],
] as const;
const route=()=>location.hash.replace(/^#/,"")||"/";
const active=(path:string,href:string)=>path===href||href!=="/"&&path.startsWith(href+"/");

function App() {
  const [data,setData]=useState(loadDemo);
  const latest=useRef(data);
  const [panel,setPanel]=useState<Panel|null>(null);
  const [path,setPath]=useState(route);
  const [notice,setNotice]=useState("");
  const focusMain=useRef<HTMLElement>(null);
  const timer=useRef<number>(0);
  const [mobileMore,setMobileMore]=useState(false);
  const name=nav.find(([,href])=>active(path,href))?.[2]??"CHAINSO";
  const me=data.people.find(p=>p.id===data.account.personId)!;
  function notify(text:string){window.clearTimeout(timer.current);setNotice(text);timer.current=window.setTimeout(()=>setNotice(""),4000);}
  function update(fn:(value:Demo)=>Demo,note?:string){
    try {const result=saveDemo(fn(latest.current)); latest.current=result;setData(result); if(note)notify(note);return true;}
    catch {notify("Данные не сохранены. Возможно, хранилище браузера заполнено.");return false;}
  }
  useEffect(()=>{
    function changed(){setPanel(null);setMobileMore(false);setPath(route());window.scrollTo(0,0);requestAnimationFrame(()=>focusMain.current?.focus({preventScroll:true}));}
    function keyboard(e:KeyboardEvent){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setPanel({type:"search"});}}
    window.addEventListener("hashchange",changed);window.addEventListener("keydown",keyboard);
    return()=>{window.removeEventListener("hashchange",changed);window.removeEventListener("keydown",keyboard);};
  },[]);
  useEffect(()=>{document.title=name+" · CHAINSO";},[name]);
  const navigate=(url:string)=>{setPanel(null);if(path!==url)location.hash=url;};
  const link=([key,href,label]:typeof nav[number])=>{const Icon=icons[key];return <a key={key} href={"#"+href} aria-current={active(path,href)?"page":undefined}><Icon size={19} strokeWidth={1.75}/><span>{label}</span></a>;};
  const s=data.spaces.find(s=>path==="/spaces/"+s.id);
  let page;
  if(s)page=<SpacePage key={s.id} space={s}/>;
  else switch(path){
    case "/":page=<Home/>;break;
    case "/spaces":page=<Spaces/>;break;
    case "/graph":page=<Graph/>;break;
    case "/memories":page=<Memories/>;break;
    case "/profile":page=<Profile/>;break;
    case "/items":page=<Items/>;break;
    case "/capsules":page=<Capsules/>;break;
    default:page=<Empty text="Эта страница недоступна."/>;
  }
  return <InterfaceContext.Provider value={{data,update,open:setPanel,close:()=>setPanel(null),navigate}}>
    <a className="skip" href="#main-content" onClick={e=>{e.preventDefault();focusMain.current?.focus();}}>К содержанию</a>
    <aside className="sidebar">
      <a className="brand" href="#/" aria-label="CHAINSO. Моя история"><span className="brand-icon"><Link2 size={26} strokeWidth={2.2}/></span><span>CHAINSO<small>CORE</small></span></a>
      <nav className="main-nav" aria-label="Основное меню">{nav.slice(0,4).map(link)}</nav>
      <details className="sidebar-extra"><summary>Ещё <ChevronDown size={15}/></summary><nav className="main-nav" aria-label="Личное">{nav.slice(5).map(link)}</nav></details>
      <div className="sidebar-bottom"><a className="sidebar-person" href="#/profile"><Avatar name={me.name} src={me.image}/><span><b>{me.name}</b><small>Мой профиль</small></span></a></div>
    </aside>
    <div className="surface"><header className="topbar"><a className="mobile-brand brand" href="#/" aria-label="CHAINSO"><span className="brand-icon"><Link2 size={22}/></span>CHAINSO</a><span className="top-demo">Демонстрационный режим</span><div className="top-actions">
      <button className="button search-button" aria-label="Открыть глобальный поиск" onClick={()=>setPanel({type:"search"})}><Search size={17}/><span>Поиск</span></button>
      <button className={"button quick-add "+(s?"":"primary")} aria-label="Добавить воспоминание" onClick={()=>setPanel({type:"write",space:s?.id})}><Plus size={19}/><span>Добавить</span></button>
    </div></header>
    <main id="main-content" className={"main "+(path==="/"?"home":"")} ref={focusMain} tabIndex={-1} key={path}>{page}</main></div>
    <nav className="mobile-nav" aria-label="Мобильное меню">{nav.slice(0,4).map(link)}<button aria-expanded={mobileMore} onClick={()=>setMobileMore(!mobileMore)}><icons.profile size={22}/><span>Ещё</span></button></nav>
    {mobileMore&&<nav className="mobile-more main-nav" aria-label="Дополнительное меню">{nav.slice(4).map(link)}</nav>}
    {panel&&<PanelView key={panel.type+":"+(panel.id??"")+":"+(panel.space??"")} panel={panel}/>}
    <div className="toast" role="status">{notice}</div>
  </InterfaceContext.Provider>;
}
createRoot(document.getElementById("root")!).render(<App/>);
