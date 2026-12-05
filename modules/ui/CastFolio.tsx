"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";

type Member = {name:string;role:string;image:string;kind:string};

/** One selection drives the portrait, index and available actions. Gestures never open a file. */
export function CastFolio({members,portraits,index,onSelect,onOpen,onChat}:{
  members:Member[];portraits:Record<string,string>;index:number;
  onSelect:(index:number)=>void;onOpen:(name:string)=>void;onChat:(name:string)=>void;
}){
  const [direction,setDirection]=useState(1);
  const [offset,setOffset]=useState(0);
  const drag=useRef<{id:number;x:number;y:number}|null>(null);
  const buttons=useRef<Array<HTMLButtonElement|null>>([]);
  const initialIndex=useRef(index);
  useEffect(()=>{buttons.current[initialIndex.current]?.focus()},[]);
  const member=members[index];
  const last=members.findIndex(item=>item.kind==="locked")-1;
  const max=last<0?members.length-1:last;
  const select=(next:number,focus=false)=>{
    const bounded=Math.max(0,Math.min(max,next));
    setDirection(bounded>=index?1:-1);onSelect(bounded);
    if(focus)buttons.current[bounded]?.focus();
  };
  return <div className="cast-folio" onKeyDown={event=>{
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    event.preventDefault();
    select(event.key==="Home"?0:event.key==="End"?max:index+(event.key==="ArrowRight"?1:-1),true);
  }}>
    <div className="folio-spread">
      <div className="folio-photo-stack">
        <div className="folio-photo" style={{"--folio-drag":`${offset}px`} as CSSProperties}
          onPointerDown={event=>{if(event.button!==0||!event.isPrimary)return;drag.current={id:event.pointerId,x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture(event.pointerId)}}
          onPointerMove={event=>{if(drag.current?.id===event.pointerId)setOffset(Math.max(-65,Math.min(65,event.clientX-drag.current.x)))}}
          onPointerUp={event=>{const start=drag.current;if(!start||start.id!==event.pointerId)return;const dx=event.clientX-start.x;const dy=event.clientY-start.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))select(index+(dx<0?1:-1));drag.current=null;setOffset(0);event.currentTarget.releasePointerCapture(event.pointerId)}}
          onPointerCancel={()=>{drag.current=null;setOffset(0)}} onLostPointerCapture={()=>{drag.current=null;setOffset(0)}}>
          <img key={member.name} className={portraits[member.name]?"folio-vignette":""} style={{"--folio-direction":direction} as CSSProperties} src={portraits[member.name]??member.image} alt={member.name} draggable={false}/>
          <span>0{index+1} / MEMBER ARCHIVE</span>
        </div>
        <nav className="folio-turn" aria-label="翻阅人物"><button disabled={index===0} onClick={()=>select(index-1)} aria-label="上一位人物">←</button><small>拖动肖像翻阅 · ← → 切换</small><button disabled={index===max} onClick={()=>select(index+1)} aria-label="下一位人物">→</button></nav>
      </div>
      <article className="folio-sheet" key={member.name} style={{"--folio-direction":direction} as CSSProperties}>
        <small>CAST / 0{index+1}</small><h3>{member.name}</h3><p>{member.role}</p>
        <div className="folio-file-action"><span>01 / 阅读档案</span><button onClick={()=>onOpen(member.name)}>人物资料与已发现妆造 <i>↗</i></button><small>关系、当前信赖与已发现线索</small></div>
        <div className="folio-file-action"><span>02 / 对话测试</span><button disabled={!['伊语','高扬'].includes(member.name)} onClick={()=>onChat(member.name)}>{['伊语','高扬'].includes(member.name)?`与${member.name}交谈`:'暂未开放'} <i>↗</i></button><small>独立实验 · 不推进剧情 · 不保存聊天</small></div>
      </article>
    </div>
    <nav className="folio-index" aria-label="选择人物">{members.map((item,i)=><button key={item.name} ref={element=>{buttons.current[i]=element}} aria-pressed={index===i} disabled={item.kind==="locked"} onClick={()=>select(i)}><small>0{i+1}</small><b>{item.name}</b><span>{item.kind==="locked"?'未相遇':index===i?'正在翻阅':'翻阅'}</span></button>)}</nav>
  </div>;
}
