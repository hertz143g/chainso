import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";

export function Recorder({ onFile }: {onFile:(file:File|undefined)=>void}) {
  const recorder=useRef<MediaRecorder|null>(null);
  const mounted=useRef(true);
  const [recording,setRecording]=useState(false);
  const [preview,setPreview]=useState("");
  const [status,setStatus]=useState("");
  useEffect(()=>{
    mounted.current=true;
    return ()=>{
      mounted.current=false;
      const active=recorder.current;
      if(active?.state==="recording")active.stop();
      active?.stream.getTracks().forEach(track=>track.stop());
    };
  },[]);
  useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
  async function start(){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){setStatus("Запись недоступна в этом браузере. Можно загрузить готовый файл.");return;}
    let stream:MediaStream|undefined;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!mounted.current){stream.getTracks().forEach(track=>track.stop());return;}
      const attempt=new MediaRecorder(stream);
      recorder.current=attempt;
      const chunks:Blob[]=[];
      const timer=window.setTimeout(()=>{if(attempt.state==="recording")attempt.stop();},30000);
      attempt.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
      attempt.onstop=()=>{
        clearTimeout(timer);
        attempt.stream.getTracks().forEach(track=>track.stop());
        if(!mounted.current)return;
        setRecording(false);
        const mime=attempt.mimeType||chunks[0]?.type||"audio/webm";
        const file=new File(chunks,"Голосовая запись."+ (mime.includes("mp4")?"m4a":mime.includes("ogg")?"ogg":"webm"),{type:mime});
        if(file.size){setPreview(URL.createObjectURL(file));onFile(file);setStatus("Запись готова.");}
        else setStatus("Запись пуста. Попробуйте ещё раз.");
      };
      attempt.start();setRecording(true);setStatus("Идёт запись. До 30 секунд.");
    }catch{stream?.getTracks().forEach(track=>track.stop());setStatus("Микрофон недоступен. Можно загрузить готовый файл.");}
  }
  return <div><button type="button" className="button" onClick={()=>recording?recorder.current?.stop():void start()}>{recording?<><Square size={15}/> Остановить запись</>:<><Mic size={15}/> Записать голос</>}</button>
    {preview&&<div className="toolbar"><audio controls src={preview}/><button type="button" className="button" onClick={()=>{setPreview("");onFile(undefined);setStatus("");}}>Убрать запись</button></div>}
    <small role="status">{status}</small>
  </div>;
}
