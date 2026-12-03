import { describe, expect, it } from "vitest";
import { makeCommit } from "../test-helpers.js";
import { evaluateAchievements, THRESHOLDS } from "./achievements.js";
import { detectFirsts } from "./firsts.js";
import { computeStats } from "./stats.js";
import type { Achievement } from "./types.js";

function achievementsFor(commits: ReturnType<typeof makeCommit>[]): Map<string, Achievement> {
  const stats = computeStats(commits);
  return new Map(evaluateAchievements(commits, stats, detectFirsts(commits)).map((achievement) => [achievement.id, achievement]));
}

describe("evaluateAchievements", () => {
  it("should unlock First Blood on the date the first test file was created", () => {
    const achievements = achievementsFor([
      makeCommit("2020-01-01", {}, [{ path: "src/a.ts" }]),
      makeCommit("2021-03-02", { createdPaths: ["src/a.test.ts"] }, [{ path: "src/a.test.ts" }]),
    ]);
    const firstBlood = achievements.get("first-blood");
    expect(firstBlood?.unlocked).toBe(true);
    expect(firstBlood?.unlockedAt?.toISOString().slice(0, 10)).toBe("2021-03-02");
  });

  it("should keep an achievement locked with partial progress", () => {
    const commits = Array.from({ length: 250 }, (_, index) => makeCommit(`2022-01-${String((index % 28) + 1).padStart(2, "0")}`));
    const centurion = achievementsFor(commits).get("centurion");
    expect(centurion?.unlocked).toBe(false);
    expect(centurion?.progress).toBe(Math.round((250 / THRESHOLDS.centurionCommits) * 100));
    expect(centurion?.unlockedAt).toBeNull();
  });

  it("should date Code Janitor at the commit that crossed the threshold", () => {
    const achievements = achievementsFor([
      makeCommit("2023-01-01", {}, [{ path: "a.ts", deleted: THRESHOLDS.janitorDeletedLines - 1 }]),
      makeCommit("2023-06-01", {}, [{ path: "b.ts", deleted: 5 }]),
    ]);
    expect(achievements.get("code-janitor")?.unlockedAt?.toISOString().slice(0, 10)).toBe("2023-06-01");
  });

  it("should list unlocked achievements before locked ones", () => {
    const list = [...achievementsFor([makeCommit("2020-01-01", { createdPaths: ["Dockerfile"] }, [{ path: "Dockerfile" }])]).values()];
    const firstLocked = list.findIndex((achievement) => !achievement.unlocked);
    expect(list.slice(firstLocked).every((achievement) => !achievement.unlocked)).toBe(true);
  });
});

describe("AI achievements", () => {
  it.each([
    ["spellbook", "CLAUDE.md"],
    ["spellbook", ".github/copilot-instructions.md"],
    ["spellbook", ".cursor/rules/style.mdc"],
    ["familiar-summoned", ".mcp.json"],
    ["familiar-summoned", ".claude/skills/deploy/SKILL.md"],
    ["familiar-summoned", ".claude/agents/reviewer.md"],
  ])("should unlock %s when %s is created", (id, path) => {
    const achievements = achievementsFor([makeCommit("2025-05-01", { createdPaths: [path] }, [{ path }])]);
    expect(achievements.get(id)?.unlocked).toBe(true);
  });

  it("should unlock Co-op Mode once enough commits have an AI co-author", () => {
    const coAuthors = ["Claude <noreply@anthropic.com>"];
    const commits = Array.from({ length: THRESHOLDS.aiCommits }, () => makeCommit("2025-05-01", { coAuthors }));
    expect(achievementsFor(commits).get("co-op-mode")?.unlocked).toBe(true);
    expect(achievementsFor(commits.slice(1)).get("co-op-mode")?.unlocked).toBe(false);
  });
});

describe("Factory achievements", () => {
  it("should unlock Poka-yoke when a blocking git hook is created", () => {
    const path = ".githooks/pre-commit";
    expect(achievementsFor([makeCommit("2026-02-01", { createdPaths: [path] }, [{ path }])]).get("poka-yoke")?.unlocked).toBe(true);
  });

  it("should unlock Kaizen on the fix that reached the threshold", () => {
    const fixes = Array.from({ length: THRESHOLDS.kaizenCommits }, (_, index) =>
      makeCommit(`2026-03-${String(index + 1).padStart(2, "0")}`, { subject: "fix: handle the empty state" }, [{ path: "src/a.ts" }, { path: "AGENTS.md" }]),
    );
    const kaizen = achievementsFor(fixes).get("kaizen");
    expect(kaizen?.unlocked).toBe(true);
    expect(kaizen?.unlockedAt?.toISOString().slice(0, 10)).toBe(`2026-03-${String(THRESHOLDS.kaizenCommits).padStart(2, "0")}`);
    expect(achievementsFor(fixes.slice(1)).get("kaizen")?.unlocked).toBe(false);
  });

  it("should unlock Token Miser on the commit that traded a rule for a test", () => {
    const commit = makeCommit("2026-04-01", {}, [
      { path: "CLAUDE.md", added: 0, deleted: 3 },
      { path: "src/format.test.ts", added: 30, deleted: 0 },
    ]);
    expect(achievementsFor([commit]).get("token-miser")?.unlockedAt?.toISOString().slice(0, 10)).toBe("2026-04-01");
  });
});

describe("Polyglot", () => {
  it("should unlock on the commit that brought in the fifth language", () => {
    const languages = ["a.ts", "b.py", "c.go", "d.rs", "e.rb"];
    const commits = languages.map((path, index) => makeCommit(`2024-0${index + 1}-10`, {}, [{ path, added: 300 }]));
    expect(achievementsFor(commits).get("polyglot")?.unlockedAt?.toISOString().slice(0, 10)).toBe("2024-05-10");
  });
});
