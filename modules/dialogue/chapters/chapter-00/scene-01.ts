import {createDirectorBrief,type DirectorBrief} from "../../director";
import {departureBeat} from "./beats";
import {classifyDepartureTopic,isContextualDepartureAccept} from "./intent";
import type {WorkstationState} from "./scene-02";

export type Scene01Phase = "departure" | "departure_confirmed" | "phone_ringing" | "identify_caller" | "phone_check" | "box_request" | "call_ending" | "call_ended" | "disclosure" | "puzzle";
export type Scene01Branch = "undecided" | "with_yiyu" | "alone";

export type Scene01State = {
  phase: Scene01Phase;
  branch: Scene01Branch;
  departureTurns: number;
  affinity: number;
  deviationStreak?:number;
  // Optional for existing saves; initialize from branch on first workstation interaction.
  workstation?: WorkstationState;
};

export type Scene01Reply = {
  speaker: "伊语" | "余秋" | "旁白" | "系统";
  text: string;
  emotion: "calm" | "warm" | "tired" | "worried" | "guarded" | "irritated" | "sad" | "masked";
  state: Scene01State;
  node?: "00-1" | "00-2";
  directorBrief?:DirectorBrief;
};

export const scene01InitialState: Scene01State = {phase:"departure",branch:"undecided",departureTurns:0,affinity:0,deviationStreak:0};

export const scene01Opening = "十一点半了，亲爱的。你的文件整理好了吗？我有点困了，想和你一起回家。";

const has=(text:string,words:string[])=>words.some(word=>text.includes(word));
const intent=(text:string)=>{
  const wait=has(text,["等我","等等","稍等","马上","一起走","一起回","别走"]);
  const leave=has(text,["你先走","先回去","不用等","自己回","你回吧"]);
  const goNow=has(text,["走吧","回家吧","现在走","收好了","弄完了"]);
  const accept=has(text,["可以","好","行","答应","我带","没问题","知道了"]);
  const refuse=has(text,["不在","不行","不带","没空","不要"]);
  const askLocation=has(text,["放哪","放在那","放在哪","在哪","哪里","什么位置","哪个位置","哪边","哪张桌"]);
  const honest=has(text,["余秋","盒子","密码锁","带回","寝室","请求","电话"]);
  const intimate=has(text,["亲一下","亲你","抱一下","抱你","性感","做爱","胸","摸你","私密"]);
  return {wait,leave,goNow,accept,refuse,askLocation,honest,intimate};
};
const departureTerms=["等我","等等","一起走","一起回","别走","你先走","先回去","不用等","走吧","回家吧","现在走"];
const directBrief=(value:string,current:Scene01State,movement:string)=>({...createDirectorBrief({beat:departureBeat,input:value,beatTerms:departureTerms,previous:current.deviationStreak??0}),desiredMovement:movement});
function offTopicFallback(value:string,brief:DirectorBrief,turns:number,current:Scene01State):Scene01Reply{
  const state={...current,departureTurns:turns,deviationStreak:brief.deviationStreak};
  const topic=classifyDepartureTopic(value);
  if(brief.interventionLevel===1){
    if(topic==="work_inquiry")return {speaker:"伊语",text:"差不多了，今天还算顺利，就是坐久了有点累。你呢，最后这个文件还要多久？",emotion:"warm",state,directorBrief:{...brief,desiredMovement:"玩家在认真询问伊语今天的工作是否顺利。必须先具体回答工作情况，可以反问韩悠米的进度；不要转成拥抱、亲吻或直接离开。之后才可轻轻承接回家。"}};
    if(topic==="wellbeing_inquiry")return {speaker:"伊语",text:"有一点困，其他还好。你今天是不是也没怎么休息？",emotion:"warm",state,directorBrief:{...brief,desiredMovement:"玩家在关心伊语的身体或情绪。先真实回答状态并自然关心对方，不要误判成亲密动作请求。"}};
    if(topic==="explicit_affection")return {speaker:"伊语",text:"好呀，抱一下。抱完我们就回家，好不好？",emotion:"warm",state,directorBrief:{...brief,desiredMovement:"玩家明确提出亲吻或拥抱。可以自然回应亲密动作，再轻轻问是否一起回家。"}};
    const hook=topic==="gina"?"说到 Gina，她今天还没吃晚饭呢。":topic==="food"?"我也有点饿了，要不路上买点吃的？":"嗯？怎么突然说这个呀。";
    return {speaker:"伊语",text:`${hook}那我们今晚一起回去吗？`,emotion:"warm",state,directorBrief:brief};
  }
  if(brief.interventionLevel===2)return {speaker:"伊语",text:"你怎么一直不回答我呀？是不想回去，还是今天还有事？",emotion:"guarded",state,directorBrief:brief};
  return {speaker:"伊语",text:"好吧，那我先回去了。你别弄太晚，到家了给我发消息。",emotion:"tired",state:{phase:"departure_confirmed",branch:"alone",departureTurns:turns,affinity:current.affinity-2,deviationStreak:brief.deviationStreak},directorBrief:brief};
}

