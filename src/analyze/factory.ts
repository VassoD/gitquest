import type { Commit } from "../scan/types.js";

/**
 * The "factory" is everything that shapes how code gets made rather than the code itself:
 * the instructions agents read, the tooling they run with, and the hooks that block mistakes.
 * Compound engineering means feeding what you learn back into it.
 */

export const AGENT_INSTRUCTIONS =
  /(^|\/)(CLAUDE|AGENTS|GEMINI)\.md$|(^|\/)\.(cursorrules|windsurfrules)$|(^|\/)\.cursor\/rules\/|(^|\/)\.github\/copilot-instructions\.md$/;

export const AGENT_TOOLING =
  /(^|\/)\.mcp\.json$|(^|\/)\.(cursor|vscode)\/mcp\.json$|(^|\/)SKILL\.md$|(^|\/)\.claude\/(agents|commands|skills|hooks)\//;

/**
 * Hooks that can stop a mistake whatever the model or the developer decides: poka-yoke, mistake-proofing.
 * Git hooks that only report, like post-commit, do not count.
 * Hooks declared inside `.claude/settings.json` or `~/.claude` are invisible here, since only committed paths are read.
 */
export const GUARDRAIL =
  /(^|\/)\.(githooks|husky)\/(pre-commit|pre-push|commit-msg|pre-merge-commit|pre-rebase)$|(^|\/)\.pre-commit-config\.ya?ml$|(^|\/)\.?lefthook\.ya?ml$|(^|\/)\.claude\/hooks\/|(^|\/)\.cursor\/hooks\.json$/;

export const TEST_FILE = /(\.(test|spec)\.[cm]?[jt]sx?$|_test\.(go|py)$|(^|\/)test_[^/]+\.py$|(^|\/)__tests__\/)/;

/** Deterministic replacements for a prompt: they cost no tokens once written. */
const DETERMINISTIC_CHECK =
  /(^|\/)scripts?\/[^/]+$|\.sh$|(^|\/)(eslint\.config\.[cm]?[jt]s|\.eslintrc(\.[a-z]+)?|biome\.jsonc?|ruff\.toml|\.semgrep\.ya?ml)$/;

function isDeterministicCheck(path: string): boolean {
  return TEST_FILE.test(path) || GUARDRAIL.test(path) || DETERMINISTIC_CHECK.test(path);
}

const FIX_SUBJECT = /^(fix|hotfix)(\([^)]*\))?!?:|^fix(e[sd])?\b/i;

export function isFactoryPath(path: string): boolean {
  return AGENT_INSTRUCTIONS.test(path) || AGENT_TOOLING.test(path) || GUARDRAIL.test(path);
}

export function isFixCommit(commit: Commit): boolean {
  return FIX_SUBJECT.test(commit.subject.trim());
}

/** A fix that also changed the factory, so the same mistake is less likely to come back. */
export function isKaizenCommit(commit: Commit): boolean {
  return isFixCommit(commit) && commit.files.some((file) => isFactoryPath(file.path));
}

function isPromptPath(path: string): boolean {
  return AGENT_INSTRUCTIONS.test(path) || /(^|\/)SKILL\.md$/.test(path);
}

/**
 * Agent instructions shrank while a script, test, linter rule or hook grew in the same commit:
 * a rule the model had to remember became one it cannot skip.
 * Growth is required so that a cleanup shrinking everything at once does not count.
 */
export function isTokenMiserCommit(commit: Commit): boolean {
  const promptFiles = commit.files.filter((file) => isPromptPath(file.path));
  const promptNetLines = promptFiles.reduce((sum, file) => sum + file.added - file.deleted, 0);
  if (!promptFiles.length || promptNetLines >= 0) return false;
  return commit.files.some((file) => file.added > file.deleted && isDeterministicCheck(file.path));
}
