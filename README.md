# gitquest

Turn your git history into an RPG save file.

gitquest scans every repo on your machine, finds the commits you authored since day one, and shows you what you actually achieved: your first test, the week you shipped your first Dockerfile, the 140-file refactor you forgot about, the languages you picked up along the way. Then it gives you a card to show it off on your GitHub profile.

It runs locally. Your code and history never leave your machine. The only thing ever uploaded is the SVG cards, and only when you ask for it with `--publish`.

## What you get

- **Character sheet**: level, XP and a class (Frontend Illusionist, Backend Blacksmith, Test Paladin, Mobile Ranger, Lore Keeper...) based on what you write. See [classes](#classes).
- **Journey map**: every week since your first commit, with gold "boss fight" weeks where you unlocked something.
- **Achievements**: 20 of them, from First Blood (your first test) to Refactor Boss (100+ files in one commit). Locked ones show your progress. See [the full list](#achievements).
- **Quest log**: one chapter per year, written from your stats.
- **README cards**: a player card, an achievement strip and a mini badge, as SVG.

## Achievements and classes

### Achievements

| Achievement | Rarity | How to unlock it |
| --- | --- | --- |
| First Blood | Rare | Write your first test (`*.test.*`, `*.spec.*`, `__tests__/`, `_test.go`, `test_*.py`). |
| Works On My Machine | Rare | Ship your first Dockerfile or Compose file. |
| Pipeline Architect | Rare | Set up your first CI pipeline (GitHub Actions, GitLab CI or CircleCI). |
| Schema Whisperer | Common | Write your first database migration (a file in a `migrations/` folder). |
| Type Safe | Common | Write your first TypeScript file. |
| Spellbook | Rare | Write your first instructions for an AI coding agent (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.cursorrules`, `.cursor/rules/`, `.github/copilot-instructions.md`). |
| Familiar Summoned | Epic | Build your first AI agent tooling: an MCP config (`.mcp.json`), a skill (`SKILL.md`), or a Claude Code agent, command or hook in `.claude/`. |
| Code Janitor | Epic | Delete 10,000 lines. Less is more. |
| Refactor Boss | Legendary | Edit 100+ files in a single commit. |
| Polyglot | Epic | Write real code in 5 languages, at least 200 lines each. Config and markup like YAML or HTML don't count. |
| Night Owl | Common | Make 100 commits between midnight and 5am. |
| Weekend Warrior | Common | Make 100 commits on a Saturday or Sunday. |
| Unbroken | Epic | Commit 30 days in a row. |
| Centurion | Rare | Reach 1,000 commits. |
| Co-op Mode | Rare | Make 100 commits co-authored with an AI: Claude, Copilot, Cursor, Codex, Gemini, Devin and others, read from `Co-authored-by` trailers. |
| Clear Messenger | Rare | Write 100 [conventional commit](https://www.conventionalcommits.org) messages (`feat:`, `fix:`...). |
| Veteran | Epic | Commit code in 5 different years. |
| Poka-yoke | Rare | Commit your first hook that can block a mistake: a `pre-commit`, `pre-push` or `commit-msg` hook in `.githooks/` or `.husky/`, a pre-commit or lefthook config, or an agent hook in `.claude/hooks/` or `.cursor/hooks.json`. Hooks that only report, like `post-commit`, don't count. |
| Kaizen | Epic | Make 10 fixes (`fix:` commits) that also change the factory: agent rules, skills or hooks. |
| Token Miser | Legendary | In one commit, shrink an agent rule or skill and grow a script, test, linter rule or hook. A rule the model had to remember becomes one it can't skip. |

The last three come from compound engineering: every fix should also improve the factory that writes the code. They only see what is committed, so hooks and rules kept in `~/.claude` or `.claude/settings.json` don't count.

### Classes

Most classes come from the lines you added, grouped by the kind of code. AI Summoner looks at your commits instead. The first rule that matches wins.

| Class | Rule |
| --- | --- |
| AI Summoner | Half or more of your commits from the last year are co-authored with an AI (at least 20 commits). |
| DevOps Warlock | 25%+ infra: Shell, YAML, Terraform, Dockerfiles. |
| Data Alchemist | 25%+ data: SQL, R, notebooks. |
| Mobile Ranger | 25%+ mobile: Swift, Dart, or anything under `ios/` or `android/`. |
| Test Paladin | 25%+ test files. |
| Lore Keeper | 25%+ docs: Markdown and reStructuredText. Changelogs don't count. |
| Pixel Painter | 60%+ frontend, with stylesheets making up 40%+ of it. |
| Frontend Illusionist | 60%+ frontend: components, stylesheets, HTML, and TypeScript or JavaScript outside server folders. |
| Backend Blacksmith | 60%+ backend: Python, Go, Java, PHP and the like, plus TypeScript or JavaScript in server folders (`api/`, `server/`, `*-backend/`...) or NestJS-style files (`*.controller.ts`...). |
| Full-Stack Artificer | 25%+ frontend and 25%+ backend. |
| Code Adventurer | Everything else. |

## Quick start

Requires Node 20+ and git.

```sh
git clone <this repo> && cd gitquest
npm install
npm run dev
```

gitquest asks you three things:

1. **Where your repos are.** One or more folders, like `~/code`.
2. **Which emails are yours.** It lists every author it found and pre-ticks the ones that match your git config (same email, same name, or your GitHub noreply address). Press `space` to toggle one, `a` to toggle all, `enter` to confirm.
3. **Whether to open the report.**

That's it. The report and the README cards land in `gitquest-report/`. To put the card on your GitHub profile, see [Adding the card to your GitHub profile](#adding-the-card-to-your-github-profile).

## Scanning a whole GitHub account

Repos you never cloned, or cloned on another laptop, can be pulled straight from GitHub:

```sh
npm run dev -- --github <your-username>
```

gitquest finds every repo that holds your commits and keeps a light copy of each in `~/.cache/gitquest/github/` (or `$XDG_CACHE_HOME/gitquest/github/`). The copy holds the commit history but no file contents. Once you've picked your emails, gitquest downloads only the file versions your own commits touched, since that's all it needs to count lines. A busy repo you made a handful of commits to costs a few MB instead of hundreds. Later runs only fetch what changed. Caches made by older versions of gitquest are replaced by light copies on the next run.

Which repos count:

- **Repos you own**, always, even forks, since your work there may sit on branches GitHub does not index.
- **Repos owned by others that you committed to**: open source projects, and org or shared repos. Being a member of an org is not enough. A repo you can read but never committed to is skipped.

Private repos and your org work need a token for your account: set `GITHUB_TOKEN` (or `GH_TOKEN`), or log in with `gh auth login`. Without one, only public repos you own are scanned. With a token for a different account, you get that account's public repos plus the public projects it contributed to.

GitHub only links a commit to you when its email is on your GitHub account. If you committed to someone else's repo with an email you never added to GitHub, that repo won't be found. Adding the email in GitHub's settings fixes it.

Also good to know:

- **Local folders still work** alongside it: `npm run dev -- ~/code --github you`. Commits found in both places are counted once.
- **Your GitHub noreply emails** (`you@users.noreply.github.com` and `12345+you@...`) are pre-ticked in the email picker, and used by default with `--no-input`.

The token is only sent to GitHub. It is passed to git through the environment, so it is never written into the cached clones.

To start from scratch, delete the cache with `rm -rf ~/.cache/gitquest`. The next run clones everything again.

## Scripting and CI

Every question has a flag, so you can skip the prompts:

```sh
npm run dev -- ~/code ~/work -e me@personal.dev -e me@company.com --no-input
```

| Flag | Description |
| --- | --- |
| `-g, --github <user>` | Scan every repo of this GitHub account, on top of any folders you pass. |
| `-e, --email <email>` | An email you commit with. Repeat for each one. Skips the email picker. |
| `-n, --name <name>` | Player name shown on the report. Defaults to `git config user.name`. |
| `-o, --out <folder>` | Output folder. Default `gitquest-report`. |
| `-d, --depth <n>` | How deep to look for repos under each folder. Default 4. |
| `--publish` | Commit the cards to your GitHub profile repo and show the player card in its README. |
| `--list-emails` | Print every author email found, with commit counts. |
| `--no-input` | Never prompt. Uses the current folder and your global `git config user.email` unless you pass them. |

Prompts are also skipped automatically when there is no terminal or when `CI` is set.

## Adding the card to your GitHub profile

GitHub shows the README of your profile repo, the one named after you (`github.com/<you>/<you>`), at the top of your profile. One command puts your cards there:

```sh
npm run dev -- --github <you> --publish
```

gitquest commits `card.svg`, `achievements.svg` and `badge.svg` into a `gitquest/` folder of that repo, in a single commit, straight through the GitHub API. There's nothing to clone. If the README doesn't show a gitquest card yet, the player card is added at the end. Move the line wherever you like, or swap it for another card: gitquest leaves the README alone once it links any file in `gitquest/`. Run the same command again to refresh your stats. When nothing changed, nothing is committed.

It needs a token for your own account that can write to the repo. `gh auth login` gives you one. If the profile repo doesn't exist yet, create a public repo named after your username on GitHub first.

You can also do it by hand: copy the SVGs from the report folder into a `gitquest/` folder of the profile repo and add this to its README:

```md
![gitquest](./gitquest/card.svg)
```

## How it works

- `src/cli`: argument parsing, the interactive prompts and the progress animation.
- `src/scan`: finds repos, runs `git log --numstat --summary` and parses it.
- `src/github`: lists an account's repos through the GitHub API, keeps light clones of them (history without file contents) in the cache, and publishes the cards to the profile repo.
- `src/identity`: groups commits by author and guesses which emails are yours.
- `src/analyze`: stats, "firsts" detection, achievements, level and yearly chapters. Lockfiles, `node_modules`, build output and vendored code are ignored so they don't inflate your numbers.
- `src/report`: renders the HTML report and SVG cards.
- `src/shared`: small helpers used across modules, like running async work with a concurrency limit.

Commits that show up in several clones are counted once.

## Development

```sh
npm test          # unit tests
npm run typecheck
npm run build     # compiles to dist/
```

## Roadmap

- GitHub Action that regenerates the card weekly
- PRs, reviews and issues from the GitHub API
- Optional AI-written chapter stories
- Shareable image export

## License

MIT