export function scene01Recommendations(state:Scene01State,currentSpeaker?:string){
  const departurePools=[
    ["快好了，你去玄关等我一下，我们一起回家。","整理完了，走吧，剩下的明天再处理。","你困的话就先回去休息，我收完尾马上回来。"],
    ["再等我两分钟，最后这个文件保存完我就来。","不忙了，我们现在就走，别让你等得更困。","今晚可能还要一会儿，你先回家，到家记得告诉我。"],
    ["好啦，不拖了。你在门口等我，我关完设备就走。","走吧，工作永远做不完，今晚先陪你回家。","对不起让你等这么久，你先回去睡，我很快就回来。"]
  ];
  if(state.phase==="departure")return departurePools[Math.min(state.departureTurns,departurePools.length-1)];
  if(state.phase==="departure_confirmed"||state.phase==="phone_ringing"||state.phase==="call_ending"||state.phase==="call_ended")return ["点击对话框继续","继续当前场景","等待下一句字幕"];
  if(state.phase==="identify_caller")return ["是余秋打来的。","余秋的电话，我先接一下。","是余秋，这么晚打来可能有事。"];
  if(state.phase==="phone_check")return state.branch==="with_yiyu"
    ?["还在，伊语也在。怎么了？","我在工作室，你说吧。","在呢，这么晚打来是有什么事吗？"]
    :["还在，怎么了？","我在工作室，你说吧。","在呢，这么晚打来是有什么事吗？"];
  if(state.phase==="box_request")return ["好，我帮你带回寝室。","可以。盒子具体放在你桌上的什么位置？","我知道了，是那个一只手大小、带密码锁的盒子对吧？"];
  if(state.phase==="disclosure")return ["是余秋。他让我把桌上的密码盒带回寝室。","余秋有东西落在工作室了，我答应帮他带回去。","余秋让我找一个盒子。你陪我一起找吧。"];
  return ["找到余秋桌上的盒子。","带上密码盒，准备离开工作室。","继续进入下一段剧情。"];
}

