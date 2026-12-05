export type StorySceneKey =
  | "studio"
  | "workstation"
  | "dormitory"
  | "convenience_store"
  | "loft_morning"
  | "bathroom_morning"
  | "convention_street"
  | "steakhouse"
  | "steakhouse_window"
  | "convention_entrance";
export type StoryActor = "韩悠米" | "伊语" | "余秋";
export type StoryEmotion =
  | "calm"
  | "warm"
  | "worried"
  | "guarded"
  | "hurt"
  | "apologetic"
  | "awkward"
  | "relieved"
  | "suspicious"
  | "gentle";
export type StoryPoseKey =
  | "default"
  | "question"
  | "restrained"
  | "awkward"
  | "apology"
  | "with_box"
  | "rest_clothes"
  | "serious"
  | "relaxed"
  | "yiyu.worried_restrained"
  | "yiyu.awkward_avoidance"
  | "yiyu.guilty_apology"
  | "yiyu.relieved_tease"
  | "yiyu.serious_reflection"
  | "yiyu.warm_relaxed"
  | "yuqiu.hurried_apology"
  | "yuqiu.relieved_box"
  | "yuqiu.suspicious_notice"
  | "yuqiu.hurt_guarded"
  | "yuqiu.restrained_farewell"
  | "yiyu.morning_close"
  | "yiyu.morning_consent"
  | "yiyu.post_shower"
  | "yiyu.date_curious"
  | "yiyu.date_suspicious"
  | "yiyu.date_playful"
  | "yiyu.date_candid"
  | "yiyu.date_expectant"
  | "yiyu.morning_sleepy_warm"
  | "yiyu.morning_affectionate"
  | "yiyu.morning_consent_check"
  | "yiyu.morning_respectful_release"
  | "yiyu.date_observant"
  | "yiyu.date_surprised_uncertain"
  | "yiyu.date_thoughtful_release"
  | "yiyu.date_candid"
  | "yiyu.date_playful_pout"
  | "yiyu.date_excited_invite"
  | "yiyu.date_concerned"
  | "hanyoumi.morning"
  | "hanyoumi.date";

export type StoryCameraFocus = "actors" | "foreground_table" | "window_cosers" | "blackout" | "morning_light" | "frosted_glass";

/**
 * UI-side projection expected from authored chapter state. It deliberately contains
 * presentation data only: the UI must not infer story transitions from dialogue text.
 */
export type StoryStageView = {
  scene: StorySceneKey;
  beat: string;
  speaker: StoryActor | "旁白";
  emotion: StoryEmotion;
  poseKey: StoryPoseKey;
  backgroundKey: string;
  inputAvailable: boolean;
  recommendations: string[];
  branchFlags: {
    reportDisclosed?: boolean;
    apologyAccepted?: boolean;
    persistentQuestioning?: boolean;
    yuqiuDeparted?: boolean;
    skippedLateSnack?: boolean;
    intimateRouteEntered?: boolean;
    intimateRouteCompleted?: boolean;
    coserIdentityUnconfirmed?: boolean;
    exhibitionDecision?: "together" | "entrance_undecided" | "not_entering";
  };
  actors: Partial<Record<StoryActor, { visible: boolean; emotion: StoryEmotion; poseKey: StoryPoseKey }>>;
  nextAction: "advance" | "await_input" | "finish";
  camera?: { focus: StoryCameraFocus; inputLocked: boolean; transitionKey: string };
};

export type StageActorAsset = {
  actor: StoryActor;
  src: string;
  alt: string;
  className: string;
  fallback: boolean;
};

export const STORY_BACKGROUNDS: Partial<Record<StorySceneKey, string>> = {
  studio: "/assets/art/backgrounds/scene-00-transition-01-studio-entrance.png",
  workstation: "/assets/art/backgrounds/scene-00-yuqiu-workstation-front.png",
  dormitory: "/assets/art/backgrounds/scene-dorm-entrance-summer-night.png",
  convenience_store: "/assets/art/backgrounds/scene-convenience-store-midnight.png"
};

