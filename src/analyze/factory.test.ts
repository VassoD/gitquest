import { describe, expect, it } from "vitest";
import { makeCommit } from "../test-helpers.js";
import { GUARDRAIL, isKaizenCommit, isTokenMiserCommit } from "./factory.js";

describe("GUARDRAIL", () => {
  it.each([".githooks/pre-commit", ".husky/pre-push", ".husky/commit-msg", ".pre-commit-config.yaml", "lefthook.yml", ".claude/hooks/block-secrets.sh", ".cursor/hooks.json"])(
    "should treat %s as a blocking hook",
    (path) => expect(GUARDRAIL.test(path)).toBe(true),
  );

  it.each([".githooks/post-commit", ".husky/_/husky.sh", "src/hooks/useAuth.ts"])("should not treat %s as a blocking hook", (path) => {
    expect(GUARDRAIL.test(path)).toBe(false);
  });
});

describe("isKaizenCommit", () => {
  it("should count a fix that also changes an agent rule", () => {
    const commit = makeCommit("2026-01-01", { subject: "fix(auth): refresh the token before it expires" }, [{ path: "src/auth.ts" }, { path: "CLAUDE.md" }]);
    expect(isKaizenCommit(commit)).toBe(true);
  });

  it("should not count a fix that only touches code", () => {
    expect(isKaizenCommit(makeCommit("2026-01-01", { subject: "fix: typo" }, [{ path: "src/auth.ts" }]))).toBe(false);
  });

  it("should not count a feature that changes an agent rule", () => {
    expect(isKaizenCommit(makeCommit("2026-01-01", { subject: "feat: add billing" }, [{ path: "AGENTS.md" }]))).toBe(false);
  });
});

describe("isTokenMiserCommit", () => {
  it("should count a rule that shrank while a hook was added", () => {
    const commit = makeCommit("2026-01-01", {}, [
      { path: "CLAUDE.md", added: 0, deleted: 4 },
      { path: ".claude/hooks/no-em-dash.sh", added: 12, deleted: 0 },
    ]);
    expect(isTokenMiserCommit(commit)).toBe(true);
  });

  it("should not count a cleanup that shrank the rules and the scripts together", () => {
    const commit = makeCommit("2026-01-01", {}, [
      { path: "AGENTS.md", added: 35, deleted: 62 },
      { path: "scripts/create-agent.mjs", added: 0, deleted: 131 },
      { path: "test/index.spec.ts", added: 15, deleted: 22 },
    ]);
    expect(isTokenMiserCommit(commit)).toBe(false);
  });

  it("should not count a rule that grew", () => {
    const commit = makeCommit("2026-01-01", {}, [
      { path: "CLAUDE.md", added: 10, deleted: 0 },
      { path: "src/a.test.ts", added: 20, deleted: 0 },
    ]);
    expect(isTokenMiserCommit(commit)).toBe(false);
  });
});
