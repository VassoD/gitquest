import { describe, expect, it } from "vitest";
import { CO_AUTHOR_SEPARATOR, FIELD_SEPARATOR as F, parseGitLog, RECORD_SEPARATOR as R, resolveRenamedPath } from "./parse-git-log.js";

describe("parseGitLog", () => {
  const output = [
    `${R}abc123${F}Me@Example.com${F}Me Myself${F}2021-03-14T01:30:00+02:00${F}Claude <noreply@anthropic.com>${CO_AUTHOR_SEPARATOR}Sam <sam@example.com>${F}feat: add login`,
    "12\t3\tsrc/login.ts",
    "-\t-\tassets/logo.png",
    " create mode 100644 src/login.test.ts",
    "",
    `${R}def456${F}me@example.com${F}Me Myself${F}2021-03-15T10:00:00-05:00${F}${F}fix: typo`,
    "1\t1\tREADME.md",
  ].join("\n");

  it("should parse every commit with its files", () => {
    const commits = parseGitLog(output, "my-repo");
    expect(commits).toHaveLength(2);
    expect(commits[0]?.files).toEqual([
      { path: "src/login.ts", added: 12, deleted: 3, isBinary: false },
      { path: "assets/logo.png", added: 0, deleted: 0, isBinary: true },
    ]);
    expect(commits[0]?.repo).toBe("my-repo");
  });

  it("should keep the author's local hour and date instead of UTC", () => {
    const [first] = parseGitLog(output, "my-repo");
    expect(first?.localHour).toBe(1);
    expect(first?.localDate).toBe("2021-03-14");
    expect(first?.authoredAt.toISOString()).toBe("2021-03-13T23:30:00.000Z");
  });

  it("should lowercase emails so identities match", () => {
    expect(parseGitLog(output, "r")[0]?.authorEmail).toBe("me@example.com");
  });

  it("should record created files from the summary", () => {
    expect(parseGitLog(output, "r")[0]?.createdPaths).toEqual(["src/login.test.ts"]);
  });

  it("should read co-authors from the trailers", () => {
    const [first, second] = parseGitLog(output, "r");
    expect(first?.coAuthors).toEqual(["Claude <noreply@anthropic.com>", "Sam <sam@example.com>"]);
    expect(first?.subject).toBe("feat: add login");
    expect(second?.coAuthors).toEqual([]);
  });

  it("should skip records with a broken header", () => {
    expect(parseGitLog(`${R}onlyhash\n1\t1\ta.ts`, "r")).toEqual([]);
  });
});

describe("resolveRenamedPath", () => {
  it("should resolve braced renames", () => {
    expect(resolveRenamedPath("src/{old => new}/file.ts")).toBe("src/new/file.ts");
  });

  it("should resolve braced renames that remove a folder", () => {
    expect(resolveRenamedPath("src/{legacy => }/file.ts")).toBe("src/file.ts");
  });

  it("should resolve plain renames", () => {
    expect(resolveRenamedPath("a.ts => b.ts")).toBe("b.ts");
  });
});

describe("parseGitLog with rename detection", () => {
  it("should record the new path of a renamed file with only its real line changes", () => {
    const [commit] = parseGitLog(`${R}abc${F}me@example.com${F}Me${F}2025-07-30T10:00:00+02:00${F}refactor: rename\n0\t0\tsrc/{newspulse => intelply}/search.ts\n rename src/{newspulse => intelply}/search.ts (100%)`, "r");
    expect(commit?.files).toEqual([{ path: "src/intelply/search.ts", added: 0, deleted: 0, isBinary: false }]);
    expect(commit?.createdPaths).toEqual([]);
  });
});
