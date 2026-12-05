"use client";

import { useEffect, useRef, useState } from "react";
import "./home-launch.css";

type Member={name:string;role:string;kind:string;image:string};

export function HomeLaunch({saved,members,portraits,cardPortraits,onPlay,onNew,onMember,onAllMembers,onChat,active}:{
  saved:boolean;members:Member[];portraits:Record<string,string>;cardPortraits:Record<string,string>;active:boolean;
  onPlay:()=>void;onNew:()=>void;onMember:(name:string)=>void;onAllMembers:()=>void;onChat:(name:string)=>void;
}){
  const [tray,setTray]=useState<"cast"|"chat"|null>(null);
  const [closing,setClosing]=useState(false);
  const castButton=useRef<HTMLButtonElement>(null);
  const chatButton=useRef<HTMLButtonElement>(null);
  const close=()=>{setClosing(true);(tray==="cast"?castButton:chatButton).current?.focus()};
  const toggle=(next:"cast"|"chat")=>{if(tray===next&&!closing){close();return}setClosing(false);setTray(next)};
  useEffect(()=>{
    if(!closing)return;
    // Exit is visual only: controls become inert immediately; reopening cancels it.
    const timer=window.setTimeout(()=>{setTray(null);setClosing(false)},180);
    return()=>window.clearTimeout(timer);
  },[closing]);
  useEffect(()=>{
    if(!tray||!active||closing)return;
    const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==="Escape"){event.preventDefault();setClosing(true);(tray==="cast"?castButton:chatButton).current?.focus()}};
    window.addEventListener("keydown",closeOnEscape);
    return()=>window.removeEventListener("keydown",closeOnEscape);
  },[tray,active,closing]);
  useEffect(()=>{
    if(!active)return;
    members.filter(member=>member.kind!=="locked").forEach(member=>{
      const image=new Image();
      image.src=cardPortraits[member.name]??portraits[member.name]??member.image;
    });
  },[active,members,portraits,cardPortraits]);
  return <div className="home-launch" onKeyDown={event=>{if(event.key==="Escape"&&tray&&!closing){event.stopPropagation();close()}}}>
    <nav className="home-story-launch" aria-label="开始故事">
      <button className="home-play-link" onClick={onPlay} aria-label={saved?"继续游戏":"进入游戏"}>
        <span className="home-play-orbit" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/><path d="M27 22 43 32 27 42Z"/></svg></span>
        <span className="home-play-words"><small>STORY / PLAY</small><b>{saved?"继续游戏":"进入游戏"}</b><i>未关闭的电脑 <span aria-hidden="true">→</span></i></span>
      </button>
      {saved&&<button className="home-new-link" onClick={onNew}>新游戏 <span aria-hidden="true">＋</span></button>}
      <div className="home-story-bookmark"><small>CHAPTER 00</small><span>CURRENT STORY · PROGRESS　36%</span></div>
    </nav>
    <nav className="home-tool-tabs" aria-label="人物与对话快捷入口">
      <button ref={castButton} className="home-cast-tab" aria-label="人物" aria-expanded={tray==="cast"&&active&&!closing} aria-controls="home-member-tray" onClick={()=>toggle("cast")}>
        <svg className="home-entry-icon home-cast-icon" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
          <path d="M23 5H8a2 2 0 0 0-2 2v22a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V12Z"/>
          <path d="M23 5v7h7"/>
          <g className="home-cast-portrait"><circle cx="14" cy="15" r="3"/><path d="M9.5 24v-1a4.5 4.5 0 0 1 9 0v1"/></g>
          <g className="home-cast-details"><path d="M23 18h3M23 22h3M10 27h16"/></g>
        </svg><span><b>人物</b><small>资料 / 当前信赖</small></span><em aria-hidden="true">{tray==="cast"&&!closing?'−':'+'}</em>
      </button>
      <button ref={chatButton} className="home-chat-tab" aria-label="对话测试" aria-expanded={tray==="chat"&&active&&!closing} aria-controls="home-member-tray" onClick={()=>toggle("chat")}>
        <svg className="home-entry-icon home-chat-icon" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
          <g className="home-chat-outgoing"><path d="M23 7H7a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h1v5l6-5h9a3 3 0 0 0 3-3v-7a3 3 0 0 0-3-3Z"/><path d="M9 13h11M9 16h6"/></g>
          <g className="home-chat-reply"><path d="M29 16h1a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-1v4l-5-4h-6a3 3 0 0 1-3-3v-2"/><path d="M21 24h6"/></g>
        </svg><span><b>对话测试</b><small>选择想交谈的人</small></span><em aria-hidden="true">{tray==="chat"&&!closing?'−':'+'}</em>
      </button>
    </nav>
    {tray&&active&&<section key={tray} id="home-member-tray" className={`home-member-tray tray-${tray}${closing?" is-closing":""}`} inert={closing} aria-hidden={closing||undefined} aria-label={tray==="cast"?"首页人物快捷选择":"首页对话快捷选择"}>
      <header><div><small>{tray==="cast"?'MEMBER / FILES':'CHARACTER / OPEN TEST'}</small><h2>{tray==="cast"?'人物':'对话测试'}</h2></div><button onClick={close} aria-label="收起首页快捷选择">×</button></header>
      {tray==="cast"?<><p>点击竖版证件照，查看人物资料、当前信赖与妆造。</p><div className="home-member-grid">{members.filter(member=>member.kind!=="locked").map((member,index)=><button key={member.name} onClick={()=>onMember(member.name)} aria-label={`查看${member.name}人物介绍`}><span className="home-member-photo"><img src={cardPortraits[member.name]??portraits[member.name]??member.image} alt="" loading="eager" decoding="async" onError={event=>{if(event.currentTarget.dataset.fallbackApplied)return;event.currentTarget.dataset.fallbackApplied="true";event.currentTarget.src=member.image}}/><small aria-hidden="true">0{index+1}</small></span><span className="home-member-copy"><b>{member.name}</b><i>{member.role.split('/')[0].trim()}</i></span><em aria-hidden="true">↗</em></button>)}</div><footer><button onClick={onAllMembers}>翻阅全部人物档案 <span aria-hidden="true">→</span></button><small>Esc 收起</small></footer></>:<><p>独立对话实验 · 不推进剧情 · 不保存聊天</p><div className="home-chat-picks">{['伊语','高扬'].map(name=><button key={name} onClick={()=>onChat(name)} aria-label={`与${name}交谈`}><span className="home-chat-photo"><img src={portraits[name]} alt=""/></span><span><small>开始交谈</small><b>{name}</b><i aria-hidden="true">↗</i></span></button>)}</div><footer><span>目前开放伊语与高扬</span><small>Esc 收起</small></footer></>}
    </section>}
  </div>;
}
