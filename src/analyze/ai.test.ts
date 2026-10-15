import { describe, expect, it } from "vitest";
import { makeCommit } from "../test-helpers.js";
import { isAiCoAuthored } from "./ai.js";

describe("isAiCoAuthored", () => {
  it.each([
    "Claude <noreply@anthropic.com>",
    "Claude Opus 4 <noreply@anthropic.com>",
    "Copilot <175728472+Copilot@users.noreply.github.com>",
    "Cursor Agent <cursoragent@cursor.com>",
    "devin-ai-integration[bot] <158243242+devin-ai-integration[bot]@users.noreply.github.com>",
  ])("should spot %s", (coAuthor) => {
    expect(isAiCoAuthored(makeCommit("2025-01-01", { coAuthors: [coAuthor] }))).toBe(true);
  });

  it("should not count human co-authors", () => {
    expect(isAiCoAuthored(makeCommit("2025-01-01", { coAuthors: ["Sam Cursorwell <sam@example.com>"] }))).toBe(false);
    expect(isAiCoAuthored(makeCommit("2025-01-01"))).toBe(false);
  });
});
