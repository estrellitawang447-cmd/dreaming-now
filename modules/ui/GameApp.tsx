"use client";

import { ChangeEvent, CSSProperties, PointerEvent, useEffect, useRef, useState } from "react";
import { CastFolio } from "./CastFolio";
import { ReplyWorkbench } from "./ReplyWorkbench";
import { HomeLaunch } from "./HomeLaunch";
import { StoryRouteMap } from "./StoryRouteMap";
import { resolveActorAsset, type StoryActor, type StoryPoseKey } from "./scenePresentation";
import "./interaction.css";
import "./presentation.css";
import { buildYiyuSystemPrompt, createYiyuFallbackReply, openChatYiyuMentalState, parseYiyuReply, type YiyuEmotion } from "@/modules/dialogue/characters/yiyu";
import { buildGaoyangSystemPrompt, openChatGaoyangMentalState, parseGaoyangReply } from "@/modules/dialogue/characters/gaoyang";
import { advanceScene01, advanceScene01Beat, scene01InitialState, scene01Opening, scene01Recommendations, type Scene01State } from "@/modules/dialogue/chapters/chapter-00/scene-01";
import { createWorkstationState, inspectWorkstationItem, leaveWorkstation, advanceWorkstationBeat, workstationView, scene02Recommendations, planScene02Reply, type WorkstationItemId, type WorkstationState } from "@/modules/dialogue/chapters/chapter-00/scene-02";
import { createDormConvenienceState, dormConvenienceView, advanceDormConvenienceBeat, advanceDormConvenience, type DormConvenienceState } from "@/modules/dialogue/chapters/chapter-00/scene-03-04";
import { createNextDayState, nextDayView, advanceNextDayBeat, advanceNextDay, type NextDayState } from "@/modules/dialogue/chapters/chapter-00/scene-05-07";

type DialogueLine = {speaker:string;text:string;action?:string};

const pages: Record<string,{eyebrow:string;title:string;body:string}> = {
  故事线:{eyebrow:"STORY / ROUTE",title:"未关闭的电脑",body:"工作室里的剧本正在反向改写现实。沿着剧情锚点，找出最初被删除的那一行台词。"},
  人物:{eyebrow:"CAST / FILE",title:"工作室成员",body:"四位女生与一位男生。查看他们的职责、关系和没有写进企划书的秘密。"},
  世界:{eyebrow:"WORLD / DATABASE",title:"双层世界",body:"现实中的游戏工作室，与正在制作的视觉小说，正在逐渐重合。"},
  目标:{eyebrow:"MISSION / GOAL",title:"把我写成主角",body:"帮助余秋跨过焦虑与目光，成为故事内外真正的女主角。"},
  信息:{eyebrow:"SYSTEM / INFO",title:"Dreaming Now",body:"一款发生在独立游戏工作室里的影视互动 Galgame。"},
  设置:{eyebrow:"SYSTEM / SETTINGS",title:"系统设置",body:"声音、文字速度、显示模式与辅助选项。"},
  作者:{eyebrow:"CREDIT / CREATOR",title:"YOMI STUDIO",body:"由 YOMI 独立游戏工作室策划与制作。"}
};

const storyChapters=[
  {no:"00",title:"未关闭的电脑",sub:"23:47 / 工作室",status:"PLAYING",progress:"0%",pos:"15% center",image:"/assets/art/backgrounds/menu-night-manuscript.png"},
  {no:"01",title:"被改写的企划书",sub:"第一日 / 晨会",status:"LOCKED",progress:"--",pos:"center",image:"/assets/art/backgrounds/chapter-01-rewritten-proposal.png"},
  {no:"02",title:"她不在角色表里",sub:"第二日 / 录音室",status:"LOCKED",progress:"--",pos:"58% center",image:"/assets/art/backgrounds/menu-night-manuscript.png"},
  {no:"03",title:"删除线之后",sub:"第三日 / 雨夜",status:"LOCKED",progress:"--",pos:"75% center",image:"/assets/art/backgrounds/menu-night-manuscript.png"},
  {no:"04",title:"主角的名字",sub:"最终章 / 未知",status:"LOCKED",progress:"--",pos:"92% center",image:"/assets/art/backgrounds/menu-night-manuscript.png"}
];
const gameScenes:Record<string,{background:string;title:string;goal:string}>={
  "00-1":{background:"/assets/art/backgrounds/scene-00-transition-01-studio-entrance.png",title:"下班之前",goal:"回应伊语，决定一起回家还是让她先走"},
  // 00-1 的下班对话、余秋来电与寻找盒子都发生在同一个深夜工作室。
  // 在真正离开这个场景前持续使用同一张场景图，避免节点推进时闪回主页底图。
  "00-2":{background:"/assets/art/backgrounds/scene-00-yuqiu-workstation-front.png",title:"余秋的工位",goal:"调查 06 号工位，在蓝色文件夹下面找到余秋留下的原木密码盒"},
  "01-1":{background:"/assets/art/backgrounds/chapter-01-rewritten-proposal.png",title:"迟到的晨会",goal:"抵达晨会并确认企划书出现异常"}
};

const workstationObjects=[
  {id:"archive-box",label:"原木密码盒",detail:"压在左侧资料架最上层的蓝色文件夹下面，巴掌大小的原木机关盒，正面嵌着四位拨轮锁。",className:"archive-box"},
  {id:"crumpled-paper",label:"医院检查报告",detail:"一份被揉皱后重新展开的妇产科评估报告，姓名栏写着“余秋”。",className:"crumpled-paper"},
  {id:"character-charm",label:"角色挂件",detail:"穿着敞襟黑色皮衣、带有项圈与细链配饰的成年男性 Q 版角色。露出的胸肌和束缚系设计，像是余秋尚未公开的 BL 角色设定。",className:"character-charm"},
  {id:"small-plant",label:"桌面盆栽",detail:"夹在笔筒和手办架之间的小盆栽，叶片被台灯照得发亮。",className:"small-plant"},
  {id:"boxed-figure",label:"未拆封手办",detail:"透明封窗与封条都完好。盒内是“林映纯”的 Q 版化形象，白色宽松衬衫、黑色阔腿下装与余秋废案里的设计完全一致。",className:"boxed-figure"},
  {id:"reference-stack",label:"角色设定稿",detail:"余秋为自己的游戏角色“林映纯”完成的精细设定稿；这版方案未被采用，但设计本身保留完整。三页分别记录三视图、服装方案与动作表演。",className:"reference-stack"},
  {id:"sticky-note",label:"手写便签",detail:"一张很小的手写便签，只留下了几个还无法确认含义的词。",className:"sticky-note"},
  {id:"eraser",label:"白色橡皮",detail:"沾着铅笔灰的白色橡皮，像是刚刚还被人使用过。",className:"eraser"},
  {id:"snack-bag",label:"没吃完的虾片",detail:"拆开的蓝色虾片只吃了一半，包装上贴着一张便条：‘今天也要开心哦～💗’。这份关心不像普通同事随手留下的。",className:"snack-bag"},
  {id:"glasses",label:"备用眼镜",detail:"折叠后随手放在桌边的备用眼镜。",className:"glasses"}
];

const characterSheetPages=[
  {src:"/assets/art/characters/lin-yingchun-character-sheet-view.png",label:"林映纯｜三视图与材质解析",meta:"TURNAROUND / 01",ratio:1024/1536},
  {src:"/assets/art/characters/lin-yingchun-character-sheet-outfits.png",label:"林映纯｜服装造型设定",meta:"COSTUME / 02",ratio:1055/1491},
  {src:"/assets/art/characters/lin-yingchun-character-sheet-poses.png",label:"林映纯｜动作与表演",meta:"POSE / 03",ratio:1055/1491}
];

const yiyuLooks=[
  {name:"默认造型",image:"/assets/art/characters/cast-yiyu-planning-pose-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-default-flat.png",kind:"cutout"},
  {name:"暗黑机车",image:"/assets/art/characters/yiyu-look-01-dark-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-dark-flat.png",kind:"cutout"},
  {name:"夜幕深V",image:"/assets/art/characters/yiyu-look-02-black-deep-v-blackhair-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-dark-flat.png",kind:"cutout"},
  {name:"轻装吊带",image:"/assets/art/characters/yiyu-look-03-camisole-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-camisole-flat.png",kind:"cutout"},
  {name:"卫衣短裙",image:"/assets/art/characters/yiyu-look-04-sweatshirt-skirt-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-sweatshirt-flat.png",kind:"cutout"},
  {name:"露肩衬衫",image:"/assets/art/characters/yiyu-look-05-offshoulder-skirt-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-offshoulder-flat.png",kind:"cutout"},
  {name:"棕色阔腿",image:"/assets/art/characters/yiyu-look-06-wideleg-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-wideleg-flat.png",kind:"cutout"}
];

const xiachengLooks=[
  {name:"封面造型",image:"/assets/art/characters/xiacheng-cover-look-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-vest-flat.png",kind:"cutout"},
  {name:"牛仔格纹",image:"/assets/art/characters/xiacheng-look-01-denim-plaid-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-plaid-flat.png",kind:"cutout"},
  {name:"衬衫牛仔",image:"/assets/art/characters/xiacheng-look-02-shirt-jeans-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-shirt-flat.png",kind:"cutout"},
  {name:"牛仔背心",image:"/assets/art/characters/xiacheng-look-03-denim-vest-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-vest-flat.png",kind:"cutout"},
  {name:"军绿外套",image:"/assets/art/characters/xiacheng-look-04-army-jacket-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-army-flat.png",kind:"cutout"}
];

const gaoyangLooks=[
  {name:"封面造型",image:"/assets/art/characters/gaoyang-cover-look-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-army-flat.png",kind:"cutout"},
  {name:"军绿阔腿",image:"/assets/art/characters/gaoyang-look-01-army-wideleg-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-army-flat.png",kind:"cutout"},
  {name:"背心牛仔",image:"/assets/art/characters/gaoyang-look-02-tank-jeans-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-vest-flat.png",kind:"cutout"},
  {name:"格纹牛仔",image:"/assets/art/characters/gaoyang-look-03-plaid-jeans-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-plaid-flat.png",kind:"cutout"}
];

const yifanLooks=[
  {name:"封面造型",image:"/assets/art/characters/yifan-cover-look-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-wideleg-flat.png",kind:"cutout"},
  {name:"浅蓝衬衫",image:"/assets/art/characters/yifan-look-01-blue-shirt-skirt-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-shirt-flat.png",kind:"cutout"},
  {name:"牛仔连衣裙",image:"/assets/art/characters/yifan-look-02-denim-dress-cutout.png",background:"/assets/art/backgrounds/look-bg-xiacheng-plaid-flat.png",kind:"cutout"},
  {name:"衬衫外套",image:"/assets/art/characters/yifan-look-03-cardigan-skirt-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-wideleg-flat.png",kind:"cutout"}
];

const hanyoumiLooks=[
  {name:"工作室常服",image:"/assets/art/characters/han-youmi-front.png",background:"/assets/art/backgrounds/look-bg-yiyu-wideleg-flat.png",kind:"cutout"}
];

const yuqiuLooks=[
  {name:"工作室常服",image:"/assets/art/characters/yuqiu-look-01-cutout.png",background:"/assets/art/backgrounds/look-bg-yiyu-wideleg-flat.png",kind:"cutout"}
];

const uiPortraits:Record<string,string>={
  韩悠米:"/assets/art/characters/ui-hanyoumi-campus-studio-portrait.png",
  伊语:"/assets/art/characters/ui-yiyu-campus-studio-portrait.png",
  高扬:"/assets/art/characters/ui-gaoyang-campus-studio-portrait.png",
  许知微:"/assets/art/characters/ui-yifan-campus-studio-portrait.png",
  夏澄:"/assets/art/characters/ui-xiacheng-campus-studio-portrait.png",
  余秋:"/assets/art/characters/ui-yuqiu-campus-studio-portrait.png"
};
const castPortraits:Record<string,string>={
  韩悠米:"/assets/art/characters/id-hanyoumi-korean-school.webp",
  伊语:"/assets/art/characters/id-yiyu-korean-school.webp",
  高扬:"/assets/art/characters/id-gaoyang-korean-school.webp",
  许知微:"/assets/art/characters/id-xuzhiwei-korean-school.webp",
  夏澄:"/assets/art/characters/id-xiacheng-korean-school.webp",
  余秋:"/assets/art/characters/id-yuqiu-korean-school.webp"
};
const homeCardPortraits:Record<string,string>={
  韩悠米:"/assets/art/characters/id-hanyoumi-korean-school.webp",
  伊语:"/assets/art/characters/id-yiyu-korean-school.webp",
  高扬:"/assets/art/characters/id-gaoyang-korean-school.webp",
  许知微:"/assets/art/characters/id-xuzhiwei-korean-school.webp",
  夏澄:"/assets/art/characters/id-xiacheng-korean-school.webp",
  余秋:"/assets/art/characters/id-yuqiu-korean-school.webp"
};
const castMembers=[
  {name:"韩悠米",image:"/assets/art/characters/han-youmi-front.png",kind:"cutout",role:"工作室主理人 / DIRECTOR"},
  {name:"伊语",image:"/assets/art/characters/cast-yiyu-planning-pose-cutout.png",kind:"cutout",role:"美术指导 / ART DIRECTOR"},
  {name:"高扬",image:"/assets/art/characters/gaoyang-cover-look-cutout.png",kind:"cutout",role:"工作室成员 / GAME DESIGN"},
  {name:"许知微",image:"/assets/art/characters/yifan-cover-look-cutout.png",kind:"cutout",role:"工作室成员 / SCENARIO"},
  {name:"夏澄",image:"/assets/art/characters/xiacheng-cover-look-cutout.png",kind:"cutout",role:"工作室成员 / DEVELOPER"},
  {name:"余秋",image:"/assets/art/characters/yuqiu-look-01-cutout.png",kind:"cutout",role:"朋友 / ILLUSTRATOR"},
  {name:"？？？",image:"",kind:"locked",role:"剧情中发现"}
];

