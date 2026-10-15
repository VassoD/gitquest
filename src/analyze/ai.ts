import type { Commit } from "../scan/types.js";

/** Names AI coding tools put in the Co-authored-by trailers of the commits they help write. */
const AI_CO_AUTHOR = /\b(claude|anthropic|copilot|cursor ?agent|cursoragent|codex|openai|gemini|devin|aider|windsurf|codeium|jules)\b/i;

export function isAiCoAuthored(commit: Commit): boolean {
  return commit.coAuthors.some((coAuthor) => AI_CO_AUTHOR.test(coAuthor));
}
