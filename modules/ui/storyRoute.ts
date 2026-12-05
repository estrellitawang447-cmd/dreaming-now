import type {Scene01State} from "../dialogue/chapters/chapter-00/scene-01";

// Presentation of 剧本/序章-离开工作室.txt (2026-09-23), not runtime transitions.
export type StoryRouteNode={id:string;title:string;x:number;y:number;kind:"scene"|"choice"|"ending";text:string;trigger:string;image?:string};
const studio="/assets/art/backgrounds/scene-00-transition-01-studio-entrance.png";
const desk="/assets/art/backgrounds/scene-00-yuqiu-workstation-front.png";
const n=(id:string,title:string,x:number,y:number,text:string,trigger:string,kind:StoryRouteNode["kind"]="choice",image?:string):StoryRouteNode=>({id,title,x,y,text,trigger,kind,image});
export const storyRouteNodes:StoryRouteNode[]=[
  n("start","下班之前",70,330,"23:30，工作室只剩悠米与伊语。是否一起离开，从你的回应开始。","01 · 明确一起走、稍等或让伊语先走。","scene",studio),
  n("together","约好同行／请她稍等",380,220,"现在一起走，或收拾完一起走。伊语留下等你。","01 · 表达同行或等待。"),
  n("alone","让她先走",380,490,"伊语先回去，后面的电话与调查由悠米独自进行。","01 · 明确让伊语先行离开。"),
  n("phone","余秋来电",660,330,"手机显示余秋的名字。伊语在场时，先回应她对来电者的询问。","02—03 · 确认来电者与自己仍在工作室。","scene",studio),
  n("identify","如实确认来电者",960,180,"说明是余秋后接听电话；独行时直接接听。","02 · 明确来电者是余秋。"),
  n("conceal","隐瞒／回避姓名",960,70,"伊语怀疑或提醒电话仍在响，等你回答后再推进。","02 · 说出其他名字或回避姓名；回到确认来电者。"),
  n("request","一个朋友的请求",990,380,"余秋请你带回原木密码盒。可以询问位置，但不用打开盒子。","04 · 接受与询问可在同一句同时表达。"),
  n("accept","接受盒子委托",1240,300,"确认帮忙；余秋说明盒子在蓝色文件夹下面，随后结束通话。","04 · 明确答应，并获知位置。"),
  n("refuse","再次明确拒绝",1240,650,"余秋再次请求后仍拒绝，不进入工位调查。","04 · 第二次明确拒绝；反悔需重新联系余秋。"),
  n("early","提前离场",1530,650,"关灯、检查钥匙与门窗、锁门。盒子留在工位，委托未完成。","拒绝支线 · 确认离开，不产生任何工位发现。","ending"),
  n("honest","如实说明",1510,120,"告诉伊语盒子委托的核心事实，她平和地陪你一起找。","05 · 说明余秋的请求。"),
  n("partial","部分说明",1510,250,"只说明帮忙拿东西，伊语不补全你没有说出的内容。","05 · 部分说明，同样进入调查。"),
  n("dishonest","向伊语隐瞒",1510,380,"伊语察觉隐瞒并表现不满，但调查位置与委托不改变。","05 · 编造原因或否认请求。"),
  n("desk","余秋的工位",1790,330,"自由查看桌面。拿到盒子后仍可探索，由你决定何时离开。","06 · 点击真实物品，才记录调查发现。","scene",desk),
  n("report","揉皱的报告",2090,100,"只确认纸面可见信息，不替余秋下结论。独行时不出现伊语。","07—08 · 查看报告，回应后放回，再回到调查。"),
  n("care","关心／尊重边界",2330,60,"担心余秋是否安全，或等她自己说明；同意放回报告。","07—08 · 关心与尊重分别记录；均可收束调查。"),
  n("intrude","追问／继续翻找",2330,180,"伊语制止越界，直到你同意放回报告；不获得新的私人事实。","07—08 · 继续对话，不能因追问直接离场。"),
  n("objects","桌面自由调查",2070,560,"画稿、挂件、手办、便签和其他物品可以继续查看，非全部必查。","06／10 · 查看物品后回到自由调查。"),
  n("box","取得原木盒",2370,370,"点击蓝色文件夹下的盒子，拿走但保持关闭，解锁结束调查。","09 · 必须实际点击；口头声称拿到不算取得。"),
  n("return","工作室收尾",2670,330,"结束工位调查后，悠米与伊语仍在工作室里聊几句，再关灯锁门。","10—11 · 取得盒子后点击继续，或明确表示结束工位调查。","scene",studio),
  n("with-report","同行 · 看过报告",2980,80,"承接两人的担心与震惊，克制猜测后一起离开。","11A／12 · 伊语同行，且已发现报告。"),
  n("with-clear","同行 · 未看报告",2980,230,"确认盒子拿好，伊语检查灯与门窗，一起离开。","11B／12 · 伊语同行，报告未发现。"),
  n("solo-report","独行 · 看过报告",2980,410,"悠米保留疑虑，不继续猜测，收好盒子独自离开。","12 · 伊语先走，且已发现报告。"),
  n("solo-clear","独行 · 未看报告",2980,560,"悠米带好盒子、检查电源与钥匙，独自关门落锁。","12 · 伊语先走，报告未发现。"),
  n("leave","离开工作室",3270,330,"原木盒保持关闭。关灯、检查钥匙与门窗、锁门，本段剧本结束。","12 · 四种正常结果汇合，同行与调查事实保留。","scene",studio),
];
export type StoryRouteEdge={from:string;to:string;loop?:boolean;label?:string};
export const storyRouteEdges:StoryRouteEdge[]=[
  ...["together","alone"].map(to=>({from:"start",to})),
  ...["together","alone"].map(from=>({from,to:"phone"})),
  {from:"phone",to:"identify"},{from:"phone",to:"conceal"},{from:"conceal",to:"identify",loop:true},
  {from:"identify",to:"request"},{from:"phone",to:"request",label:"独行"},
  {from:"request",to:"accept"},{from:"request",to:"refuse"},{from:"refuse",to:"early"},
  {from:"refuse",to:"request",loop:true,label:"反悔 · 重新联系"},
  ...["honest","partial","dishonest"].map(to=>({from:"accept",to})),
  ...["honest","partial","dishonest"].map(from=>({from,to:"desk"})),
  {from:"accept",to:"desk",label:"独行"},
  ...["report","objects","box"].map(to=>({from:"desk",to})),
  {from:"objects",to:"desk",loop:true},
  {from:"report",to:"care"},{from:"report",to:"intrude"},
  {from:"care",to:"desk",loop:true,label:"放回报告"},{from:"intrude",to:"report",loop:true},
  {from:"box",to:"desk",loop:true,label:"可继续调查"},{from:"box",to:"return",label:"继续"},
  {from:"return",to:"desk",loop:true,label:"未看报告 · 继续调查"},
  ...["with-report","with-clear","solo-report","solo-clear"].map(to=>({from:"return",to})),
  ...["with-report","with-clear","solo-report","solo-clear"].map(from=>({from,to:"leave"})),
];
export function storyRouteProgress(state:Scene01State,node:string,completed:string[]){
  const visited=new Set<string>();
  const phases=["departure","departure_confirmed","phone_ringing","identify_caller","phone_check","box_request","call_ending","call_ended","disclosure","puzzle"];
  const step=phases.indexOf(state.phase);
  const atDesk=node==="00-2"||state.phase==="puzzle";
  const pastOpening=step>0||atDesk||completed.includes("00-1");
  let current="start";
  if(pastOpening){visited.add("start");if(state.branch!=="undecided")visited.add(state.branch==="alone"?"alone":"together");current="phone";}
  if(step>=4||atDesk){visited.add("phone");if(state.branch==="with_yiyu")visited.add("identify");}
  if(step>=5||atDesk)current="request";
  if(step>=6||atDesk){visited.add("request");visited.add("accept");}
  if(atDesk){current="desk";}
  const w=state.workstation;
  if(atDesk&&w){
    if(w.viewedMedicalReport)visited.add("report");
    if(w.foundArchiveBox)visited.add("box");
    if(w.inspectedItems.some(id=>id!=="archive-box"&&id!=="crumpled-paper"))visited.add("objects");
    if(w.phase==="report")current="report";
    if(w.phase==="studio_departure"||w.phase==="dormitory"){
      visited.add("desk");current="return";
      if(w.phase==="dormitory"){
        visited.add("return");visited.add(`${w.branch==="alone"?"solo":"with"}-${w.viewedMedicalReport?"report":"clear"}`);
        visited.add("leave");current="leave";
      }
    }
  }
  return {visited,current,finished:w?.phase==="dormitory",milestones:["start","phone","desk","return","leave"].filter(id=>visited.has(id)).length};
}