const worldHotspots=[
  {name:"高扬",role:"GAME DESIGN / PE ONLINE",className:"gaoyang",available:true},
  {name:"许知微",role:"SCENARIO",className:"yifan",available:false},
  {name:"夏澄",role:"DEVELOPER",className:"xiacheng",available:false},
  {name:"伊语",role:"ART DIRECTOR / PE ONLINE",className:"yiyu",available:true}
];

export default function Home(){
  const [panel,setPanel]=useState<string|null>(null);
  const [started,setStarted]=useState(false);
  const [prologueIntro,setPrologueIntro]=useState<number|null>(null);
  const [openingCinematic,setOpeningCinematic]=useState(false);
  const [cinematicLineIndex,setCinematicLineIndex]=useState(0);
  const [cinematicText,setCinematicText]=useState("");
  const [introDragOffset,setIntroDragOffset]=useState(0);
  const [savedGameNode,setSavedGameNode]=useState<string|null>(null);
  const [completedGameNodes,setCompletedGameNodes]=useState<string[]>([]);
  const [saveNotice,setSaveNotice]=useState("");
  const [pauseOpen,setPauseOpen]=useState(false);
  const [historyOpen,setHistoryOpen]=useState(false);
  const [restartConfirmOpen,setRestartConfirmOpen]=useState(false);
  const [sceneOnly,setSceneOnly]=useState(false);
  const [bgmVolume,setBgmVolume]=useState(70);
  const [uiVolume,setUiVolume]=useState(75);
  const [gameAspect,setGameAspect]=useState<"16:9"|"21:9"|"fill">("16:9");
  const [exitHint,setExitHint]=useState("");
  const [menuEntering,setMenuEntering]=useState(false);
  const [gameNode,setGameNode]=useState("00-1");
  const [sceneEntrance,setSceneEntrance]=useState(0);
  const [sceneTransition,setSceneTransition]=useState<{key:string;phase:"black"|"reveal"|"arrive"|"ready"}>({key:"",phase:"ready"});
  const [dialogueInput,setDialogueInput]=useState("");
  const [dialogueSentenceIndex,setDialogueSentenceIndex]=useState(0);
  const [dialogueTypedText,setDialogueTypedText]=useState("");
  const [listening,setListening]=useState(false);
  const [yiyuThinking,setYiyuThinking]=useState(false);
  const [yiyuEmotion,setYiyuEmotion]=useState<YiyuEmotion>("calm");
  const [storyPoseKey,setStoryPoseKey]=useState<StoryPoseKey>("default");
  const [scene01State,setScene01State]=useState<Scene01State>(scene01InitialState);
  const [dormConvenienceState,setDormConvenienceState]=useState<DormConvenienceState|null>(null);
  const [nextDayState,setNextDayState]=useState<NextDayState|null>(null);
const [computerOpen,setComputerOpen]=useState(false);
const [storyboardOpen,setStoryboardOpen]=useState(false);
const [investigationItem,setInvestigationItem]=useState<string|null>(null);
const [investigationNarration,setInvestigationNarration]=useState<{label:string;detail:string}|null>(null);
const [characterSheetPage,setCharacterSheetPage]=useState(0);
const [archiveCode,setArchiveCode]=useState<[number,number,number,number]>([2,7,4,6]);
  const [characterSheetDrag,setCharacterSheetDrag]=useState(0);
  const [characterSheetDragging,setCharacterSheetDragging]=useState(false);
  const [worldLabMode,setWorldLabMode]=useState<"index"|"characters"|"puzzles"|"yuqiu-workstation">("index");
  const [worldCharacter,setWorldCharacter]=useState<string|null>(null);
  const [worldFromFolio,setWorldFromFolio]=useState(false);
  const [worldFromHome,setWorldFromHome]=useState(false);
  const [memberFromHome,setMemberFromHome]=useState(false);
  const [worldInput,setWorldInput]=useState("");
  const [worldThinking,setWorldThinking]=useState(false);
  const [worldSource,setWorldSource]=useState("LOCAL PE / READY");
  const [worldError,setWorldError]=useState<string|null>(null);
  const [worldMessages,setWorldMessages]=useState<Array<{speaker:string;text:string}>>([
    {speaker:"伊语",text:"终于肯来找我了？今天想测试哪一部分——工作时的我，还是只有你能看见的那种？"}
  ]);
  const [dialogue,setDialogue]=useState<DialogueLine[]>([{speaker:"伊语",text:scene01Opening}]);
  const [profileOpen,setProfileOpen]=useState(false);
  const [cropOpen,setCropOpen]=useState(false);
  const [openChapter,setOpenChapter]=useState<string|null>(null);
  const [selectedCast,setSelectedCast]=useState<string|null>(null);
  const [castIndex,setCastIndex]=useState(0);
  const [castDragOffset,setCastDragOffset]=useState(0);
  const [selectedLook,setSelectedLook]=useState(0);
  const [avatar,setAvatar]=useState("/assets/art/ui/player-avatar-a005.jpg");
  const [crop,setCrop]=useState({x:50,y:42,zoom:1.35});
  const [cropBox,setCropBox]=useState({x:7,y:7,size:86});
  const fileInput=useRef<HTMLInputElement>(null);
  const storyRail=useRef<HTMLDivElement>(null);
  const dragStart=useRef({pointerX:0,pointerY:0,cropX:50,cropY:42});
  const boxDrag=useRef({mode:"move" as "move"|"nw"|"ne"|"sw"|"se",pointerX:0,pointerY:0,x:7,y:7,size:86});
  const castDrag=useRef({startX:0,moved:false,targetIndex:0,offset:0});
  const castWheelLocked=useRef(false);
  const worldLog=useRef<HTMLDivElement>(null);
  const bgmAudio=useRef<HTMLAudioElement>(null);
  const sceneViewButton=useRef<HTMLButtonElement>(null);
  const restoreScene=()=>{setSceneOnly(false);window.requestAnimationFrame(()=>sceneViewButton.current?.focus())};
  const closeWorldChat=()=>{setWorldCharacter(null);if(worldFromHome){setWorldFromHome(false);setPanel(null)}else if(worldFromFolio){setWorldFromFolio(false);setPanel("人物")}};
  const closeCastDetails=()=>{setSelectedCast(null);if(memberFromHome){setMemberFromHome(false);setPanel(null)}};
  const introDrag=useRef({startX:0,moved:false});
  const characterSheetSwipe=useRef({startX:0,active:false});
  const nav=["故事线","人物","世界","目标","设置"];
  const workstationState=scene01State.workstation??createWorkstationState(scene01State.branch);
  const workstation=gameNode==="00-2"?workstationView(workstationState):null;
  const scene02ChatAvailable=Boolean(workstation?.showYiyu&&(workstationState.phase==="investigation"||workstationState.phase==="dormitory"));
  const dormConvenience=dormConvenienceState&&["00-3","00-4"].includes(gameNode)?dormConvenienceView(dormConvenienceState):null;
  const nextDay=nextDayState&&["00-5","00-6","00-7"].includes(gameNode)?nextDayView(nextDayState):null;
  const nextDayFallback:Record<string,{background:string;title:string;goal:string}>={
    loft:{background:"",title:"次日上午",goal:"和伊语度过清晨，准备下午的约会"},
    bathroom:{background:"",title:"晨间洗漱",goal:"完成短暂洗漱，准备出门"},
    street:{background:"",title:"会展中心附近",goal:"和伊语沿街同行，寻找吃饭的地方"},
    steakhouse:{background:"",title:"牛排馆窗边",goal:"放下无法证实的猜测，认真完成两人的约会谈话"},
    venue_entrance:{background:"",title:"漫展入口外",goal:"保留是否入场的决定，结束本幕"}
  };
  const activeGameScene=nextDay?nextDayFallback[nextDay.scene]
    :dormConvenience?.scene==="convenience_store"
    ?{background:"/assets/art/backgrounds/scene-convenience-store-midnight.png",title:"便利店夜宵",goal:"在不越界的前提下整理今晚发生的事"}
    :dormConvenience
    ?{background:"/assets/art/backgrounds/scene-dorm-entrance-summer-night.png",title:"宿舍楼下",goal:"把关闭的原木盒完整交还余秋"}
    :workstation?.scene==="studio"
    ?{...gameScenes["00-1"],title:"离开工作室",goal:"带好余秋的盒子，和伊语准备离开"}
    :workstation?.scene==="dormitory"
    ?{background:"/assets/art/backgrounds/scene-dorm-entrance-summer-night.png",title:"宿舍楼下",goal:"已带着余秋的盒子抵达宿舍楼下"}
    :gameScenes[gameNode]??gameScenes["00-1"];
  const sceneTransitionKey=`${sceneEntrance}:${activeGameScene.background||nextDay?.background||nextDay?.scene||"fallback"}`;
  const sceneTransitionEnabled=started&&prologueIntro===null&&!openingCinematic;
  const sceneTransitionPhase=sceneTransitionEnabled
    ?sceneTransition.key===sceneTransitionKey?sceneTransition.phase:"black"
    :"ready";
  const currentSpeaker=dialogue.at(-1)?.speaker??"伊语";
  const currentDialogueText=dialogue.at(-1)?.text??"";
  const currentDialogueAction=dialogue.at(-1)?.action?.trim()??"";
  const currentDialogueSentences=currentDialogueText.match(/[^。！？!?…]+[。！？!?…]*/g)?.map(sentence=>sentence.trim()).filter(Boolean)??[currentDialogueText];
  const currentDialogueSentence=currentDialogueSentences[Math.min(dialogueSentenceIndex,currentDialogueSentences.length-1)]??"";
  const dialogueSentenceReady=dialogueTypedText===currentDialogueSentence;
  const dialogueSequenceComplete=dialogueSentenceReady&&dialogueSentenceIndex>=currentDialogueSentences.length-1;
  const useYiyuQuestionPose=currentSpeaker==="伊语"&&!yiyuThinking&&/[？?]/.test(currentDialogueText);
  // Speaker is the source of truth during the hand-off into the call. This avoids
  // leaving Yiyu on screen for Yuqiu's first line while the phase update settles.
  const isYuqiuPhoneConversation=currentSpeaker==="余秋"||["phone_check","box_request","call_ending"].includes(scene01State.phase);
  const chapterPose=(dormConvenienceState&&dormConvenience?.line?.poseKey)||(nextDayState&&nextDay?.line?.poseKey)||storyPoseKey;
  const stageRightActor:StoryActor=dormConvenience?.showYuqiu||isYuqiuPhoneConversation?"余秋":"伊语";
  const stageRightPose:StoryPoseKey=(chapterPose??(isYuqiuPhoneConversation?"default":useYiyuQuestionPose?"question":"default")) as StoryPoseKey;
  const stageRightAsset=resolveActorAsset(stageRightActor,stageRightPose);
  const stageYiyuPose:StoryPoseKey=dormConvenienceState?.reportDisclosed?"yiyu.guilty_apology":dormConvenienceState?.beat==="notice_tension"?"yiyu.awkward_avoidance":"yiyu.worried_restrained";
  const stageYiyuAsset=resolveActorAsset("伊语",stageYiyuPose);
  const chapterShowYiyu=nextDay?.showYiyu??dormConvenience?.showYiyu??workstation?.showYiyu??true;
  const chapterShowYuqiu=Boolean(dormConvenience?.showYuqiu);
  const chapterCanInput=Boolean(nextDay?.canInput||dormConvenience?.canInput||(!nextDay&&!dormConvenience&&(!workstation||scene02ChatAvailable)));
  const awaitingSceneAdvance=nextDay?nextDay.canAdvance:dormConvenience?dormConvenience.canAdvance:workstation?workstation.canAdvance:(scene01State.phase==="departure_confirmed"&&currentSpeaker==="伊语")||(scene01State.phase==="phone_ringing"&&currentSpeaker==="旁白")||(scene01State.phase==="call_ending"&&currentSpeaker==="余秋")||(scene01State.phase==="call_ended"&&currentSpeaker==="旁白");
  const investigationDetailOpen=computerOpen||storyboardOpen||["crumpled-paper","character-charm","boxed-figure","archive-box","snack-bag","glasses","eraser","reference-stack"].includes(investigationItem??"");
  const activeLooks=selectedCast==="韩悠米"?hanyoumiLooks:selectedCast==="余秋"?yuqiuLooks:selectedCast==="夏澄"?xiachengLooks:selectedCast==="高扬"?gaoyangLooks:selectedCast==="许知微"?yifanLooks:yiyuLooks;
  const activeCast=selectedCast==="韩悠米"?{name:"韩悠米",member:"00",roman:"HANYOUMI",role:"工作室主理人 · DIRECTOR",bio:"游戏工作室的创办者，也是玩家在故事中扮演的主角。经历失利之后仍持续向前，把创作、团队与未完成的游戏重新组织成行动。"}:selectedCast==="余秋"?{name:"余秋",member:"05",roman:"YUQIU",role:"朋友 · ILLUSTRATOR",bio:"韩悠米与伊语共同认识的朋友。安静、敏感，习惯把真正想说的话藏进画面与文件之中；关于她的请求与尚未公开的秘密，会随着剧情推进逐步显现。"}:selectedCast==="夏澄"?{name:"夏澄",member:"04",roman:"XIACHENG",role:"工作室成员 · GAME DEVELOPER",bio:"工作室的核心开发成员。更多人物关系、职责与隐藏信息将在剧情推进中逐步补全。"}:selectedCast==="高扬"?{name:"高扬",member:"02",roman:"GAOYANG",role:"游戏策划 · GAME DESIGN",bio:"行动力很强的策划成员，习惯把灵感迅速变成可以测试的方案。人物关系与隐藏经历将在剧情推进中逐步补全。"}:selectedCast==="许知微"?{name:"许知微",member:"03",roman:"XUZHIWEI",role:"剧本创作 · SCENARIO",bio:"负责故事结构与文本细节的成员。安静敏锐，常常比其他人更早发现剧情逻辑中的异常。"}:{name:"伊语",member:"01",roman:"YIYU",role:"美术指导 · ART DIRECTOR",bio:"负责角色视觉与整体美术方向。她习惯在所有人争论结束之后，才指出真正被忽略的问题。"};
  const moveStory=(direction:number)=>storyRail.current?.scrollBy({left:direction*360,behavior:"smooth"});
  const startCastDrag=(event:PointerEvent<HTMLDivElement>)=>{const target=(event.target as HTMLElement).closest<HTMLElement>("[data-cast-index]");const targetIndex=Number(target?.dataset.castIndex??castIndex);event.currentTarget.setPointerCapture(event.pointerId);castDrag.current={startX:event.clientX,moved:false,targetIndex,offset:0};setCastDragOffset(0)};
  const moveCastDrag=(event:PointerEvent<HTMLDivElement>)=>{if(!event.currentTarget.hasPointerCapture(event.pointerId))return;const delta=Math.max(-130,Math.min(130,event.clientX-castDrag.current.startX));castDrag.current.offset=delta;if(Math.abs(delta)>6)castDrag.current.moved=true;setCastDragOffset(delta)};
  const stopCastDrag=(event:PointerEvent<HTMLDivElement>)=>{if(!event.currentTarget.hasPointerCapture(event.pointerId))return;event.currentTarget.releasePointerCapture(event.pointerId);const {moved,targetIndex,offset}=castDrag.current;if(!moved){if(targetIndex!==castIndex)setCastIndex(targetIndex);else if(targetIndex<castMembers.length-1){setSelectedLook(0);setSelectedCast(castMembers[targetIndex].name)}}else if(offset<-45)setCastIndex(index=>Math.min(castMembers.length-1,index+1));else if(offset>45)setCastIndex(index=>Math.max(0,index-1));setCastDragOffset(0)};
  const wheelCast=(delta:number)=>{if(castWheelLocked.current||Math.abs(delta)<4)return;castWheelLocked.current=true;setCastIndex(index=>Math.max(0,Math.min(castMembers.length-1,index+(delta>0?1:-1))));window.setTimeout(()=>{castWheelLocked.current=false},420)};
  const prologuePageCount=8;
  const startIntroDrag=(event:PointerEvent<HTMLDivElement>)=>{if((event.target as HTMLElement).closest("button"))return;event.currentTarget.setPointerCapture(event.pointerId);introDrag.current={startX:event.clientX,moved:false};setIntroDragOffset(0)};
  const moveIntroDrag=(event:PointerEvent<HTMLDivElement>)=>{if(!event.currentTarget.hasPointerCapture(event.pointerId))return;const delta=Math.max(-180,Math.min(180,event.clientX-introDrag.current.startX));if(Math.abs(delta)>5)introDrag.current.moved=true;setIntroDragOffset(delta)};
  const stopIntroDrag=(event:PointerEvent<HTMLDivElement>)=>{if(!event.currentTarget.hasPointerCapture(event.pointerId))return;event.currentTarget.releasePointerCapture(event.pointerId);if(Math.abs(introDragOffset)>52)setPrologueIntro(step=>step===null?null:Math.max(0,Math.min(prologuePageCount-1,step+(introDragOffset<0?1:-1))));setIntroDragOffset(0)};
const applyWorkstationState=(next:WorkstationState)=>{
  if(next===workstationState)return;
  setScene01State(current=>({...current,workstation:next}));
  const view=workstationView(next);
  if(view.line&&(next.phase!==workstationState.phase||next.lineIndex!==workstationState.lineIndex)){
    setDialogue(lines=>[...lines,{speaker:view.line!.speaker==="韩悠米"?"你":view.line!.speaker,text:view.line!.text}]);
    setYiyuEmotion(view.line.emotion);
    setDialogueSentenceIndex(0);setDialogueTypedText("");
  }
};
const continueFromWorkstation=()=>{
  if(!workstation?.canContinue||pauseOpen)return;
  setInvestigationItem(null);setInvestigationNarration(null);setComputerOpen(false);setStoryboardOpen(false);
  setHistoryOpen(false);setSceneOnly(false);setDialogueInput("");
  applyWorkstationState(leaveWorkstation(workstationState));
};
const appendChapterLine=(nextLine:{speaker:string;text:string;emotion:YiyuEmotion;poseKey?:string|null})=>{
  setDialogue(lines=>[...lines,{speaker:nextLine.speaker==="韩悠米"?"你":nextLine.speaker,text:nextLine.text}]);
  setYiyuEmotion(nextLine.emotion);
  if(nextLine.poseKey)setStoryPoseKey(nextLine.poseKey as StoryPoseKey);
  setDialogueSentenceIndex(0);setDialogueTypedText("");
};
const startDormConvenience=()=>{
  const next=createDormConvenienceState(workstationState);
  if(!next)return;
  setDormConvenienceState(next);setGameNode("00-3");setDialogueInput("");setStoryPoseKey("yiyu.worried_restrained");
};
const advanceDormFixedLine=()=>{
  if(!dormConvenienceState||!dormConvenience?.line)return;
  if(currentDialogueText!==dormConvenience.line.text){appendChapterLine(dormConvenience.line);return;}
  const next=advanceDormConvenienceBeat(dormConvenienceState);setDormConvenienceState(next);
  const view=dormConvenienceView(next);if(view.line)appendChapterLine(view.line);
};
const startNextMorning=()=>{
  if(!dormConvenienceState)return;
  const next=createNextDayState(dormConvenienceState);if(!next)return;
  setNextDayState(next);setGameNode("00-5");setDialogueInput("");setStoryPoseKey("yiyu.morning_sleepy_warm");
  const view=nextDayView(next);if(view.line)appendChapterLine(view.line);
};
const advanceNextDayFixedLine=()=>{
  if(!nextDayState||!nextDay?.line)return;
  if(currentDialogueText!==nextDay.line.text){appendChapterLine(nextDay.line);return;}
  const next=advanceNextDayBeat(nextDayState);setNextDayState(next);
  const node=next.scene==="street"?"00-6":next.scene==="steakhouse"||next.scene==="venue_entrance"?"00-7":"00-5";setGameNode(node);
  const view=nextDayView(next);if(view.line)appendChapterLine(view.line);
};
const openInvestigationItem=(id:string)=>{
  const formal=started&&gameNode==="00-2";
  if(formal&&!workstation?.canInspect)return;
  const item=workstationObjects.find(entry=>entry.id===id);
  if(formal){
    const next=inspectWorkstationItem(id as WorkstationItemId,workstationState);
    applyWorkstationState(next);
    if(next.phase==="report"){setInvestigationItem(id);setInvestigationNarration(null);return;}
  }
  if(item)setInvestigationNarration({label:item.label,detail:item.detail});
  setInvestigationItem(id);if(id==="reference-stack")setCharacterSheetPage(0);
};
const openComputerInvestigation=()=>{setInvestigationNarration({label:"电脑屏幕",detail:"余秋电脑当前显示的锁屏画面。"});setComputerOpen(true)};
const openStoryboardInvestigation=()=>{setInvestigationNarration({label:"分镜画稿",detail:"余秋留在桌面上的分镜画稿。"});setStoryboardOpen(true)};
const closeInvestigationItem=()=>{setInvestigationItem(null);setInvestigationNarration(null)};
const closeComputerInvestigation=()=>{setComputerOpen(false);setInvestigationNarration(null)};
const closeStoryboardInvestigation=()=>{setStoryboardOpen(false);setInvestigationNarration(null)};
  const rotateArchiveWheel=(index:number,direction:1|-1)=>{
    setArchiveCode(current=>{
      const next=[...current] as [number,number,number,number];
      next[index]=((next[index]-1+direction+9)%9)+1;
      return next;
    });
};
const renderArchiveBox=(interactive=true)=>
  <section className="charm-object-view boxed-figure-object-view archive-box-object-view" onClick={event=>event.stopPropagation()}>
    <div className="archive-box-stage">
      <img src="/assets/art/props/yuqiu-password-wood-box.png" alt="巴掌大小的原木四位拨轮密码盒"/>
      {interactive&&<div className="archive-wheel-bank" aria-label={`当前密码 ${archiveCode.join("")}`}>
        {archiveCode.map((digit,index)=>{
          const upper=digit===1?9:digit-1;
          const lower=digit===9?1:digit+1;
          return <div
            key={index}
            className="archive-wheel"
            role="spinbutton"
            tabIndex={0}
            aria-valuemin={1}
            aria-valuemax={9}
            aria-valuenow={digit}
            aria-label={`第 ${index+1} 位，当前数字 ${digit}`}
            onWheel={event=>{
              event.preventDefault();
              event.stopPropagation();
              if(event.deltaY<0)rotateArchiveWheel(index,-1);
              else if(event.deltaY>0)rotateArchiveWheel(index,1);
            }}
            onKeyDown={event=>{
              if(event.key==="ArrowUp"){
                event.preventDefault();
                rotateArchiveWheel(index,-1);
              }else if(event.key==="ArrowDown"){
                event.preventDefault();
                rotateArchiveWheel(index,1);
              }
            }}
          >
            <button type="button" aria-label={`第 ${index+1} 位向上拨动`} onClick={event=>{event.stopPropagation();rotateArchiveWheel(index,-1)}}>▲</button>
            <span><small>{upper}</small><b>{digit}</b><small>{lower}</small></span>
            <button type="button" aria-label={`第 ${index+1} 位向下拨动`} onClick={event=>{event.stopPropagation();rotateArchiveWheel(index,1)}}>▼</button>
          </div>;
        })}
      </div>}
    </div>
  </section>;
  const stepCharacterSheet=(delta:number)=>setCharacterSheetPage(page=>Math.max(0,Math.min(characterSheetPages.length-1,page+delta)));
  const startCharacterSheetSwipe=(event:PointerEvent<HTMLDivElement>)=>{characterSheetSwipe.current={startX:event.clientX,active:true};setCharacterSheetDrag(0);setCharacterSheetDragging(true);event.currentTarget.setPointerCapture(event.pointerId)};
  const moveCharacterSheetSwipe=(event:PointerEvent<HTMLDivElement>)=>{if(!characterSheetSwipe.current.active)return;setCharacterSheetDrag(Math.max(-220,Math.min(220,event.clientX-characterSheetSwipe.current.startX)))};
  const endCharacterSheetSwipe=(event:PointerEvent<HTMLDivElement>)=>{if(!characterSheetSwipe.current.active)return;const delta=event.clientX-characterSheetSwipe.current.startX;characterSheetSwipe.current.active=false;if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);if(Math.abs(delta)>48)stepCharacterSheet(delta<0?1:-1);setCharacterSheetDrag(0);setCharacterSheetDragging(false)};
  const cancelCharacterSheetSwipe=()=>{characterSheetSwipe.current.active=false;setCharacterSheetDrag(0);setCharacterSheetDragging(false)};
  const beginOpeningCinematic=()=>{
    setCinematicLineIndex(0);
    setCinematicText("");
    setOpeningCinematic(true);
    // Mount the cinematic before removing the guide. This prevents the already
    // prepared dialogue layer from flashing through (or becoming clickable)
    // during the GO transition.
    window.requestAnimationFrame(()=>setPrologueIntro(null));
    if(bgmAudio.current){bgmAudio.current.pause();bgmAudio.current.currentTime=0;}
  };
  const finishOpeningCinematic=()=>setOpeningCinematic(false);

  const cinematicLines=[
    "夜已经很深了，工作室里只剩下设备运转的微光。",
    "其他人已经离开，白天没有说完的话还留在桌面上。",
    "你和伊语收拾好最后一份文件，准备下班。"
  ];

  useEffect(()=>{
    if(!openingCinematic)return;
    const line=cinematicLines[cinematicLineIndex];
    if(!line){
      const finishTimer=window.setTimeout(finishOpeningCinematic,700);
      return()=>window.clearTimeout(finishTimer);
    }
    if(cinematicText.length<line.length){
      const typeTimer=window.setTimeout(()=>setCinematicText(line.slice(0,cinematicText.length+1)),72);
      return()=>window.clearTimeout(typeTimer);
    }
  },[openingCinematic,cinematicLineIndex,cinematicText]);

  useEffect(()=>{
    const closeOnEscape=(event:KeyboardEvent)=>{
      if(event.key!=="Escape")return;
      if(storyboardOpen)closeStoryboardInvestigation();
      else if(computerOpen)closeComputerInvestigation();
      else if(investigationItem)closeInvestigationItem();
      else if(prologueIntro!==null)beginOpeningCinematic();
      else if(openingCinematic)setOpeningCinematic(false);
      else if(restartConfirmOpen)setRestartConfirmOpen(false);
      else if(sceneOnly)restoreScene();
      else if(historyOpen)setHistoryOpen(false);
      else if(started)setPauseOpen(open=>{if(!open)(document.activeElement as HTMLElement|null)?.blur();return !open});
      else if(worldCharacter)closeWorldChat();
      else if(panel==="世界"&&worldLabMode!=="index")setWorldLabMode(worldLabMode==="yuqiu-workstation"?"puzzles":"index");
      else if(cropOpen)setCropOpen(false);
      else if(profileOpen)setProfileOpen(false);
      else if(selectedCast)closeCastDetails();
      else if(openChapter)setOpenChapter(null);
      else if(panel)setPanel(null);
    };
    window.addEventListener("keydown",closeOnEscape);
    return()=>window.removeEventListener("keydown",closeOnEscape);
  },[storyboardOpen,computerOpen,investigationItem,prologueIntro,openingCinematic,restartConfirmOpen,sceneOnly,historyOpen,started,worldCharacter,worldFromFolio,worldFromHome,memberFromHome,worldLabMode,cropOpen,profileOpen,selectedCast,openChapter,panel]);

  useEffect(()=>{
    if(!worldCharacter)return;
    const log=worldLog.current;
    if(log)log.scrollTo({top:log.scrollHeight,behavior:"smooth"});
  },[worldMessages,worldThinking,worldCharacter]);

  useEffect(()=>{
    setDialogueSentenceIndex(0);
    setDialogueTypedText("");
  },[dialogue.length,currentDialogueText]);

  useEffect(()=>{
    if(!sceneTransitionEnabled)return;
    setDialogueSentenceIndex(0);
    setDialogueTypedText("");
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      setSceneTransition({key:sceneTransitionKey,phase:"ready"});
      return;
    }
    setSceneTransition({key:sceneTransitionKey,phase:"black"});
    const reveal=window.setTimeout(()=>setSceneTransition({key:sceneTransitionKey,phase:"reveal"}),260);
    const arrive=window.setTimeout(()=>setSceneTransition({key:sceneTransitionKey,phase:"arrive"}),950);
    const ready=window.setTimeout(()=>setSceneTransition({key:sceneTransitionKey,phase:"ready"}),1650);
    return()=>{window.clearTimeout(reveal);window.clearTimeout(arrive);window.clearTimeout(ready)};
  },[sceneTransitionEnabled,sceneTransitionKey]);

  useEffect(()=>{
    if(sceneTransitionPhase!=="ready"||pauseOpen||historyOpen||sceneOnly||investigationDetailOpen||dialogueTypedText.length>=currentDialogueSentence.length)return;
    const timer=window.setTimeout(()=>setDialogueTypedText(currentDialogueSentence.slice(0,dialogueTypedText.length+1)),34);
    return()=>window.clearTimeout(timer);
  },[currentDialogueSentence,dialogueTypedText,sceneTransitionPhase,pauseOpen,historyOpen,sceneOnly,investigationDetailOpen]);

  useEffect(()=>{
    try{
      const raw=window.localStorage.getItem("dreaming-now:story-save");
      if(!raw)return;
      const save=JSON.parse(raw) as {version?:number;node?:string;completedNodes?:string[];dialogue?:DialogueLine[];scene01State?:Scene01State;dormConvenience?:DormConvenienceState;nextDay?:NextDayState;storyPoseKey?:StoryPoseKey};
      const resetBuggedDeparture=(save.version??0)<3&&(!save.node||save.node==="00-1");
      if(save.node)setSavedGameNode(save.node);
      if(Array.isArray(save.completedNodes))setCompletedGameNodes(save.completedNodes);
      if(!resetBuggedDeparture&&Array.isArray(save.dialogue)&&save.dialogue.length)setDialogue(save.dialogue);
      if(!resetBuggedDeparture&&save.scene01State)setScene01State(save.scene01State);
      if(!resetBuggedDeparture&&save.dormConvenience)setDormConvenienceState(save.dormConvenience);
      if(!resetBuggedDeparture&&save.nextDay)setNextDayState(save.nextDay);
      if(!resetBuggedDeparture&&save.storyPoseKey)setStoryPoseKey(save.storyPoseKey);
    }catch{/* 损坏的本地存档不会阻止游戏启动。 */}
  },[]);

  useEffect(()=>{
    try{
      const raw=window.localStorage.getItem("dreaming-now:settings");
      if(!raw)return;
      const settings=JSON.parse(raw) as {bgmVolume?:number;uiVolume?:number;volume?:number;aspect?:"16:9"|"21:9"|"fill"};
      if(typeof settings.bgmVolume==="number")setBgmVolume(settings.bgmVolume);
      else if(typeof settings.volume==="number")setBgmVolume(settings.volume);
      if(typeof settings.uiVolume==="number")setUiVolume(settings.uiVolume);
      if(settings.aspect)setGameAspect(settings.aspect);
    }catch{/* 使用默认设置。 */}
  },[]);

  useEffect(()=>{
    window.localStorage.setItem("dreaming-now:settings",JSON.stringify({bgmVolume,uiVolume,aspect:gameAspect}));
  },[bgmVolume,uiVolume,gameAspect]);

  useEffect(()=>{
    if(bgmAudio.current)bgmAudio.current.volume=bgmVolume/100;
  },[bgmVolume]);

  useEffect(()=>{
    const startMenuMusic=()=>{
      const audio=bgmAudio.current;
      if(!audio||started||openingCinematic||!audio.paused)return;
      audio.volume=bgmVolume/100;
      void audio.play().catch(()=>{});
    };
    window.addEventListener("pointerdown",startMenuMusic,{once:true});
    return()=>window.removeEventListener("pointerdown",startMenuMusic);
  },[started,openingCinematic,bgmVolume]);

  useEffect(()=>{
    if(started||openingCinematic)return;
    const audio=bgmAudio.current;
    if(!audio)return;
    audio.currentTime=0;
    void audio.play().catch(()=>{});
  },[started,openingCinematic]);

  useEffect(()=>{
    if(started){setMenuEntering(false);return;}
    setMenuEntering(true);
    const timer=window.setTimeout(()=>setMenuEntering(false),1250);
    return()=>window.clearTimeout(timer);
  },[started]);

  useEffect(()=>{
    const playClick=(event:MouseEvent)=>{
      if(!(event.target as HTMLElement).closest("button")||uiVolume<=0)return;
      const AudioContextClass=window.AudioContext||(window as typeof window&{webkitAudioContext:typeof AudioContext}).webkitAudioContext;
      if(!AudioContextClass)return;
      const context=new AudioContextClass();
      const oscillator=context.createOscillator();
      const gain=context.createGain();
      const isFile=(event.target as HTMLElement).closest(".folio-index,.folio-turn,.draft-ideas");
      oscillator.type="sine";oscillator.frequency.setValueAtTime(isFile?420:620,context.currentTime);oscillator.frequency.exponentialRampToValueAtTime(isFile?270:460,context.currentTime+.045);
      gain.gain.setValueAtTime(Math.max(.0001,uiVolume/100*.035),context.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+.055);
      oscillator.connect(gain);gain.connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+.06);
      oscillator.addEventListener("ended",()=>context.close());
    };
    document.addEventListener("click",playClick);
    return()=>document.removeEventListener("click",playClick);
  },[uiVolume]);

  const prologueLines=[
    "这不是一场由固定选项推动的故事。你将用自己的语言自由对话，在影像互动中探索、解谜，并亲手改变剧情的走向。",
    "你将成为韩悠米——一间独立游戏工作室的主理人。",
    "你不必选择固定台词，可以直接输入任何想说的话。",
    "每个角色拥有独立的性格与记忆，也会理解你的意图和态度。",
    "关键话语与行动会点亮故事节点，并让剧情走向不同的分支。",
    "今晚，工作室里只剩下你、伊语，以及一个朋友的请求。",
    "你准备好开始探索新世界了吗？"
  ];

  const chooseAvatar=(event:ChangeEvent<HTMLInputElement>)=>{
    const file=event.target.files?.[0];
    if(!file)return;
    setAvatar(URL.createObjectURL(file));
    setCrop({x:50,y:50,zoom:1});
    setCropBox({x:7,y:7,size:86});
    setCropOpen(true);
  };
  const startAvatarDrag=(event:PointerEvent<HTMLDivElement>)=>{
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current={pointerX:event.clientX,pointerY:event.clientY,cropX:crop.x,cropY:crop.y};
    event.currentTarget.classList.add("dragging");
  };
  const moveAvatar=(event:PointerEvent<HTMLDivElement>)=>{
    if(!event.currentTarget.hasPointerCapture(event.pointerId))return;
    const dx=(event.clientX-dragStart.current.pointerX)/1.9;
    const dy=(event.clientY-dragStart.current.pointerY)/1.9;
    const limit=Math.max(0,(crop.zoom-1)*36);
    setCrop({...crop,x:Math.max(50-limit,Math.min(50+limit,dragStart.current.cropX-dx)),y:Math.max(50-limit,Math.min(50+limit,dragStart.current.cropY-dy))});
  };
  const stopAvatarDrag=(event:PointerEvent<HTMLDivElement>)=>{
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
    event.currentTarget.classList.remove("dragging");
  };
  const startBoxDrag=(event:PointerEvent<HTMLElement>,mode:"move"|"nw"|"ne"|"sw"|"se")=>{
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    boxDrag.current={mode,pointerX:event.clientX,pointerY:event.clientY,...cropBox};
  };
  const moveBox=(event:PointerEvent<HTMLElement>)=>{
    if(!event.currentTarget.hasPointerCapture(event.pointerId))return;
    event.stopPropagation();
    const dx=(event.clientX-boxDrag.current.pointerX)/2.3;
    const dy=(event.clientY-boxDrag.current.pointerY)/2.3;
    if(boxDrag.current.mode!=="move"){
      const start=boxDrag.current;
      const fromLeft=start.mode.includes("w");
      const fromTop=start.mode.includes("n");
      const rawDelta=Math.max(fromLeft?-dx:dx,fromTop?-dy:dy);
      const oppositeX=fromLeft?start.x+start.size:start.x;
      const oppositeY=fromTop?start.y+start.size:start.y;
      const maxSize=Math.min(fromLeft?oppositeX:100-oppositeX,fromTop?oppositeY:100-oppositeY);
      const size=Math.max(25,Math.min(maxSize,start.size+rawDelta));
      setCropBox({x:fromLeft?oppositeX-size:oppositeX,y:fromTop?oppositeY-size:oppositeY,size});
    }else{
      setCropBox({...cropBox,x:Math.max(0,Math.min(100-boxDrag.current.size,boxDrag.current.x+dx)),y:Math.max(0,Math.min(100-boxDrag.current.size,boxDrag.current.y+dy))});
    }
  };
  const saveCrop=()=>{
    setCrop({x:cropBox.x+cropBox.size/2,y:cropBox.y+cropBox.size/2,zoom:Math.max(1,86/cropBox.size)});
    setCropOpen(false);
  };

  const enterGame=(node="00-1")=>{
    setSceneEntrance(count=>count+1);
    const nextCompleted=node!=="00-1"&&!completedGameNodes.includes("00-1")?[...completedGameNodes,"00-1"]:completedGameNodes;
    if(nextCompleted!==completedGameNodes)setCompletedGameNodes(nextCompleted);
    setGameNode(node);
    if(node==="00-1"&&!savedGameNode){setScene01State(scene01InitialState);setDialogue([{speaker:"伊语",text:scene01Opening}])}
    setOpenChapter(null);
    setPanel(null);
    setStarted(true);
    setPauseOpen(false);
    setOpeningCinematic(false);
    setCinematicLineIndex(0);
    setCinematicText("");
    if(bgmAudio.current){bgmAudio.current.pause();bgmAudio.current.currentTime=0;bgmAudio.current.volume=bgmVolume/100;void bgmAudio.current.play().catch(()=>{});}
    // Continuing a save or reopening an unlocked node resumes the scene itself.
    // The guide and "夜已经很深了" cinematic belong exclusively to startNewGame().
    setPrologueIntro(null);
  };
  const startNewGame=()=>{
    setSceneEntrance(count=>count+1);
    window.localStorage.removeItem("dreaming-now:story-save");
    setSavedGameNode(null);
    setCompletedGameNodes([]);
    setScene01State(scene01InitialState);
    setDormConvenienceState(null);
    setNextDayState(null);
    setDialogue([{speaker:"伊语",text:scene01Opening}]);
    setDialogueInput("");
    setDialogueSentenceIndex(0);
    setDialogueTypedText("");
    setYiyuEmotion("calm");
    setYiyuThinking(false);
    setGameNode("00-1");
    setOpenChapter(null);
    setPanel(null);
    setPauseOpen(false);
    setOpeningCinematic(false);
    setCinematicLineIndex(0);
    setCinematicText("");
    setPrologueIntro(0);
    setStarted(true);
    if(bgmAudio.current){bgmAudio.current.pause();bgmAudio.current.currentTime=0;bgmAudio.current.volume=bgmVolume/100;void bgmAudio.current.play().catch(()=>{});}
  };
  const saveStory=()=>{
    const save={version:3,node:gameNode,completedNodes:completedGameNodes,dialogue,scene01State,dormConvenience:dormConvenienceState??undefined,nextDay:nextDayState??undefined,storyPoseKey,updatedAt:new Date().toISOString()};
    window.localStorage.setItem("dreaming-now:story-save",JSON.stringify(save));
    setSavedGameNode(gameNode);
    setSaveNotice("剧情已保存");
    window.setTimeout(()=>setSaveNotice(""),1800);
  };
  const recommendations=nextDay?.canInput?nextDay.recommendations:dormConvenience?.canInput?dormConvenience.recommendations:scene02ChatAvailable?scene02Recommendations(workstationState):scene01Recommendations(scene01State,currentSpeaker);
  const sendDialogue=()=>{
    const text=dialogueInput.trim();
    const scene02Plan=gameNode==="00-2"?planScene02Reply(text,workstationState):null;
    if(!text||yiyuThinking||(gameNode==="00-2"&&!scene02Plan))return;
    if(dormConvenienceState&&dormConvenience?.canInput){
      const reply=advanceDormConvenience(text,dormConvenienceState);if(!reply)return;
      setDialogue(lines=>[...lines,{speaker:"你",text},{speaker:reply.line.speaker==="韩悠米"?"你":reply.line.speaker,text:reply.line.text}]);
      setDormConvenienceState(reply.state);setGameNode(dormConvenienceView(reply.state).scene==="convenience_store"?"00-4":"00-3");
      setDialogueInput("");setYiyuEmotion(reply.line.emotion);if(reply.line.poseKey)setStoryPoseKey(reply.line.poseKey as StoryPoseKey);return;
    }
    if(nextDayState&&nextDay?.canInput){
      const reply=advanceNextDay(text,nextDayState);if(!reply)return;
      setDialogue(lines=>[...lines,{speaker:"你",text},{speaker:reply.line.speaker==="韩悠米"?"你":reply.line.speaker,text:reply.line.text}]);
      setNextDayState(reply.state);setGameNode(reply.state.scene==="street"?"00-6":reply.state.scene==="steakhouse"||reply.state.scene==="venue_entrance"?"00-7":"00-5");
      setDialogueInput("");setYiyuEmotion(reply.line.emotion);if(reply.line.poseKey)setStoryPoseKey(reply.line.poseKey as StoryPoseKey);return;
    }
    setDialogue(lines=>[...lines,{speaker:"你",text}]);
    setDialogueInput("");
    setYiyuThinking(true);
    const responseDelay=scene02Plan?0:2000+Math.round(Math.random()*1000);
    window.setTimeout(()=>{
      void (async()=>{
        try{
          if(scene02Plan){
            let responseText=scene02Plan.scriptedReply;
            let responseAction:string|undefined;
            try{
              const response=await fetch("/api/yiyu",{
                method:"POST",
                headers:{"content-type":"application/json"},
                body:JSON.stringify({
                  character:"伊语",
                  mode:"story_scene",
                  message:text,
                  history:[...dialogue,{speaker:"你",text}].slice(-8),
                  story:{
                    scriptedReply:scene02Plan.scriptedReply,
                    directorBrief:scene02Plan.directorBrief,
                    sceneId:workstationState.phase==="dormitory"?"00-2-dormitory":"00-2-workstation",
                    sceneTitle:workstationState.phase==="dormitory"?"宿舍楼下":"余秋的工位",
                    sceneGoal:workstationState.phase==="dormitory"?"等待余秋下楼接回盒子；自然回应玩家，但不创造尚未发生的剧情事件":"在余秋工位继续调查；自然回应玩家，但不替玩家发现物品或改变调查状态",
                    location:workstationState.phase==="dormitory"?"深夜的宿舍楼下":"深夜的游戏工作室，余秋的 06 号工位",
                    time:"深夜",
                    knownFacts:scene02Plan.knownFacts
                  }
                })
              });
              if(response.ok){
                const data=await response.json() as {reply?:{dialogue?:string;action?:string;emotion?:YiyuEmotion}};
                if(data.reply?.dialogue?.trim())responseText=data.reply.dialogue.trim();
                if(data.reply?.action?.trim())responseAction=data.reply.action.trim();
                if(data.reply?.emotion)setYiyuEmotion(data.reply.emotion);
              }
            }catch{}
            setDialogue(lines=>[...lines,{speaker:"伊语",text:responseText,action:responseAction}]);
            return;
          }
          const storyReply=gameNode.startsWith("00-")?advanceScene01(text,scene01State):null;
          const fallbackReply=createYiyuFallbackReply(text);
          setYiyuEmotion(storyReply?.emotion??fallbackReply.emotion);
          if(storyReply){
            let responseText=storyReply.text;
            let responseAction:string|undefined;
            if(storyReply.speaker==="伊语"){
              try{
                const response=await fetch("/api/yiyu",{
                  method:"POST",
                  headers:{"content-type":"application/json"},
                  body:JSON.stringify({
                    character:"伊语",
                    mode:"story_scene",
                    message:text,
                    history:[...dialogue,{speaker:"你",text}].slice(-8),
                    story:{
                      scriptedReply:storyReply.text,
                      directorBrief:storyReply.directorBrief,
                      sceneId:gameNode,
                      sceneTitle:"00章 第一幕",
                      sceneGoal:"维持当前剧情结果，同时让伊语依据玩家原话自由表达",
                      location:"深夜的游戏工作室",
                      time:"深夜",
                      knownFacts:[`当前节点：${gameNode}`]
                    }
                  })
                });
                if(response.ok){
                  const data=await response.json() as {reply?:{dialogue?:string;action?:string}};
                  if(data.reply?.dialogue?.trim()){
                    responseText=data.reply.dialogue.trim();
                    if(data.reply.action?.trim())responseAction=data.reply.action.trim();
                  }
                }
              }catch{}
            }
            setScene01State(storyReply.state);
            if(storyReply.node){setGameNode(storyReply.node);setCompletedGameNodes(nodes=>nodes.includes("00-1")?nodes:[...nodes,"00-1"])}
            setDialogue(lines=>[...lines,{speaker:storyReply.speaker,text:responseText,action:responseAction}]);
          }else setDialogue(lines=>[...lines,{speaker:"伊语",text:fallbackReply.dialogue}]);
        }finally{
          setYiyuThinking(false);
        }
      })();
    },responseDelay);
  };
  const sendWorldDialogue=async()=>{
    const text=worldInput.trim();
    if(!text||worldThinking)return;
    const previous=worldMessages;
    const activeCharacter=worldCharacter==="高扬"?"高扬":"伊语";
    setWorldMessages(lines=>[...lines,{speaker:"韩悠米",text}]);
    setWorldInput("");setWorldThinking(true);setWorldSource("QWEN3.6 27B / THINKING");
    setWorldError(null);
    try{
      const response=await fetch("/api/yiyu",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({character:activeCharacter,message:text,history:previous})});
      if(!response.ok)throw new Error("OLLAMA_UNAVAILABLE");
      const data=await response.json() as {reply?:ReturnType<typeof parseYiyuReply>};
      const reply=data.reply;
      if(!reply)throw new Error("INVALID_REPLY");
      setYiyuEmotion(reply.emotion);
      setWorldMessages(lines=>[...lines,{speaker:activeCharacter,text:reply.dialogue}]);
      setWorldSource("QWEN3.6 27B BALANCED / LOCAL");
    }catch(error){
      setWorldSource("MODEL ERROR / LOCAL");
      setWorldError(error instanceof Error&&error.message==="INVALID_REPLY"?"Qwen 返回格式异常，本轮没有生成角色回复。":"无法连接本地 Qwen，请确认 Ollama 正在运行。");
    }finally{setWorldThinking(false)}
  };
  const resetWorldDialogue=()=>{
    const activeCharacter=worldCharacter==="高扬"?"高扬":"伊语";
    setWorldMessages([{speaker:activeCharacter,text:activeCharacter==="高扬"?"可以，重新开始。你想先聊工作室，还是聊点不需要解决的问题？":"重新来过也行。你这次想从哪里开始了解我？"}]);
    setWorldInput("");setWorldThinking(false);setYiyuEmotion("calm");setWorldSource("QWEN3.6 27B BALANCED / LOCAL");setWorldError(null);
  };
  const startVoice=()=>{
    const voiceWindow=window as unknown as {SpeechRecognition?:new()=>{lang:string;interimResults:boolean;start:()=>void;onresult:(event:{results:ArrayLike<{0:{transcript:string}}>})=>void;onend:()=>void;onerror:()=>void};webkitSpeechRecognition?:new()=>{lang:string;interimResults:boolean;start:()=>void;onresult:(event:{results:ArrayLike<{0:{transcript:string}}>})=>void;onend:()=>void;onerror:()=>void}};
    const Recognition=voiceWindow.SpeechRecognition??voiceWindow.webkitSpeechRecognition;
    if(!Recognition){setDialogueInput("当前浏览器不支持语音输入，请使用键盘输入。");return;}
    const recognition=new Recognition();
    recognition.lang="zh-CN";recognition.interimResults=false;setListening(true);
    recognition.onresult=event=>setDialogueInput(event.results[0][0].transcript);
    recognition.onend=()=>setListening(false);recognition.onerror=()=>setListening(false);recognognitionStart(recognition);
  };
  const recognognitionStart=(recognition:{start:()=>void})=>recognition.start();

  const activeWorldName=worldCharacter==="高扬"?"高扬":"伊语";
  const activeWorldMeta=activeWorldName==="高扬"
    ?{image:uiPortraits.高扬,roman:"GAOYANG / GAME DESIGN",relation:"核心成员 / 伙伴",version:"高扬 PE v0.1",placeholder:"直接和高扬说话，测试她的理科思维、团队关怀与家庭边界……"}
    :{image:uiPortraits.伊语,roman:"YIYU / ART DIRECTOR",relation:"恋人 / 同居中",version:"伊语 PE v0.2",placeholder:"直接和伊语说话，用来测试人物性格、记忆和边界……"};
  const openWorldChat=(name:string)=>{
    if(name!=="伊语"&&name!=="高扬")return;
    setWorldCharacter(name);setWorldInput("");setWorldError(null);setYiyuEmotion("calm");setWorldSource("QWEN3.6 27B BALANCED / LOCAL");
    setWorldMessages([{speaker:name,text:name==="高扬"?"你来了。先说好，今天如果只是想闲聊，我不会擅自给你做问题拆解。":"终于肯来找我了？今天想测试哪一部分——工作时的我，还是只有你能看见的那种？"}]);
  };
  return <main className={`manga-shell night-manuscript ${menuEntering?"menu-enter":""}`}>
    <audio ref={bgmAudio} src="/assets/audio/neon-drafts-after-midnight-2.mp3" loop preload="auto"/>
    <section className="night-home" aria-label="主菜单" inert={!!panel||started||profileOpen||cropOpen||restartConfirmOpen}>
      <div className="night-home-art" aria-hidden="true"/>
      <header className="night-masthead"><span>SYSTEM / MAIN MENU</span><span>BUILD 0.1.7　● 50　◇ 50</span><button onClick={()=>setProfileOpen(true)} aria-label="打开玩家信息"><img src={avatar} alt=""/>winterryang</button></header>
      <div className="home-command-column">
      <div className="night-home-copy">
        <small className="night-eyebrow">YOMI GAME STUDIO PRESENTS</small>
        <h1>DREAMING<br/><em>NOW</em></h1>
        <p className="night-english">把我写成主角</p>

      </div>
      <HomeLaunch saved={!!savedGameNode} members={castMembers} portraits={uiPortraits} cardPortraits={homeCardPortraits} active={!panel&&!started&&!profileOpen&&!cropOpen&&!restartConfirmOpen}
        onPlay={()=>savedGameNode?enterGame(savedGameNode):startNewGame()} onNew={()=>setRestartConfirmOpen(true)}
        onMember={name=>{setMemberFromHome(true);setCastIndex(castMembers.findIndex(member=>member.name===name));setSelectedLook(0);setSelectedCast(name);setPanel("人物")}}
        onAllMembers={()=>{setMemberFromHome(false);setPanel("人物")}}
        onChat={name=>{setWorldFromHome(true);setWorldFromFolio(false);setPanel("世界");setWorldLabMode("characters");openWorldChat(name)}}/>
      </div>
      <footer className="night-home-footer"><nav aria-label="游戏导航">{nav.filter(item=>item!=="人物"&&item!=="设置").map(item=><button key={item} onClick={()=>{setPanel(item);if(item==="世界"){setWorldLabMode("index");setWorldCharacter(null)}}}>{item}</button>)}</nav><nav className="night-utilities" aria-label="系统与制作信息"><button onClick={()=>setPanel("设置")}>设置</button><button onClick={()=>setPanel("信息")}>INFO</button><button onClick={()=>setPanel("作者")}>CREDIT</button></nav><small>SCENE / 00　23:47 · THE GAME STUDIO</small></footer>
    </section>

    {restartConfirmOpen&&<div className="modal-layer" role="dialog" aria-modal="true" aria-label="重新开始故事"><section className="file-modal night-confirm"><small>A NEW FIRST LINE</small><h2>重新翻开故事？</h2><p>这会清除当前剧情书签，并从序章重新开始。人物衣装与声音设置不受影响。</p><nav><button autoFocus onClick={()=>setRestartConfirmOpen(false)}>保留书签</button><button onClick={()=>{setRestartConfirmOpen(false);startNewGame()}}>从序章开始</button></nav></section></div>}
    {panel==="故事线"&&<div className="modal-layer" inert={!!openChapter}><section className="night-chapters">
      <header><div><small>STORY / ROUTE ARCHIVE</small><h2>故事线</h2></div><button onClick={()=>setPanel(null)} aria-label="关闭故事目录">×</button></header>
      <div className="night-chapter-layout"><aside><span>00</span><h3>未关闭的电脑</h3><p>沿着关键节点，查看已经发生与尚未解锁的章节。</p><small>序章 · 当前开放</small></aside>
      <nav aria-label="章节列表">{storyChapters.map(chapter=><button key={chapter.no} disabled={chapter.status==="LOCKED"} onClick={()=>setOpenChapter(chapter.no)}><small>{chapter.no}</small><span><b>{chapter.title}</b><i>{chapter.sub}</i></span><em>{chapter.status==="LOCKED"?"LOCKED":"PLAYING"}</em></button>)}</nav></div>
      <footer>STORY / ROUTE ARCHIVE<span>Esc 返回</span></footer>
    </section></div>}
    {panel==="故事线"&&openChapter&&<StoryRouteMap state={scene01State} node={savedGameNode??gameNode} completed={completedGameNodes} onBack={()=>setOpenChapter(null)} onResume={()=>enterGame(savedGameNode??gameNode)}/>}
    {panel==="人物"&&<div className="modal-layer" inert={!!selectedCast}><section className="night-cast">
      <header><div><small>CAST / MEMBER ARCHIVE</small><h2>工作室成员</h2></div><button onClick={()=>setPanel(null)} aria-label="关闭人物档案">×</button></header>
      <CastFolio members={castMembers} portraits={castPortraits} index={castIndex} onSelect={setCastIndex} onOpen={name=>{setSelectedLook(0);setSelectedCast(name)}} onChat={name=>{setWorldFromFolio(true);setPanel("世界");setWorldLabMode("characters");openWorldChat(name)}}/>
      <footer>选择姓名查看人物 · 打开档案浏览衣装<span>Esc 返回</span></footer>
    </section></div>}
    {panel==="人物"&&selectedCast&&<div className="cast-detail"><section>
      <button className="cast-back" onClick={closeCastDetails}>{memberFromHome?"← 返回主菜单":"← 返回成员卡组"}</button><button className="close" onClick={closeCastDetails}>×</button>
      <div className="cast-hero" style={{backgroundImage:`url(${activeLooks[selectedLook].background})`}}>
        {activeLooks[selectedLook].kind==="sheet"?<div className="sheet-crop" style={{backgroundImage:`url(${activeLooks[selectedLook].image})`}} aria-label={`${activeCast.name}${activeLooks[selectedLook].name}完整立绘`}/>:<img className={selectedCast==="夏澄"&&selectedLook===3?"xiacheng-look-shrink":selectedCast==="夏澄"&&selectedLook===4?"xiacheng-look-enlarge":""} src={activeLooks[selectedLook].image} alt={`${activeCast.name}${activeLooks[selectedLook].name}完整立绘`}/>}<div className="look-name"><strong>{activeCast.name}</strong><small>{activeCast.roman} · LOOK {String(selectedLook+1).padStart(2,"0")} · {activeLooks[selectedLook].name}</small></div>
      </div>
      <article className="cast-bio"><div className="cast-bio-intro"><figure className="cast-id-card"><img src={castPortraits[activeCast.name]} alt={`${activeCast.name}校服证件照`}/><figcaption>PHOTO ID · {activeCast.member}</figcaption></figure><div className="cast-id-copy"><small>MEMBER {activeCast.member} / DISCOVERED</small><h2>{activeCast.name}</h2><h3>{activeCast.role}</h3><p>{activeCast.bio}</p></div></div><dl><div><dt>关系</dt><dd>{selectedCast==="余秋"?"重要的朋友":"工作室核心成员"}</dd></div><div><dt>当前信赖</dt><dd>{selectedCast==="夏澄"?"--":"18%"}</dd></div><div><dt>已发现线索</dt><dd>{selectedCast==="夏澄"?"00 / 12":"02 / 12"}</dd></div></dl>
        <div className="lookbook"><header><b>妆造图鉴</b><span>{String(activeLooks.length).padStart(2,"0")} / {String(activeLooks.length).padStart(2,"0")} 已发现 · 点击切换</span></header>{activeLooks.map((look,index)=><button key={look.name} className={`look unlocked ${selectedLook===index?"selected":""}`} onClick={()=>setSelectedLook(index)} aria-label={`选择${look.name}`}><span className={look.kind==="sheet"?"sheet-thumb":""} style={{backgroundImage:look.kind==="sheet"?`url(${look.image})`:`url(${look.background})`}}>{look.kind!=="sheet"&&<img src={look.image} alt=""/>}</span><i>{look.name}</i></button>)}</div>
      </article>
    </section></div>}
    {panel==="世界"&&<div className="modal-layer world-layer" inert={!!worldCharacter}><section className={`world-screen world-mode-${worldLabMode}`}>
      <header>{worldLabMode!=="index"&&<button className="world-back" onClick={()=>setWorldLabMode(worldLabMode==="yuqiu-workstation"?"puzzles":"index")}>← 返回</button>}<div><small>{worldLabMode==="characters"?"WORLD / CHARACTER LINK":worldLabMode==="puzzles"?"WORLD / PUZZLE ARCHIVE":worldLabMode==="yuqiu-workstation"?"PUZZLE / WORKSTATION 06":"WORLD / LAB DIRECTORY"}</small><h2>{worldLabMode==="characters"?"人物绘画实验室":worldLabMode==="puzzles"?"解谜实验":worldLabMode==="yuqiu-workstation"?"余秋的工位":"世界实验目录"}</h2></div><button className="close" onClick={()=>setPanel(null)}>×</button></header>
      {worldLabMode==="index"&&<div className="world-lab-index">
        <div className="world-lab-heading"><small>SELECT LAB / 选择实验类型</small><h3>进入世界数据库</h3><p>人物与场景使用不同的实验入口，已发现内容会随剧情进度逐步增加。</p></div>
        <button className="world-lab-card character-lab" onClick={()=>setWorldLabMode("characters")}><span>01</span><div><small>CHARACTER / DIALOGUE</small><b>人物绘画实验</b><p>选择工作室成员，查看人物形象并进入专属会话测试。</p></div><i>ENTER　↗</i></button>
        <button className="world-lab-card puzzle-lab" onClick={()=>setWorldLabMode("puzzles")}><span>02</span><div><small>SCENE / INVESTIGATION</small><b>解谜实验</b><p>进入已经发现的调查场景，测试物品高亮、查看与线索交互。</p></div><i>01 SCENE　↗</i></button>
      </div>}
      {worldLabMode==="characters"&&<div className="night-people">
        <header><small>WORLD / CHARACTER LINK</small><h3>人物绘画实验</h3><p>选择工作室成员，查看人物形象并进入专属会话测试。</p></header>
        <div className="night-people-list">{worldHotspots.map((character,index)=><button disabled={!character.available} key={character.name} onClick={()=>openWorldChat(character.name)} aria-label={character.available?`与${character.name}交谈`:`${character.name}暂未开放`}>
          <span className={`night-person-image ${uiPortraits[character.name]?"has-vignette":""}`}><img src={uiPortraits[character.name]??castMembers.find(member=>member.name===character.name)?.image} alt={character.name}/></span>
          <span className="night-person-copy"><small>0{index+1}</small><b>{character.name}</b><i>{character.available?"开始交谈 ↗":"暂未开放"}</i></span>
        </button>)}</div>
      </div>}
      {worldLabMode==="puzzles"&&<div className="puzzle-library">
        <header><small>AVAILABLE SCENES / 01</small><h3>选择解谜界面</h3><p>当前仅开放余秋的 06 号工位，其他场景将在剧情推进后同步。</p></header>
        <button className="puzzle-scene-card" onClick={()=>setWorldLabMode("yuqiu-workstation")}><img src="/assets/art/backgrounds/scene-00-yuqiu-workstation-front.png" alt="余秋的工位解谜场景"/><span><small>00-2 / WORKSTATION 06</small><b>余秋的工位</b><p>调查桌面与电脑，寻找被留下的线索。</p><i>进入实验　↗</i></span></button>
        <div className="puzzle-locked-card"><span>02</span><b>未发现的场景</b><small>LOCKED BY STORY PROGRESS</small></div>
      </div>}
      {worldLabMode==="yuqiu-workstation"&&<div className="world-puzzle-stage">
        <img src="/assets/art/backgrounds/scene-00-yuqiu-workstation-front.png" alt="余秋的工位正视图"/>
        <div className="workstation-investigation">
          <img className="workstation-glasses-prop" src="/assets/art/props/yuqiu-womens-photochromic-glasses-cutout.png" alt="" aria-hidden="true"/>
          <img className="workstation-eraser-prop" src="/assets/art/props/yuqiu-used-sakura-eraser-cutout.png" alt="" aria-hidden="true"/>
          <button className="computer-screen-hotspot" onClick={openComputerInvestigation} aria-label="查看余秋电脑的锁屏"/>
          <button className="storyboard-hotspot" onClick={openStoryboardInvestigation} aria-label="查看余秋绘制的分镜画稿"/>
          {workstationObjects.map(item=><button key={item.id} className={`object-hotspot object-hotspot--${item.className}`} onClick={()=>openInvestigationItem(item.id)} aria-label={`调查${item.label}`}/>) }
          <aside><small>PUZZLE LAB / 06</small><b>余秋的工位</b><p>移动鼠标寻找可调查的物品。</p></aside>
          {investigationNarration&&!investigationDetailOpen&&<div className="investigation-narration" role="status" aria-live="polite"><small>旁白 / INVESTIGATION</small><p><b>{investigationNarration.label}</b>　{investigationNarration.detail}</p></div>}
        </div>
      </div>}
      <footer><span><i/> {worldLabMode==="characters"?"HOVER / 人物识别":worldLabMode==="yuqiu-workstation"?"HOVER / 物品识别":"SELECT / 实验分类"}　<b/> CLICK / 建立连接</span><strong>{worldLabMode==="puzzles"?"PUZZLE DATABASE · 01 AVAILABLE":"DREAMING NOW · WORLD DATABASE"}</strong></footer>
    </section></div>}
    {panel==="世界"&&computerOpen&&<div className="computer-lockscreen-layer" role="dialog" aria-modal="true" aria-label="余秋的 Mac 锁屏" onClick={closeComputerInvestigation}>
      <section className="computer-lockscreen" onClick={event=>event.stopPropagation()}>
        <img src="/assets/art/props/yuqiu-lucy-lockscreen-wallpaper.png" alt="余秋扮演露西的漫展锁屏写真"/>
        <div className="lockscreen-shade" aria-hidden="true"/>
        <header><span>8月18日　星期二</span><b>23:52</b></header>
        <div className="lockscreen-user"><i>余</i><strong>余秋</strong><small>触控 ID 或输入密码</small><span><b/><b/><b/><b/><b/><b/></span></div>
        <div className="investigation-item-caption"><small>调查对象</small><b>电脑屏幕</b></div>
        <footer><span>◐　睡眠</span><span>⌨　输入法</span><span>◉　辅助功能</span></footer>
        <button className="lockscreen-close" onClick={closeComputerInvestigation} aria-label="关闭锁屏查看">×</button>
        <em>ESC　返回解谜实验</em>
      </section>
    </div>}
    {panel==="世界"&&storyboardOpen&&<div className="clue-detail-layer" role="dialog" aria-modal="true" aria-label="余秋的分镜画稿" onClick={closeStoryboardInvestigation}>
      <section className="clue-sheet-view" onClick={event=>event.stopPropagation()}>
        <img src="/assets/art/props/yuqiu-storyboard-bl-4x3.png" alt="余秋未完成的十二格男性亲密关系分镜手绘稿"/>
        <button className="lockscreen-close" onClick={closeStoryboardInvestigation} aria-label="关闭分镜画稿">×</button>
      </section>
    </div>}
    {panel==="世界"&&investigationItem==="crumpled-paper"&&<div className="clue-detail-layer" role="dialog" aria-modal="true" aria-label="余秋的医院检查报告" onClick={closeInvestigationItem}>
      <section className="clue-sheet-view" onClick={event=>event.stopPropagation()}>
        <img src="/assets/art/props/yuqiu-medical-report.png" alt="余秋在江州大学附属第一医院妇产科的易性症评估报告（虚构游戏道具）"/>
        <button className="lockscreen-close" onClick={closeInvestigationItem} aria-label="关闭医院检查报告">×</button>
      </section>
    </div>}
    {panel==="世界"&&investigationItem==="character-charm"&&<div className="clue-detail-layer charm-object-layer" role="dialog" aria-modal="true" aria-label="余秋的角色挂件" onClick={closeInvestigationItem}>
      <section className="charm-object-view" onClick={event=>event.stopPropagation()}>
        <img src="/assets/art/props/yuqiu-bl-character-charm-detail.png" alt="敞襟黑色皮衣造型的成年男性 Q 版角色挂件"/>
      </section>
    </div>}
    {panel==="世界"&&investigationItem==="boxed-figure"&&<div className="clue-detail-layer charm-object-layer boxed-figure-layer" role="dialog" aria-modal="true" aria-label="未拆封的林映纯 Q 版手办" onClick={closeInvestigationItem}>
      <section className="charm-object-view boxed-figure-object-view" onClick={event=>event.stopPropagation()}>
        <img src="/assets/art/props/lin-yingchun-boxed-chibi-figure.png" alt="未拆封的林映纯 Q 版角色手办"/>
      </section>
    </div>}
    {panel==="世界"&&investigationItem==="archive-box"&&<div className="clue-detail-layer charm-object-layer boxed-figure-layer" role="dialog" aria-modal="true" aria-label="余秋的原木拨轮密码盒" onClick={closeInvestigationItem}>
      {renderArchiveBox()}
    </div>}
    {panel==="世界"&&investigationItem==="snack-bag"&&<div className="clue-detail-layer charm-object-layer" role="dialog" aria-modal="true" aria-label="送给余秋的虾片" onClick={closeInvestigationItem}>
      <section className="charm-object-view" onClick={event=>event.stopPropagation()}>
        <img src="/assets/art/props/yuqiu-admirer-shrimp-chips.png" alt="拆开吃过的蓝色虾片包装和写着今天也要开心哦、右下角手写署名to秋秋的粉色便条"/>
      </section>
    </div>}
    {panel==="世界"&&investigationItem==="glasses"&&<div className="clue-detail-layer charm-object-layer" role="dialog" aria-modal="true" aria-label="余秋的备用眼镜" onClick={closeInvestigationItem}>
      <section className="charm-object-view glasses-object-view" onClick={event=>event.stopPropagation()}>
        <img src="/assets/art/props/yuqiu-womens-photochromic-glasses.png" alt="黑色微猫眼镜框、烟灰至暗紫变色镜片与折叠镜腿的备用眼镜"/>
        <button className="lockscreen-close" onClick={closeInvestigationItem} aria-label="关闭备用眼镜详情">×</button>
      </section>
    </div>}
    {panel==="世界"&&investigationItem==="eraser"&&<div className="clue-detail-layer charm-object-layer" role="dialog" aria-modal="true" aria-label="余秋用过的白色橡皮" onClick={closeInvestigationItem}>
      <section className="charm-object-view eraser-object-view" onClick={event=>event.stopPropagation()}>
        <img src="/assets/art/props/yuqiu-used-sakura-eraser.png" alt="带粉色樱花标识、SAKURA 字样、磨圆边角和黑色铅笔渍的白色橡皮"/>
        <button className="lockscreen-close" onClick={closeInvestigationItem} aria-label="关闭白色橡皮详情">×</button>
      </section>
    </div>}
    {panel==="世界"&&investigationItem==="reference-stack"&&<div className="clue-detail-layer character-sheet-layer" role="dialog" aria-modal="true" aria-label="林映纯角色设定稿" onClick={closeInvestigationItem}>
      <section className="character-sheet-viewer" style={{"--sheet-ratio":characterSheetPages[characterSheetPage].ratio} as CSSProperties} onClick={event=>event.stopPropagation()}>
        <div className="character-sheet-stage" onPointerDown={startCharacterSheetSwipe} onPointerMove={moveCharacterSheetSwipe} onPointerUp={endCharacterSheetSwipe} onPointerCancel={cancelCharacterSheetSwipe}>
          <div className={`character-sheet-track${characterSheetDragging?" dragging":""}`} style={{transform:`translate3d(${characterSheetDrag}px,0,0)`}}>
            <div className="character-sheet-card" key={characterSheetPages[characterSheetPage].src}>
              <img src={characterSheetPages[characterSheetPage].src} alt={characterSheetPages[characterSheetPage].label} draggable={false}/>
            </div>
          </div>
        </div>
        <button className="character-sheet-arrow previous" onClick={()=>stepCharacterSheet(-1)} disabled={characterSheetPage===0} aria-label="查看上一张设定稿">‹</button>
        <button className="character-sheet-arrow next" onClick={()=>stepCharacterSheet(1)} disabled={characterSheetPage===characterSheetPages.length-1} aria-label="查看下一张设定稿">›</button>
      </section>
    </div>}
    {panel==="世界"&&(worldCharacter==="伊语"||worldCharacter==="高扬")&&<div className="companion-chat" role="dialog" aria-modal="true" aria-label={`与${activeWorldName}交谈`}><section>
      <header><button onClick={closeWorldChat}>{worldFromHome?"← 返回主菜单":worldFromFolio?"← 返回人物档案":"← 返回人物选择"}</button><div><small>CHARACTER PE / OPEN TEST</small><b>{activeWorldName} · 自由对话调试</b></div><span className="world-source">{worldSource}</span><button className="reset-chat" onClick={resetWorldDialogue}>清空会话</button><button className="close" onClick={closeWorldChat}>×</button></header>
      <div className={`companion-model campus-portrait ${worldThinking?"thinking":"speaking"}`} data-emotion={yiyuEmotion}>
        <img src={activeWorldMeta.image} alt={`${activeWorldName}人物立绘`}/><label><strong>{activeWorldName}</strong><small>{activeWorldMeta.roman}</small></label>
      </div>
      <div className="companion-console">
        <header><div><small>RELATION</small><b>{activeWorldMeta.relation}</b></div><div><small>MOOD</small><b>{yiyuEmotion.toUpperCase()}</b></div><div><small>MODEL</small><b>QWEN3.6 27B BALANCED</b></div></header>
        <div className="companion-log" ref={worldLog}>{worldMessages.map((line,index)=><article className={line.speaker===activeWorldName?"yiyu":"player"} key={`${line.speaker}-${index}`}><small>{line.speaker}</small><p>{line.text}</p></article>)}{worldThinking&&<article className="yiyu pending"><small>{activeWorldName}</small><p><i/><i/><i/></p></article>}</div>
        {worldError&&<div className="companion-error">{worldError}</div>}
        <div className="companion-input"><textarea value={worldInput} onChange={event=>setWorldInput(event.target.value)} onKeyDown={event=>{if(event.key==="Enter"&&!event.shiftKey&&!event.nativeEvent.isComposing){event.preventDefault();sendWorldDialogue()}}} placeholder={activeWorldMeta.placeholder} disabled={worldThinking}/><button onClick={sendWorldDialogue} disabled={worldThinking}>{worldThinking?"回应生成中":"发送 / SEND"}</button></div>
        <footer><span>本会话不推进主线剧情</span><b>{activeWorldMeta.version} · 本地运行</b></footer>
      </div>
    </section></div>}
    {panel==="设置"&&<div className="modal-layer" onClick={()=>setPanel(null)}><section className="file-modal settings-modal" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setPanel(null)}>×</button><small>SYSTEM / SETTINGS</small><h2>系统设置</h2>
      <div className="pause-settings">
        <label><span><b>背景音乐</b><small>STORY BGM</small></span><input type="range" min="0" max="100" value={bgmVolume} onChange={event=>setBgmVolume(Number(event.target.value))}/><strong>{bgmVolume}%</strong></label>
        <label><span><b>UI 交互音</b><small>CLICK / SELECT</small></span><input type="range" min="0" max="100" value={uiVolume} onChange={event=>setUiVolume(Number(event.target.value))}/><strong>{uiVolume}%</strong></label>
        <div className="aspect-setting"><span><b>画幅</b><small>DISPLAY RATIO</small></span><div>{(["16:9","21:9","fill"] as const).map(aspect=><button className={gameAspect===aspect?"active":""} onClick={()=>setGameAspect(aspect)} key={aspect}>{aspect==="fill"?"充满":aspect}</button>)}</div></div>
      </div>
      <footer><span>设置自动保存到本地</span><b>MAIN MENU / CONFIG</b></footer>
    </section></div>}
    {panel&&panel!=="故事线"&&panel!=="人物"&&panel!=="世界"&&panel!=="设置"&&<div className="modal-layer" onClick={()=>setPanel(null)}><section className="file-modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setPanel(null)}>×</button><small>{pages[panel].eyebrow}</small><h2>{pages[panel].title}</h2><p>{pages[panel].body}</p><button className="confirm" onClick={()=>setPanel(null)}>CLOSE / 返回</button></section></div>}
    {started&&<section className={`game-scene aspect-${gameAspect.replace(":","-")} ${sceneOnly?"scene-only":""} stage-phase-${sceneTransitionPhase}`}>
      <div className={`game-scene-backdrop ${activeGameScene.background?"":"fallback-stage"}`} style={{backgroundImage:activeGameScene.background?`linear-gradient(90deg,rgba(12,11,17,.78),rgba(12,11,17,.12) 34%,rgba(12,11,17,.12) 66%,rgba(12,11,17,.78)),url('${activeGameScene.background}')`:undefined}} aria-hidden="true"/>
      {sceneTransitionPhase!=="ready"&&<div className={`scene-transition-curtain is-${sceneTransitionPhase}`} aria-hidden="true"/>}
      {prologueIntro!==null&&<div className="prologue-loader" onPointerDown={startIntroDrag} onPointerMove={moveIntroDrag} onPointerUp={stopIntroDrag} onPointerCancel={stopIntroDrag}>
        <div className="prologue-noise" aria-hidden="true"/>
        <header><small>DREAMING NOW / PROLOGUE 00</small><button onClick={event=>{event.stopPropagation();beginOpeningCinematic()}}>跳过　SKIP</button></header>
        <div className="prologue-slides">{Array.from({length:prologuePageCount},(_,index)=><section className={`prologue-slide ${index===prologueIntro?"active":""} ${index===prologuePageCount-1?"go-slide":""}`} style={{transform:`translateX(calc(${(index-prologueIntro)*100}% + ${introDragOffset}px))`}} key={index}>
          {index<prologuePageCount-1?<><span>0{index+1} / 0{prologuePageCount}</span><p>{prologueLines[index]}</p><i>左右滑动继续</i></>:<button className="prologue-go" onClick={beginOpeningCinematic}><small>ENTER THE STORY</small><b>GO!</b><i>开始探索</i></button>}
        </section>)}</div>
        <button className="prologue-arrow prev" disabled={prologueIntro===0} onClick={()=>setPrologueIntro(step=>step===null?null:Math.max(0,step-1))}>‹</button><button className="prologue-arrow next" disabled={prologueIntro===prologuePageCount-1} onClick={()=>setPrologueIntro(step=>step===null?null:Math.min(prologuePageCount-1,step+1))}>›</button>
        <footer><div>{Array.from({length:prologuePageCount},(_,index)=><b className={index<=prologueIntro?"active":""} key={index}/>)}</div><small>STORY LINK　{Math.round((prologueIntro+1)/prologuePageCount*100)}%</small></footer>
      </div>}
      {openingCinematic&&<div className={`opening-cinematic ${cinematicLineIndex>=cinematicLines.length?"leaving":""}`} onClick={()=>{
        const line=cinematicLines[cinematicLineIndex];
        if(!line||cinematicText.length<line.length)return;
        setCinematicLineIndex(index=>index+1);
        setCinematicText("");
      }}>
        <div className="cinematic-scene" aria-hidden="true"/>
        <div className={`cinematic-caption ${cinematicText===cinematicLines[cinematicLineIndex]?"ready":"typing"}`}><small>PROLOGUE 00　/　23:47</small><p>{cinematicText}<i aria-hidden="true"/></p>{cinematicText===cinematicLines[cinematicLineIndex]&&<b>点击继续　›</b>}</div>
        <button onClick={event=>{event.stopPropagation();finishOpeningCinematic()}}>跳过　SKIP</button>
      </div>}
      {pauseOpen&&<div className="pause-layer"><section className="pause-menu">
        <header><small>SYSTEM / PAUSE MENU</small><h2>游戏暂停</h2><button onClick={()=>setPauseOpen(false)}>×</button></header>
        <div className="pause-settings">
          <label><span><b>背景音乐</b><small>STORY BGM</small></span><input type="range" min="0" max="100" value={bgmVolume} onChange={event=>setBgmVolume(Number(event.target.value))}/><strong>{bgmVolume}%</strong></label>
          <label><span><b>UI 交互音</b><small>CLICK / SELECT</small></span><input type="range" min="0" max="100" value={uiVolume} onChange={event=>setUiVolume(Number(event.target.value))}/><strong>{uiVolume}%</strong></label>
          <div className="aspect-setting"><span><b>画幅</b><small>DISPLAY RATIO</small></span><div>{(["16:9","21:9","fill"] as const).map(aspect=><button className={gameAspect===aspect?"active":""} onClick={()=>setGameAspect(aspect)} key={aspect}>{aspect==="fill"?"充满":aspect}</button>)}</div></div>
        </div>
        <nav><button className="resume" onClick={()=>setPauseOpen(false)}>继续游戏</button><button onClick={saveStory}>保存剧情</button><button onClick={()=>{saveStory();setPauseOpen(false);setStarted(false)}}>退出至主菜单</button><button className="quit" onClick={()=>{setExitHint("网页版本无法直接关闭浏览器，请关闭当前标签页。");window.close()}}>退出游戏</button></nav>
        <footer><span>{exitHint||"ESC　返回游戏"}</span><b>CHAPTER {gameNode.split("-")[0]}　/　{gameNode}</b></footer>
      </section></div>}
      {prologueIntro===null&&!openingCinematic&&<><header inert={sceneTransitionPhase!=="ready"||pauseOpen||historyOpen||sceneOnly} className="game-hud"><div><small>CHAPTER {gameNode.split("-")[0]} / NODE {gameNode}</small><b>{activeGameScene.title}</b></div><div className="scene-goal"><small>CURRENT GOAL</small><strong>{activeGameScene.goal}</strong></div><nav className="game-hud-actions" aria-label="游戏功能"><span className={saveNotice?"save-notice show":"save-notice"}>{saveNotice||"LOCAL SAVE"}</span><button onClick={saveStory}>保存</button><button onClick={()=>setPauseOpen(true)} aria-label="打开游戏菜单，快捷键 Escape">菜单</button></nav></header>
      {workstation?.canInspect?<div className="workstation-investigation" inert={sceneTransitionPhase!=="ready"||pauseOpen||investigationDetailOpen}>
        <img className="workstation-glasses-prop" src="/assets/art/props/yuqiu-womens-photochromic-glasses-cutout.png" alt="" aria-hidden="true"/>
        <img className="workstation-eraser-prop" src="/assets/art/props/yuqiu-used-sakura-eraser-cutout.png" alt="" aria-hidden="true"/>
        <button className="computer-screen-hotspot" onClick={openComputerInvestigation} aria-label="查看余秋电脑的锁屏"/>
        <button className="storyboard-hotspot" onClick={openStoryboardInvestigation} aria-label="查看余秋绘制的分镜画稿"/>
        {workstationObjects.map(item=><button key={item.id} className={`object-hotspot object-hotspot--${item.className}`} onClick={()=>openInvestigationItem(item.id)} aria-label={`调查${item.label}`}/>) }
        <aside><small>INVESTIGATION / 06</small><b>余秋的工位</b><p>{workstationState.foundArchiveBox?"盒子已拿好，仍可继续查看其他物品。":"移动鼠标寻找可调查的物品。"}</p></aside>
        {investigationNarration&&!investigationDetailOpen&&<div className="investigation-narration" role="status" aria-live="polite"><small>旁白 / INVESTIGATION</small><p><b>{investigationNarration.label}</b>　{investigationNarration.detail}</p></div>}
        {scene02ChatAvailable&&!investigationDetailOpen&&<div className={`investigation-chat ${yiyuThinking?"is-thinking":""}`}>
          <header><b>{currentSpeaker==="你"?"韩悠米":"伊语"}</b><span>{yiyuThinking?"千问正在生成伊语的回应…":"调查中也可以随时和伊语商量"}</span></header>
          <p>{currentDialogueText}</p>
          {!yiyuThinking&&<ReplyWorkbench value={dialogueInput} onChange={setDialogueInput} onSend={sendDialogue} recommendations={recommendations} listening={listening} onVoice={startVoice}/>}
        </div>}
      </div>:<><div className={`game-stage ${chapterShowYuqiu&&chapterShowYiyu?"is-trio":""}`}>
        <div className={`actor player-actor ${currentSpeaker==="你"?"speaking":"silent"}`}><img className="han-youmi-dialogue" src="/assets/art/characters/han-youmi-front.png" alt="韩悠米对话立绘"/><label><b>韩悠米</b></label></div>
        {chapterShowYuqiu&&chapterShowYiyu&&<div data-emotion={yiyuEmotion} className={`actor yiyu-actor companion-center ${currentSpeaker==="伊语"?"speaking":"silent"}`}><img className={stageYiyuAsset.className} src={stageYiyuAsset.src} alt={stageYiyuAsset.alt}/><label><b>伊语</b></label></div>}
        <div hidden={!chapterShowYiyu&&!chapterShowYuqiu} data-emotion={yiyuEmotion} className={`actor yiyu-actor ${yiyuThinking?"thinking":currentSpeaker==="伊语"||currentSpeaker==="余秋"?"speaking":"silent"}`}><img className={stageRightAsset.className} src={stageRightAsset.src} alt={stageRightAsset.alt}/><label><b>{stageRightActor==="余秋"?(isYuqiuPhoneConversation?"余秋（电话）":"余秋"):"伊语"}</b></label></div>
      </div>
      {sceneOnly&&<button autoFocus className="scene-return" onClick={restoreScene}>返回对话 <small>Esc</small></button>}
      <div inert={sceneTransitionPhase!=="ready"||historyOpen||pauseOpen||sceneOnly||investigationDetailOpen} className={`dialogue-console ${dialogueSequenceComplete&&!awaitingSceneAdvance?"can-reply":"reading"}`}>
        <header className="reading-tools"><b>{currentSpeaker==="你"?"韩悠米":currentSpeaker}</b><span>{yiyuThinking?"正在回应…":dialogueSequenceComplete&&!awaitingSceneAdvance&&(!workstation||scene02ChatAvailable)?"轮到你回应":workstation?.scene==="dormitory"?"已抵达宿舍楼下":"阅读中"}</span><button ref={sceneViewButton} onClick={()=>setSceneOnly(true)}>只看画面</button><button onClick={()=>setHistoryOpen(true)}>回看记录</button></header>
        <div role={dialogueSequenceComplete&&!awaitingSceneAdvance?"article":"button"} tabIndex={dialogueSequenceComplete&&!awaitingSceneAdvance?-1:0} aria-label={dialogueSequenceComplete&&!awaitingSceneAdvance?"当前台词":dialogueSentenceReady?"继续阅读":"显示完整台词"} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();event.currentTarget.click()}}} className={`dialogue-current ${yiyuThinking?"waiting":""} ${dialogueSentenceReady?"ready":"typing"}`} key={`${currentSpeaker}-${dialogue.length}`} onClick={()=>{
          if(sceneTransitionPhase!=="ready"||yiyuThinking||pauseOpen||investigationDetailOpen)return;
          if(!dialogueSentenceReady){setDialogueTypedText(currentDialogueSentence);return;}
          if(dialogueSentenceIndex>=currentDialogueSentences.length-1){
            if(nextDay?.canAdvance){advanceNextDayFixedLine();return;}
            if(dormConvenience?.canAdvance){advanceDormFixedLine();return;}
            if(workstation?.canAdvance){applyWorkstationState(advanceWorkstationBeat(workstationState));return;}
            if(awaitingSceneAdvance){const next=advanceScene01Beat(scene01State);if(next){setScene01State(next.state);setYiyuEmotion(next.emotion);if(next.node){setGameNode(next.node);setCompletedGameNodes(nodes=>nodes.includes("00-1")?nodes:[...nodes,"00-1"])}setDialogue(lines=>[...lines,{speaker:next.speaker,text:next.text}])}}
            return;
          }
          setDialogueSentenceIndex(index=>index+1);
          setDialogueTypedText("");
        }}>{currentDialogueAction&&dialogueSentenceIndex===0&&<small className="dialogue-action">〔伊语{currentDialogueAction}〕</small>}<p>{dialogueTypedText}<em aria-hidden="true"/></p>{dialogueSentenceReady&&(dialogueSentenceIndex<currentDialogueSentences.length-1||awaitingSceneAdvance)&&<span>点击继续　›</span>}{yiyuThinking&&<i aria-label="伊语正在思考"><b/><b/><b/></i>}</div>
        {chapterCanInput&&dialogueSequenceComplete&&!awaitingSceneAdvance&&!yiyuThinking&&<ReplyWorkbench value={dialogueInput} onChange={setDialogueInput} onSend={sendDialogue} recommendations={recommendations} listening={listening} onVoice={startVoice}/>}
      </div></>}
      {workstation?.showContinue&&!investigationDetailOpen&&<button className="workstation-continue" disabled={sceneTransitionPhase!=="ready"||!workstation.canContinue||pauseOpen} onClick={continueFromWorkstation}>继续 <span>结束调查　›</span></button>}
      {workstation?.scene==="dormitory"&&!dormConvenienceState&&dialogueSequenceComplete&&<button className="workstation-continue" disabled={pauseOpen||sceneTransitionPhase!=="ready"} onClick={startDormConvenience}>继续 <span>联系余秋　›</span></button>}
      {dormConvenienceState?.beat==="complete"&&!nextDayState&&dialogueSequenceComplete&&<button className="workstation-continue" disabled={pauseOpen||sceneTransitionPhase!=="ready"} onClick={startNextMorning}>继续 <span>次日上午　›</span></button>}
      {historyOpen&&<div className="reading-history-layer" role="dialog" aria-modal="true" aria-label="对话回看" onClick={()=>setHistoryOpen(false)}><section className="reading-history" onClick={event=>event.stopPropagation()}><header><div><small>已写下的片段</small><h2>对话回看</h2></div><button autoFocus onClick={()=>setHistoryOpen(false)} aria-label="关闭对话回看">×</button></header><div>{dialogue.map((line,index)=><article key={index}><b>{line.speaker==="你"?"韩悠米":line.speaker}</b>{line.action&&<small>{line.action}</small>}<p>{index===dialogue.length-1?currentDialogueSentences.slice(0,dialogueSentenceIndex).join("")+dialogueTypedText:line.text}</p></article>)}</div><footer>Esc 返回 · 本次正式剧情 · 仅显示已读内容</footer></section></div>}
      {computerOpen&&<div className="computer-lockscreen-layer" role="dialog" aria-modal="true" aria-label="余秋的 Mac 锁屏" onClick={closeComputerInvestigation}>
        <section className="computer-lockscreen" onClick={event=>event.stopPropagation()}>
          <img src="/assets/art/props/yuqiu-lucy-lockscreen-wallpaper.png" alt="余秋扮演露西的漫展锁屏写真"/>
          <div className="lockscreen-shade" aria-hidden="true"/>
          <header><span>8月18日　星期二</span><b>23:52</b></header>
          <div className="lockscreen-user"><i>余</i><strong>余秋</strong><small>触控 ID 或输入密码</small><span><b/><b/><b/><b/><b/><b/></span></div>
          <div className="investigation-item-caption"><small>调查对象</small><b>电脑屏幕</b></div>
          <footer><span>◐　睡眠</span><span>⌨　输入法</span><span>◉　辅助功能</span></footer>
          <button className="lockscreen-close" onClick={closeComputerInvestigation} aria-label="关闭锁屏查看">×</button>
          <em>ESC　返回工位</em>
        </section>
      </div>}
      {storyboardOpen&&<div className="clue-detail-layer" role="dialog" aria-modal="true" aria-label="余秋的分镜画稿" onClick={closeStoryboardInvestigation}>
        <section className="clue-sheet-view" onClick={event=>event.stopPropagation()}>
          <img src="/assets/art/props/yuqiu-storyboard-bl-4x3.png" alt="余秋未完成的十二格男性亲密关系分镜手绘稿"/>
          <button className="lockscreen-close" onClick={closeStoryboardInvestigation} aria-label="关闭分镜画稿">×</button>
        </section>
      </div>}
      {investigationItem==="crumpled-paper"&&<div className="clue-detail-layer" role="dialog" aria-modal="true" aria-label="余秋的医院检查报告" onClick={closeInvestigationItem}>
        <section className="clue-sheet-view" onClick={event=>event.stopPropagation()}>
          <img src="/assets/art/props/yuqiu-medical-report.png" alt="余秋在江州大学附属第一医院妇产科的易性症评估报告（虚构游戏道具）"/>
          <button className="lockscreen-close" onClick={closeInvestigationItem} aria-label="关闭医院检查报告">×</button>
        </section>
      </div>}
      {investigationItem==="character-charm"&&<div className="clue-detail-layer charm-object-layer" role="dialog" aria-modal="true" aria-label="余秋的角色挂件" onClick={closeInvestigationItem}>
        <section className="charm-object-view" onClick={event=>event.stopPropagation()}>
          <img src="/assets/art/props/yuqiu-bl-character-charm-detail.png" alt="敞襟黑色皮衣造型的成年男性 Q 版角色挂件"/>
        </section>
      </div>}
      {investigationItem==="boxed-figure"&&<div className="clue-detail-layer charm-object-layer boxed-figure-layer" role="dialog" aria-modal="true" aria-label="未拆封的林映纯 Q 版手办" onClick={closeInvestigationItem}>
        <section className="charm-object-view boxed-figure-object-view" onClick={event=>event.stopPropagation()}>
          <img src="/assets/art/props/lin-yingchun-boxed-chibi-figure.png" alt="未拆封的林映纯 Q 版角色手办"/>
        </section>
      </div>}
      {investigationItem==="archive-box"&&<div className="clue-detail-layer charm-object-layer boxed-figure-layer archive-box-detail" role="dialog" aria-modal="true" aria-label="余秋的原木拨轮密码盒" onClick={closeInvestigationItem}>
        {renderArchiveBox(false)}
        <footer className="archive-box-detail-footer" onClick={event=>event.stopPropagation()}>
          {investigationNarration&&<div className="investigation-narration" role="status" aria-live="polite"><small>旁白 / INVESTIGATION</small><p><b>{investigationNarration.label}</b>　{investigationNarration.detail}</p></div>}
          <button className="workstation-continue" onClick={closeInvestigationItem}>返回工位 <span>盒子已拿好　›</span></button>
        </footer>
      </div>}
      {investigationItem==="snack-bag"&&<div className="clue-detail-layer charm-object-layer" role="dialog" aria-modal="true" aria-label="送给余秋的虾片" onClick={closeInvestigationItem}>
        <section className="charm-object-view" onClick={event=>event.stopPropagation()}>
          <img src="/assets/art/props/yuqiu-admirer-shrimp-chips.png" alt="拆开吃过的蓝色虾片包装和写着今天也要开心哦、右下角手写署名to秋秋的粉色便条"/>
        </section>
      </div>}
      {investigationItem==="glasses"&&<div className="clue-detail-layer charm-object-layer" role="dialog" aria-modal="true" aria-label="余秋的备用眼镜" onClick={closeInvestigationItem}>
        <section className="charm-object-view glasses-object-view" onClick={event=>event.stopPropagation()}>
          <img src="/assets/art/props/yuqiu-womens-photochromic-glasses.png" alt="黑色微猫眼镜框、烟灰至暗紫变色镜片与折叠镜腿的备用眼镜"/>
          <button className="lockscreen-close" onClick={closeInvestigationItem} aria-label="关闭备用眼镜详情">×</button>
        </section>
      </div>}
      {investigationItem==="eraser"&&<div className="clue-detail-layer charm-object-layer" role="dialog" aria-modal="true" aria-label="余秋用过的白色橡皮" onClick={closeInvestigationItem}>
        <section className="charm-object-view eraser-object-view" onClick={event=>event.stopPropagation()}>
          <img src="/assets/art/props/yuqiu-used-sakura-eraser.png" alt="带粉色樱花标识、SAKURA 字样、磨圆边角和黑色铅笔渍的白色橡皮"/>
          <button className="lockscreen-close" onClick={closeInvestigationItem} aria-label="关闭白色橡皮详情">×</button>
        </section>
      </div>}
      {investigationItem==="reference-stack"&&<div className="clue-detail-layer character-sheet-layer" role="dialog" aria-modal="true" aria-label="林映纯角色设定稿" onClick={closeInvestigationItem}>
        <section className="character-sheet-viewer" style={{"--sheet-ratio":characterSheetPages[characterSheetPage].ratio} as CSSProperties} onClick={event=>event.stopPropagation()}>
          <div className="character-sheet-stage" onPointerDown={startCharacterSheetSwipe} onPointerMove={moveCharacterSheetSwipe} onPointerUp={endCharacterSheetSwipe} onPointerCancel={cancelCharacterSheetSwipe}>
            <div className={`character-sheet-track${characterSheetDragging?" dragging":""}`} style={{transform:`translate3d(${characterSheetDrag}px,0,0)`}}>
              <div className="character-sheet-card" key={characterSheetPages[characterSheetPage].src}>
                <img src={characterSheetPages[characterSheetPage].src} alt={characterSheetPages[characterSheetPage].label} draggable={false}/>
              </div>
            </div>
          </div>
          <button className="character-sheet-arrow previous" onClick={()=>stepCharacterSheet(-1)} disabled={characterSheetPage===0} aria-label="查看上一张设定稿">‹</button>
          <button className="character-sheet-arrow next" onClick={()=>stepCharacterSheet(1)} disabled={characterSheetPage===characterSheetPages.length-1} aria-label="查看下一张设定稿">›</button>
        </section>
      </div>}
      </>}
    </section>}
    {investigationNarration&&investigationDetailOpen&&!(started&&investigationItem==="archive-box")&&<div className="investigation-narration investigation-narration--overlay" role="status" aria-live="polite"><small>旁白 / INVESTIGATION</small><p><b>{investigationNarration.label}</b>　{investigationNarration.detail}</p></div>}
    {profileOpen&&<div className="modal-layer" onClick={()=>setProfileOpen(false)}><section className="file-modal profile-modal" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setProfileOpen(false)}>×</button>
      <small>PLAYER / STEAM PROFILE</small>
      <header><span className="night-profile-avatar"><img src={avatar} alt="玩家头像" style={{objectPosition:`${crop.x}% ${crop.y}%`,transform:`scale(${crop.zoom})`}}/></span><div><h2>winterryang</h2><span>ONLINE · PLAYER 001</span></div></header>
      <div className="profile-stats"><button><small>PLAY TIME</small><b>-- 小时</b></button><button><small>ACHIEVEMENTS</small><b>-- / --</b></button><button><small>TITLE</small><b>尚未设置</b></button></div>
      <section className="achievement-preview"><small>RECENT ACHIEVEMENTS</small><div><i>?</i><i>?</i><i>?</i><i>+</i></div><p>成就与称号内容将在后续接入游戏数据。</p></section>
      <button className="confirm" onClick={()=>{setProfileOpen(false);setCropOpen(true)}}>更换头像</button>
    </section></div>}
    {cropOpen&&<div className="modal-layer" onClick={()=>setCropOpen(false)}><section className="file-modal crop-modal" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setCropOpen(false)}>×</button><small>AVATAR / CROP TOOL</small><h2>选择头像区域</h2>
      <div className="crop-stage" onPointerDown={startAvatarDrag} onPointerMove={moveAvatar} onPointerUp={stopAvatarDrag} onPointerCancel={stopAvatarDrag}><img src={avatar} alt="头像裁剪预览" draggable="false" style={{transform:`translate(${(50-crop.x)*1.8}%,${(50-crop.y)*1.8}%) scale(${crop.zoom})`}}/><span className="crop-box" style={{left:`${cropBox.x}%`,top:`${cropBox.y}%`,width:`${cropBox.size}%`,height:`${cropBox.size}%`}}><b className="crop-edge top" onPointerDown={e=>startBoxDrag(e,"move")} onPointerMove={moveBox}/><b className="crop-edge right" onPointerDown={e=>startBoxDrag(e,"move")} onPointerMove={moveBox}/><b className="crop-edge bottom" onPointerDown={e=>startBoxDrag(e,"move")} onPointerMove={moveBox}/><b className="crop-edge left" onPointerDown={e=>startBoxDrag(e,"move")} onPointerMove={moveBox}/><i className="crop-handle nw" onPointerDown={e=>startBoxDrag(e,"nw")} onPointerMove={moveBox}/><i className="crop-handle ne" onPointerDown={e=>startBoxDrag(e,"ne")} onPointerMove={moveBox}/><i className="crop-handle sw" onPointerDown={e=>startBoxDrag(e,"sw")} onPointerMove={moveBox}/><i className="crop-handle se" onPointerDown={e=>startBoxDrag(e,"se")} onPointerMove={moveBox}/></span><em>拖动图片，触碰裁剪边界后自动停止</em></div>
      <div className="crop-actions"><button onClick={()=>fileInput.current?.click()}>上传图片</button><button className="confirm" onClick={saveCrop}>保存头像</button></div>
      <input ref={fileInput} className="file-picker" type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseAvatar}/>
    </section></div>}
  </main>
}
