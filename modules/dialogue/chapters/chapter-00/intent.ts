export type DepartureTopic="work_inquiry"|"wellbeing_inquiry"|"movie_plan"|"explicit_affection"|"food"|"gina"|"direct_question"|"other";

export function isExplicitDepartureAccept(text:string){
  return /^(?:好|好的|好啊|好呀|好哦|可以|行|走|走吧|回家|回家吧)[~～！!。,.，\s]*$/.test(text.trim());
}

// The departure question is the active conversational context, so a leading
// affirmative still answers it even when the player continues with another
// topic: “好哦亲爱的，你饿了吗，待会儿吃烧烤？”
export function isContextualDepartureAccept(text:string){
  const value=text.trim();
  if(isExplicitDepartureAccept(value))return true;
  const startsWithAffirmative=/^(?:(?:好的|好啊|好呀|好哦|好哒|好啦|可以|行)(?=亲爱的|[~～！!。,.，\s]|你|我|她|他|咱|那|待|今|要|吃|走|回|$)|好(?=亲爱的|[~～！!。,.，\s]|你|我|她|他|咱|那|待|今|要|吃|走|回|$))[~～！!。,.，\s]*(?:亲爱的[~～！!。,.，\s]*)?/.test(value);
  const reversesOrRefuses=/(?:但是|但|不过|可我|还是).{0,8}(?:不回|不走|你先走|你先回)|(?:我不回|我不走|别等我|你先走|你先回)/.test(value);
  return startsWithAffirmative&&!reversesOrRefuses;
}

export function classifyDepartureTopic(text:string):DepartureTopic{
  const value=text.trim();
  if(/(?:工作|进度|文件|画|设计).{0,12}(?:顺利|怎么样|如何|做完|完成|忙完|还好吗)|(?:顺利|做完|完成).{0,8}(?:吗|没有|没)/.test(value))return "work_inquiry";
  if(/(?:你|今天).{0,6}(?:累不累|累吗|困吗|还好吗|心情怎么样)|(?:身体|肩膀|状态).{0,8}(?:怎么样|还好|舒服)/.test(value))return "wellbeing_inquiry";
  if(/(?:电影|影院|电影院|看电影|买票|电影票)/.test(value))return "movie_plan";
  if(/(?:亲一下|亲亲|亲你|抱一下|抱抱|抱你|搂一下|贴贴|亲热|亲密一下)/.test(value))return "explicit_affection";
  if(/(?:吃什么|吃点什么|饿不饿|饿了吗|饿了|夜宵|晚饭|烧烤|火锅)/.test(value))return "food";
  if(/(?:Gina|gina|猫咪|小猫|猫猫)/.test(value))return "gina";
  if(/[？?]|(?:什么|怎么|为什么|哪(?:个|里|儿)?|谁|几时|几点|要不要|是不是|有没有|能不能|可不可以|吗|呢)[，。！？?\s]*$/.test(value))return "direct_question";
  return "other";
}
