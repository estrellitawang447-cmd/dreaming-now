import {createYiyuContinuity, recallYiyuEvidence} from "./continuity";
import type {ConversationScope, MemoryEvidence, YiyuContinuityInput} from "./continuity";

// One JSONL record per utterance, read and validated by the program module.
// The original log is immutable except for explicit user deletion. No I/O here.
export type YiyuJournalEntry = {
  id: string;
  scope: ConversationScope;
  speaker: "韩悠米" | "伊语";
  text: string;
  turn: number;
  requiresFacts: string[];
};

export function prepareYiyuJournalContext(
  entries: readonly YiyuJournalEntry[], scope: ConversationScope,
  query: string, turn: number, unlockedFacts: string[] = []
): {
  recentDialogue: Array<{speaker: "韩悠米" | "伊语"; text: string}>;
  continuity: YiyuContinuityInput;
} {
  const visible = entries.filter(entry => entry.scope.sessionId === scope.sessionId &&
    entry.scope.playerId === scope.playerId && entry.scope.mode === scope.mode &&
    Number.isSafeInteger(entry.turn) && entry.turn >= 0 && entry.turn < turn &&
    entry.requiresFacts.every(fact => unlockedFacts.includes(fact)))
    .sort((a, b) => a.turn - b.turn);
  const recent = visible.slice(-11);
  const older = visible.slice(0, Math.max(0, visible.length - 11));
  const state = createYiyuContinuity(scope);
  // Long historical messages need source-linked complete-sentence extraction
  // by the caller. Do not cut a statement mid-sentence and lose a negation.
  state.memories = older.filter(entry => entry.text.length <= 360).map((entry): MemoryEvidence => ({
    id: entry.id, topic: `journal.${entry.id}`, sourceId: entry.id,
    kind: entry.speaker === "韩悠米" ? "player_statement" : "character_statement",
    text: entry.text, turn: entry.turn, requiresFacts: [...entry.requiresFacts]
  }));
  state.memories = recallYiyuEvidence(state, scope, query, turn, unlockedFacts);
  return {
    recentDialogue: [...recent.map(({speaker, text}) => ({speaker, text})), {speaker: "韩悠米", text: query}],
    continuity: {state, scope: {...scope}, turn, unlockedFacts: [...unlockedFacts]}
  };
}
