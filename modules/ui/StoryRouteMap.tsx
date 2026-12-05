"use client";
import {useEffect,useRef,useState} from "react";
import type {Scene01State} from "../dialogue/chapters/chapter-00/scene-01";
import {storyRouteNodes as nodes,storyRouteEdges as edges,storyRouteProgress} from "./storyRoute";
import "./story-route.css";

const WIDTH=3610,HEIGHT=790;
const sizes=(kind:string)=>kind==="scene"?{w:234,h:164}:{w:184,h:74};
export function StoryRouteMap({state,node,completed,onBack,onResume}:{state:Scene01State;node:string;completed:string[];onBack:()=>void;onResume:()=>void}){
  const progress=storyRouteProgress(state,node,completed);
  const [selected,setSelected]=useState(progress.current);
  const [zoom,setZoom]=useState(.8);
  const view=useRef<HTMLDivElement>(null);
  const drag=useRef({x:0,y:0,left:0,top:0,active:false});
  const detail=nodes.find(n=>n.id===selected)!;
  const unlocked=(id:string)=>id===progress.current||progress.visited.has(id);
  const status=(id:string)=>id===progress.current?(progress.finished?"已抵达":"当前剧情"):progress.visited.has(id)?"已记录":"未揭晓";
  const focusNode=(id:string,scale=zoom)=>{
    const target=nodes.find(n=>n.id===id)!;const el=view.current;
    if(el)el.scrollTo({left:(target.x+sizes(target.kind).w/2)*scale-el.clientWidth/2,top:(target.y+sizes(target.kind).h/2)*scale-el.clientHeight/2,behavior:"instant"});
  };
  useEffect(()=>{focusNode(selected);},[zoom]); // Keep the selected beat centered when changing scale.
  const select=(id:string)=>{setSelected(id);focusNode(id);};
  const fit=()=>{const el=view.current;if(el)setZoom(Math.max(.22,Math.min(1,el.clientWidth/WIDTH,el.clientHeight/HEIGHT)));};
  return <div className="story-route-layer" role="dialog" aria-modal="true" aria-label="序章故事线">
    <section className="story-route-shell">
      <header className="story-route-header"><button autoFocus onClick={onBack}>← 全部章节</button><div><small>CHAPTER 00 / STORY MAP</small><h2>未关闭的电脑 <span>序章</span></h2></div><div className="story-route-progress"><b>{progress.milestones}<span> / 5</span></b><small>主线片段已记录</small></div></header>
      <nav className="story-route-tools" aria-label="故事线浏览工具">
        <div><button onClick={()=>{select(progress.current);}}>◎ 定位当前</button><button onClick={fit}>全图</button><button aria-label="缩小故事线" disabled={zoom<=.22} onClick={()=>setZoom(z=>Math.max(.22,z-.15))}>−</button><output aria-label="缩放比例">{Math.round(zoom*100)}%</output><button aria-label="放大故事线" disabled={zoom>=1.4} onClick={()=>setZoom(z=>Math.min(1.4,z+.15))}>＋</button></div>
      </nav>
      <div ref={view} className="story-route-viewport" tabIndex={0} aria-label="故事线画布，可拖动或使用方向键浏览"
        onKeyDown={e=>{if(e.target!==e.currentTarget)return;const el=e.currentTarget;if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();el.scrollBy({left:e.key==="ArrowLeft"?-260:e.key==="ArrowRight"?260:0,top:e.key==="ArrowUp"?-150:e.key==="ArrowDown"?150:0});}}}
        onPointerDown={e=>{if(e.button!==0||(e.target as HTMLElement).closest("button"))return;const el=e.currentTarget;drag.current={x:e.clientX,y:e.clientY,left:el.scrollLeft,top:el.scrollTop,active:true};el.setPointerCapture(e.pointerId);}}
        onPointerMove={e=>{if(!drag.current.active)return;const d=drag.current;e.currentTarget.scrollLeft=d.left+d.x-e.clientX;e.currentTarget.scrollTop=d.top+d.y-e.clientY;}}
        onPointerUp={e=>{drag.current.active=false;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}}
        onPointerCancel={()=>{drag.current.active=false;}}>
        <div style={{width:WIDTH*zoom,height:HEIGHT*zoom}}><div className="story-route-world" style={{width:WIDTH,height:HEIGHT,transform:`scale(${zoom})`}}>
          <div className="story-route-zones" aria-hidden="true">{[{x:70,t:"01 / 下班之前"},{x:660,t:"02 / 一个朋友的请求"},{x:1790,t:"03 / 工位调查"},{x:2670,t:"04 / 工作室收尾"},{x:3270,t:"05 / 离开工作室"}].map(z=><span key={z.x} style={{left:z.x}}>{z.t}</span>)}</div>
          <svg className="story-route-connections" width={WIDTH} height={HEIGHT} aria-hidden="true"><defs><marker id="story-route-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="currentColor"/></marker></defs>
            {edges.map((edge,i)=>{const a=nodes.find(n=>n.id===edge.from)!,b=nodes.find(n=>n.id===edge.to)!;const as=sizes(a.kind),bs=sizes(b.kind);const x1=a.x+as.w,y1=a.y+as.h/2,x2=b.x,y2=b.y+bs.h/2;const loop=edge.loop||x2<x1;const bend=Math.max(65,Math.abs(x2-x1)/2);const d=loop?`M${a.x+as.w/2} ${a.y+as.h} C${a.x+as.w/2} 758 ${b.x+bs.w/2} 758 ${b.x+bs.w/2} ${b.y+bs.h}`:`M${x1} ${y1} C${x1+bend} ${y1} ${x2-bend} ${y2} ${x2} ${y2}`;const lit=!(edge.label==="独行"&&state.branch!=="alone")&&progress.visited.has(a.id)&&(progress.visited.has(b.id)||progress.current===b.id);return <path key={i} d={d} className={`${loop?"is-return":""} ${lit?"is-recorded":""} ${selected===a.id||selected===b.id?"is-related":""}`} markerEnd="url(#story-route-arrow)"/>;})}
          </svg>
          {nodes.map((n,index)=>{const available=unlocked(n.id);const dim=sizes(n.kind);return <button key={n.id} aria-label={`${n.title}，${status(n.id)}`} aria-pressed={selected===n.id} disabled={!available} className={`story-route-node kind-${n.kind} ${progress.visited.has(n.id)?"is-recorded":""} ${progress.current===n.id?"is-current":""} ${selected===n.id?"is-selected":""} ${available?"":"is-locked"}`} style={{left:n.x,top:n.y,width:dim.w,height:dim.h}} onClick={()=>setSelected(n.id)} onFocus={()=>setSelected(n.id)}>
            {n.kind==="scene"&&<div className="story-route-thumbnail" style={{backgroundImage:`url('${n.image}')`}}><span>{available?"▷":"◇"}</span></div>}
            <div className="story-route-node-copy"><small>{n.kind==="scene"?"场景":n.kind==="ending"?"结局":"分支"} / {String(index+1).padStart(2,"0")}</small><strong>{n.title}</strong><em>{status(n.id)}</em></div>
          </button>;})}
        </div></div>
      </div>
      <section className="story-route-detail" aria-live="polite"><div><small>{detail.kind==="scene"?"场景片段":detail.kind==="ending"?"支线结局":"关键分支"} · {status(detail.id)}</small><h3>{detail.title}</h3><p>{detail.text}</p></div><div className="story-route-condition"><small>进入这一片段</small><p>{detail.trigger}</p></div><button className="story-route-resume" onClick={onResume}>继续当前剧情 <span>↗</span></button></section>
      <footer className="story-route-footer"><span><i/> 已记录 <i className="current"/> 当前 <i className="unknown"/> 未揭晓 <i className="return"/> 返回调查／重新回应</span><span>灰色节点尚不可查看 · 拖动浏览 · 方向键移动 · Esc 返回</span></footer>
    </section>
  </div>;
}