const TRANSPARENT_FALLBACKS: Record<StoryActor, StageActorAsset> = {
  韩悠米: { actor: "韩悠米", src: "/assets/art/characters/han-youmi-front.png", alt: "韩悠米", className: "han-youmi-dialogue", fallback: false },
  伊语: { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-00-black-deep-v-cutout.png", alt: "伊语", className: "yiyu-dialogue-00", fallback: false },
  余秋: { actor: "余秋", src: "/assets/art/characters/yuqiu-look-01-cutout.png", alt: "余秋", className: "yuqiu-phone-actor", fallback: true }
};

const YIYU_POSES: Partial<Record<StoryPoseKey, StageActorAsset>> = {
  default: TRANSPARENT_FALLBACKS.伊语,
  question: { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-00-black-deep-v-question-cutout.png", alt: "伊语", className: "yiyu-dialogue-00", fallback: false },
  restrained: { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-worried-restrained-cutout.png", alt: "伊语·克制担忧", className: "yiyu-dialogue-00", fallback: false },
  awkward: { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-awkward-avoidance-cutout.png", alt: "伊语·移开视线", className: "yiyu-dialogue-00", fallback: false },
  serious: { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-serious-reflection-cutout.png", alt: "伊语·认真思索", className: "yiyu-dialogue-00", fallback: false },
  relaxed: { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-warm-relaxed-cutout.png", alt: "伊语·放松", className: "yiyu-dialogue-00", fallback: false },
  apology: { ...TRANSPARENT_FALLBACKS.伊语, fallback: true },
  "yiyu.worried_restrained": { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-worried-restrained-cutout.png", alt: "伊语·克制担忧", className: "yiyu-dialogue-00", fallback: false },
  "yiyu.awkward_avoidance": { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-awkward-avoidance-cutout.png", alt: "伊语·尴尬回避", className: "yiyu-dialogue-00", fallback: false },
  "yiyu.guilty_apology": { ...TRANSPARENT_FALLBACKS.伊语, fallback: true },
  "yiyu.relieved_tease": { ...TRANSPARENT_FALLBACKS.伊语, fallback: true },
  "yiyu.serious_reflection": { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-serious-reflection-cutout.png", alt: "伊语·认真反思", className: "yiyu-dialogue-00", fallback: false },
  "yiyu.warm_relaxed": { actor: "伊语", src: "/assets/art/characters/dialogue-yiyu-warm-relaxed-cutout.png", alt: "伊语·温柔放松", className: "yiyu-dialogue-00", fallback: false }
};

const YUQIU_POSES: Partial<Record<StoryPoseKey, StageActorAsset>> = {
  default: TRANSPARENT_FALLBACKS.余秋,
  rest_clothes: TRANSPARENT_FALLBACKS.余秋,
  with_box: { actor: "余秋", src: "/assets/art/characters/dialogue-yuqiu-relieved-box-cutout.png", alt: "余秋·抱着盒子", className: "yuqiu-phone-actor", fallback: false },
  restrained: TRANSPARENT_FALLBACKS.余秋,
  "yuqiu.hurried_apology": TRANSPARENT_FALLBACKS.余秋,
  "yuqiu.relieved_box": { actor: "余秋", src: "/assets/art/characters/dialogue-yuqiu-relieved-box-cutout.png", alt: "余秋·抱着盒子松了一口气", className: "yuqiu-phone-actor", fallback: false },
  "yuqiu.suspicious_notice": TRANSPARENT_FALLBACKS.余秋,
  "yuqiu.hurt_guarded": TRANSPARENT_FALLBACKS.余秋,
  "yuqiu.restrained_farewell": TRANSPARENT_FALLBACKS.余秋
};

/** Resolves only files that exist in the canonical asset set; missing authored poses use a transparent cutout fallback. */
export function resolveActorAsset(actor: StoryActor, poseKey: StoryPoseKey): StageActorAsset {
  if (actor === "伊语") return YIYU_POSES[poseKey] ?? { ...TRANSPARENT_FALLBACKS.伊语, fallback: true };
  if (actor === "余秋") return YUQIU_POSES[poseKey] ?? TRANSPARENT_FALLBACKS.余秋;
  return TRANSPARENT_FALLBACKS.韩悠米;
}

export function resolveVisibleStageActors(view: StoryStageView): StageActorAsset[] {
  return (["韩悠米", "伊语", "余秋"] as const).flatMap(actor => {
    const state = view.actors[actor];
    if (!state?.visible || (actor === "余秋" && view.branchFlags.yuqiuDeparted)) return [];
    return [resolveActorAsset(actor, state.poseKey)];
  });
}

/**
 * Protects the disclosure branch from visually snapping back to a cheerful pose.
 * Once the authored state marks disclosure, guarded/apologetic staging wins until Yuqiu exits.
 */
export function normalizeSensitiveBranchView(view: StoryStageView): StoryStageView {
  if (!view.branchFlags.reportDisclosed || view.branchFlags.yuqiuDeparted) return view;
  return {
    ...view,
    actors: {
      ...view.actors,
      伊语: view.actors.伊语?.visible ? { visible: true, emotion: "apologetic", poseKey: "apology" } : view.actors.伊语,
      余秋: view.actors.余秋?.visible ? { visible: true, emotion: "guarded", poseKey: "restrained" } : view.actors.余秋
    }
  };
}

/** Fixed shots and location transitions own the frame; reply controls remain inert until the authored view releases them. */
export function stageAllowsInput(view: StoryStageView, locationTransitionActive = false): boolean {
  return view.inputAvailable
    && view.nextAction === "await_input"
    && !locationTransitionActive
    && !view.camera?.inputLocked;
}

/** The restaurant reveal is a three-shot sequence and never exposes the coser's identity through UI labels. */
export function steakhouseFocusSequence(transitionKey: string): StoryStageView["camera"][] {
  return [
    { focus: "foreground_table", inputLocked: true, transitionKey: `${transitionKey}:table` },
    { focus: "window_cosers", inputLocked: true, transitionKey: `${transitionKey}:window` },
    { focus: "actors", inputLocked: false, transitionKey: `${transitionKey}:actors` }
  ];
}
