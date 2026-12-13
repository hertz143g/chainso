import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { MoreHorizontal, Plus, Search } from "lucide-react";
import { LoveFrame } from "./love-design/LoveFrame.tsx";
import "./love-design/love.css";
import "./style.css";
import { Home, Memories, Spaces, Profile, Capsules, Items } from "./pages.tsx";
import { Graph } from "./graph.tsx";
import { SpacePage } from "./spaces.tsx";
import { PanelView } from "./panels.tsx";
import { Empty, InterfaceContext, icons, type Panel } from "./ui.tsx";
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
  const [showMore,setShowMore]=useState(false);
  const name=nav.find(([,href])=>active(path,href))?.[2]??"CHAINSO";
  function notify(text:string){window.clearTimeout(timer.current);setNotice(text);timer.current=window.setTimeout(()=>setNotice(""),4000);}
  function update(fn:(value:Demo)=>Demo,note?:string){
    try {const result=saveDemo(fn(latest.current)); latest.current=result;setData(result); if(note)notify(note);return true;}
    catch {notify("Данные не сохранены. Возможно, хранилище браузера заполнено.");return false;}
  }
  useEffect(()=>{
    function changed(){setPanel(null);setShowMore(false);setPath(route());window.scrollTo(0,0);requestAnimationFrame(()=>focusMain.current?.focus({preventScroll:true}));}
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
    <LoveFrame>
      <a className="skip" href="#main-content" onClick={e=>{e.preventDefault();focusMain.current?.focus();}}>К содержанию</a>
      <header className="core-header">
        <button className="theme-header-pill header-search" aria-label="Открыть глобальный поиск" onClick={()=>setPanel({type:"search"})}><Search size={16}/> <span>Поиск</span></button>
        <a className="theme-wordmark" href="#/" aria-label="CHAINSO. Моя история">CHAINSO</a>
        <button className="theme-header-pill header-add" aria-label="Добавить воспоминание" onClick={()=>setPanel({type:"write",space:s?.id})}><Plus size={17}/> <span>Добавить</span></button>
      </header>
      <div className="navigation">
        <nav className="core-nav theme-edit-dock" aria-label="Основное меню">
          {nav.slice(0,4).map(link)}
          <button aria-expanded={showMore} aria-controls="extra-navigation" onClick={()=>setShowMore(!showMore)}><MoreHorizontal size={19}/><span>Ещё</span></button>
        </nav>
        {showMore&&<nav id="extra-navigation" className="core-more theme-panel" aria-label="Дополнительное меню">{nav.slice(4).map(link)}</nav>}
      </div>
      <main id="main-content" className={"main "+(path==="/"?"home":"")} ref={focusMain} tabIndex={-1} key={path}>{page}</main>
      {panel&&<PanelView key={panel.type+":"+(panel.id??"")+":"+(panel.space??"")} panel={panel}/>}
      <div className="toast" role="status">{notice}</div>
    </LoveFrame>
  </InterfaceContext.Provider>;
}
createRoot(document.getElementById("root")!).render(<App/>);
