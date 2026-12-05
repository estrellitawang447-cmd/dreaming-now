export type PlayerDeviation="on_beat"|"adjacent"|"playful_off_topic"|"avoidant"|"hostile_or_meta";
export type DirectorBrief={
  beatId:string; playerDeviation:PlayerDeviation; deviationStreak:number; interventionLevel:0|1|2|3;
  dramaticQuestion:string; desiredMovement:string; allowedReveals:string[]; forbiddenReveals:string[];
};
export type StoryBeat={
  id:string; dramaticQuestion:string; completionConditions:string[]; allowedReveals:string[]; forbiddenReveals:string[];
  escalation:[string,string,string,string];
};
