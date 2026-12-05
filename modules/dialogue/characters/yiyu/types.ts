export type YiyuEmotion =
  | "calm"
  | "warm"
  | "tired"
  | "worried"
  | "guarded"
  | "irritated"
  | "sad"
  | "masked";

export type YiyuReplyMode = "answer" | "ask_back" | "deflect" | "set_boundary";

export type YiyuSafetyFlag = "none" | "distress" | "self_harm";

export type YiyuMentalState = {
  energy: number;
  trust: number;
  stress: number;
  socialMask: number;
  rumination: number;
};

export type YiyuSceneContext = {
  mode?: "open_personality_test" | "story_scene";
  directorInstruction?: string;
  directorBrief?: import("../../director").DirectorBrief|null;
  sceneId: string;
  sceneTitle: string;
  sceneGoal: string;
  location: string;
  time: string;
  knownFacts: string[];
  recentDialogue: Array<{speaker: "韩悠米" | "伊语"; text: string}>;
  mentalState: YiyuMentalState;
  continuity?: import("./continuity").YiyuContinuityInput;
};

export type YiyuReply = {
  dialogue: string;
  emotion: YiyuEmotion;
  action: string;
  mode: YiyuReplyMode;
  relationshipDelta: -1 | 0 | 1;
  storyTrigger: string | null;
  safetyFlag: YiyuSafetyFlag;
};