export function advanceScene01(input:string,current:Scene01State):Scene01Reply{
  const value=input.trim();
  const i=intent(value);
  if(current.phase==="departure"){
    const turns=current.departureTurns+1;
    const contextualAccept=isContextualDepartureAccept(value);
    if(i.leave){
      const directorBrief=directBrief(value,current,"玩家明确让伊语先走。伊语接受并准备离开，可以体谅、疲惫或有一点失落，但不能反悔或继续追问。 ");
      return {speaker:"伊语",text:"好吧，那我先回去。你别弄太晚，到家了给我发消息。",emotion:"tired",state:{phase:"departure_confirmed",branch:"alone",departureTurns:turns,affinity:current.affinity-1,deviationStreak:0},directorBrief};
    }
    if(i.wait||i.goNow||contextualAccept){
      const directorBrief=directBrief(value,current,i.goNow||contextualAccept?"玩家已经答应一起回家。逐一检查同一句中的提问、邀约和新话题：伊语必须先正面回应这些内容，再落实回家；导演推进不能覆盖玩家问题，也不能再次询问是否一起回家。":"玩家请伊语稍等并会一起回家。逐一检查同一句中的提问、邀约和新话题：必须先正面回应，再说明在哪里等；不能只说去玄关，也不能用导演推进覆盖玩家问题。");
      const topic=classifyDepartureTopic(value);
      const acceptedText=topic==="movie_plan"?"你说我前两天提的那部吧？名字我一时想不起来了，回去翻给你。明天去看呀，票我们今晚一起买。":topic==="food"?"有点饿了。那待会儿去吃烧烤吧，你想吃哪一家？":topic==="gina"?"好呀，那我们快点走吧。Gina 还没吃饭呢，回去先给她开罐头。":topic==="work_inquiry"?"差不多做完了，今天还算顺利。那我们收拾一下就回家。":topic==="wellbeing_inquiry"?"就是有点困，其他还好。走吧，回去路上慢慢跟你说。":topic==="explicit_affection"?"好呀，抱一下我们就走。":topic==="direct_question"?"你问的这个我得想一下，回去路上认真跟你说。先走吧。":"好哦～那快点走吧，我去拿外套。";
      const waitingText=topic==="movie_plan"?"你说我前两天提的那部吧？名字我一下想不起来了，待会儿翻给你。明天去看呀，票我们回去一起买。你先弄文件，我去玄关等你。":topic==="explicit_affection"?"谁着急跟你亲热了，我是真的困啦。你先弄，我去玄关等你，别让我等太久。":topic==="food"?"有点饿了，烧烤可以呀。你先把文件处理完，我去玄关等你，待会儿路上再选店。":topic==="wellbeing_inquiry"?"是有点困了，不过没事。你先弄，我去玄关等你一会儿。":topic==="direct_question"?"你这个问题我得想一下，等你弄完我们路上说。你先忙，我去玄关等你。":"好，那我等你一下。保存好了就来哦，我真的有点困了。";
      return {speaker:"伊语",text:i.wait?waitingText:acceptedText,emotion:"warm",state:{phase:"departure_confirmed",branch:"with_yiyu",departureTurns:turns,affinity:current.affinity+1,deviationStreak:0},directorBrief};
    }
    const directorBrief=createDirectorBrief({beat:departureBeat,input:value,beatTerms:departureTerms,previous:current.deviationStreak??0});
    return offTopicFallback(value,directorBrief,turns,current);
  }
  if(current.phase==="identify_caller"){
    // This beat advances only when the player actually identifies Yuqiu.
    // Generic words such as “电话” or naming somebody else must not enter the call.
    if(!has(value,["余秋"])){
      const knownOtherPerson=has(value,["伊语","高扬","夏澄","许知微","韩悠米"]);
      const claimsAnotherCaller=knownOtherPerson||/(?:是|叫|姓)[^，。！？?]{1,10}(?:打来的|的电话|找我|打给我)/.test(value);
      return claimsAnotherCaller
        ?{speaker:"伊语",text:"真的吗？你没说实话吧。到底是谁打来的？",emotion:"guarded",state:current}
        :{speaker:"伊语",text:"你还没有告诉我名字。到底是谁？",emotion:"calm",state:current};
    }
    return {speaker:"余秋",text:"喂～悠米哥，还在工作室不？",emotion:"worried",state:{...current,phase:"phone_check"}};
  }
  if(current.phase==="phone_check"){
    return {speaker:"余秋",text:i.refuse?"悠米哥，别开玩笑了。我真有件重要的东西落在工作室——桌上有个一只手那么大的带密码锁盒子，能帮我带回寝室吗？":"太好了。我有个很重要的小盒子落在工作室了，差不多一只手那么大，带密码锁。能帮我带回寝室吗？",emotion:"worried",state:{...current,phase:"box_request"}};
  }
  if(current.phase==="box_request"){
    if(i.askLocation)return {speaker:"余秋",text:"在靠墙那排工位，我的桌子上。数位屏右边有一摞分镜稿，盒子就压在蓝色文件夹下面。",emotion:"worried",state:current};
    if(!i.accept)return {speaker:"余秋",text:"这个真的很重要，拜托你了。它就在我桌上，带密码锁的那个小盒子，不用打开，只要帮我带回来就好。",emotion:"worried",state:current};
    return {speaker:"余秋",text:"谢谢悠米哥！你找到以后给我发条消息就好，我等你。",emotion:"warm",state:{...current,phase:"call_ending"}};
  }
  if(current.phase==="disclosure"){
    const honest=i.honest;
    return {speaker:"伊语",text:honest?"带密码锁的盒子？那一起找吧，两个人快一点。":"你在瞒我。算了，先把事情处理完吧——我跟你一起找。",emotion:honest?"warm":"irritated",state:{...current,phase:"puzzle",affinity:current.affinity+(honest?0:-2)},node:"00-2"};
  }
  return {speaker:"系统",text:"解谜界面将在下一步接入。现在可以进入“未关闭的电脑”节点继续测试。",emotion:"calm",state:current,node:"00-2"};
}

export function advanceScene01Beat(current:Scene01State):Scene01Reply|null{
  if(current.phase==="departure_confirmed")return {speaker:"旁白",text:current.branch==="with_yiyu"?"伊语走到玄关等你。就在你整理最后一份文件时，桌上的手机忽然亮起，来电铃声在空荡的工作室里格外清楚。你低头看了一眼——屏幕上显示的名字是余秋。":"伊语离开了工作室。门刚合上，桌上的手机忽然亮起，铃声打破了安静。你低头看了一眼——是余秋打来的电话。",emotion:"calm",state:{...current,phase:"phone_ringing"}};
  if(current.phase==="call_ending")return {speaker:"旁白",text:"余秋说完便挂断了电话。屏幕暗下去，工作室重新安静下来。",emotion:"calm",state:{...current,phase:"call_ended"}};
  if(current.phase==="call_ended")return current.branch==="with_yiyu"
    ?{speaker:"伊语",text:"余秋这么晚找你，是发生什么事了吗？",emotion:"calm",state:{...current,phase:"disclosure"}}
    :{speaker:"系统",text:"通话结束。余秋的密码盒还留在他的桌上。",emotion:"calm",state:{...current,phase:"puzzle"},node:"00-2"};
  if(current.phase!=="phone_ringing")return null;
  if(current.branch==="with_yiyu")return {speaker:"伊语",text:"这么晚了，谁打来的电话？",emotion:"calm",state:{...current,phase:"identify_caller"}};
  return {speaker:"余秋",text:"喂～悠米哥，还在工作室不？",emotion:"worried",state:{...current,phase:"phone_check"}};
}
