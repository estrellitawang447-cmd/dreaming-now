"use client";

import { useRef, useState } from "react";

/** Drafting is reversible. Only the explicit send control invokes the story callback. */
export function ReplyWorkbench({value,onChange,onSend,recommendations,listening,onVoice}:{
  value:string;onChange:(value:string)=>void;onSend:()=>void;
  recommendations:string[];listening:boolean;onVoice:()=>void;
}){
  const [open,setOpen]=useState(false);
  const [ideas,setIdeas]=useState(false);
  const [undo,setUndo]=useState<string|null>(null);
  const [note,setNote]=useState("");
  const input=useRef<HTMLTextAreaElement>(null);
  const opener=useRef<HTMLButtonElement>(null);
  const choose=(text:string)=>{setUndo(value);onChange(text);setNote("已放入草稿，还没有发送。可修改，也可撤回。");input.current?.focus()};
  const collapse=()=>{setOpen(false);setIdeas(false);opener.current?.focus()};
  return <div className={`reply-workbench ${open?'is-open':''}`} onKeyDown={event=>{if(event.key==="Escape"&&open){event.stopPropagation();collapse()}}}>
    <div className="draft-latch"><button ref={opener} aria-expanded={open} aria-controls="reply-draft" onClick={()=>{setOpen(!open);setIdeas(false)}}><span aria-hidden="true">✎</span><b>{open?'收起草稿':value?'继续写回应':'写下回应'}</b><small>{open?'Esc 收起':value?'草稿还在，尚未发送':'用自己的话接住这段对话'}</small><i aria-hidden="true">{open?'−':'+'}</i></button><button className="draft-ideas-toggle" aria-expanded={ideas} aria-controls="reply-ideas" onClick={()=>{setOpen(true);setIdeas(!ideas)}}>AI 推荐输入 {ideas?'−':'+'}</button></div>
    {open&&<div className="draft-paper" id="reply-draft">
      <header><small>回应草稿 / 尚未发送</small><span>Enter 发送 · Shift + Enter 换行</span></header>
      <div className="draft-writing"><textarea autoFocus ref={input} aria-label="回应草稿" value={value} onChange={event=>onChange(event.target.value)} onKeyDown={event=>{if(event.key==="Enter"&&!event.shiftKey&&!event.nativeEvent.isComposing){event.preventDefault();if(value.trim())onSend()}}} placeholder="输入你想说的话……"/><button onClick={onVoice} aria-label="语音输入" className={listening?'is-listening':''}>{listening?'聆听中':'语音'}</button><button className="draft-send" onClick={onSend} disabled={!value.trim()}>发送 ↗</button></div>
      <footer><span role="status">{note||'推荐句只是灵感，你决定最后说什么。'}</span>{undo!==null&&<button onClick={()=>{onChange(undo);setUndo(null);setNote("已恢复替换前的草稿。");input.current?.focus()}}>撤回替换</button>}</footer>
      {ideas&&<div className="draft-ideas" id="reply-ideas"><header><b>AI 推荐输入</b><small>结合当前剧情目标生成 · 点击放入草稿</small></header><div>{recommendations.map((item,index)=><button key={item} style={{animationDelay:`${index*45}ms`}} onClick={()=>choose(item)}><small>0{index+1} / 灵感</small><span>{item}</span><i>放入草稿 ↗</i></button>)}</div></div>}
    </div>}
  </div>;
}
