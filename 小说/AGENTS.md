# AGENTS.md instructions for E:\codex project\01-内容生产\小说

These AGENTS.md instructions replace all previously provided AGENTS.md instructions.

# ECC for Codex CLI

This supplements the root `AGENTS.md` with Codex-specific guidance.

## Model Recommendations

| Task Type | Recommended Model |
|-----------|------------------|
| Routine coding, tests, formatting | GPT 5.5 |
| Complex features, architecture | GPT 5.5 |
| Debugging, refactoring | GPT 5.5 |
| Security review | GPT 5.5 |

## Skills Discovery

Skills are auto-loaded from `.agents/skills/`. Each skill contains:

- `SKILL.md` — Detailed instructions and workflow
- `agents/openai.yaml` — Codex interface metadata

Available skills:

- `tdd-workflow` — Test-driven development with 80%+ coverage
- `security-review` — Comprehensive security checklist
- `coding-standards` — Universal coding standards
- `frontend-patterns` — React/Next.js patterns
- `frontend-slides` — Viewport-safe HTML presentations and PPTX-to-web conversion
- `article-writing` — Long-form writing from notes and voice references
- `content-engine` — Platform-native social content and repurposing
- `market-research` — Source-attributed market and competitor research
- `investor-materials` — Decks, memos, models, and one-pagers
- `investor-outreach` — Personalized investor outreach and follow-ups
- `backend-patterns` — API design, database, caching
- `e2e-testing` — Playwright E2E tests
- `eval-harness` — Eval-driven development
- `strategic-compact` — Context management
- `api-design` — REST API design patterns
- `verification-loop` — Build, test, lint, typecheck, security
- `deep-research` — Multi-source research with firecrawl and exa MCPs
- `exa-search` — Neural search via Exa MCP for web, code, and companies
- `claude-api` — Anthropic Claude API patterns and SDKs
- `x-api` — X/Twitter API integration for posting, threads, and analytics
- `crosspost` — Multi-platform content distribution
- `fal-ai-media` — AI image/video/audio generation via fal.ai
- `dmux-workflows` — Multi-agent orchestration with dmux

## MCP Servers

Treat the project-local `.codex/config.toml` as the default Codex baseline for ECC. The current ECC baseline enables GitHub, Context7, Exa, Memory, Playwright, and Sequential Thinking; add heavier extras in `~/.codex/config.toml` only when a task actually needs them.

ECC's canonical Codex section name is `[mcp_servers.context7]`. The launcher package remains `@upstash/context7-mcp`; only the TOML section name is normalized for consistency with `codex mcp list` and the reference config.

### Automatic config.toml merging

The sync script (`scripts/sync-ecc-to-codex.sh`) uses a Node-based TOML parser to safely merge ECC MCP servers into `~/.codex/config.toml`:

- **Add-only by default** — missing ECC servers are appended; existing servers are never modified or removed.
- **7 managed servers** — Supabase, Playwright, Context7, Exa, GitHub, Memory, Sequential Thinking.
- **Canonical naming** — ECC manages Context7 as `[mcp_servers.context7]`; legacy `[mcp_servers.context7-mcp]` entries are treated as aliases during updates.
- **Package-manager aware** — uses the project's configured package manager (npm/pnpm/yarn/bun) instead of hardcoding `pnpm`.
- **Drift warnings** — if an existing server's config differs from the ECC recommendation, the script logs a warning.
- **`--update-mcp`** — explicitly replaces all ECC-managed servers with the latest recommended config (safely removes subtables like `[mcp_servers.supabase.env]`).
- **User config is always preserved** — custom servers, args, env vars, and credentials outside ECC-managed sections are never touched.

## External Action Boundaries

Treat networked tools as read-only by default. Search, inspect, and draft freely within the user's requested scope, but require explicit user approval before posting, publishing, pushing, merging, opening paid jobs, dispatching remote agents, changing third-party resources, or modifying credentials.

When approval is ambiguous, produce a local plan or draft artifact instead of taking the external action. Preserve user config and private state unless the user specifically asks for a scoped change.

## Multi-Agent Support

Codex now supports multi-agent workflows behind the experimental `features.multi_agent` flag.

- Enable it in `.codex/config.toml` with `[features] multi_agent = true`.
- Define project-local roles under `[agents.<name>]`.
- Point each role at a TOML layer under `.codex/agents/`.
- Use `/agent` inside Codex CLI to inspect and steer child agents.

Sample role configs in this repo:

- `.codex/agents/explorer.toml` — read-only evidence gathering
- `.codex/agents/reviewer.toml` — correctness/security review
- `.codex/agents/docs-researcher.toml` — API and release-note verification

## Key Differences from Claude Code

| Feature | Claude Code | Codex CLI |
|---------|-------------|-----------|
| Hooks | 8+ event types | Not yet supported |
| Context file | CLAUDE.md + AGENTS.md | AGENTS.md only |
| Skills | Skills loaded via plugin | `.agents/skills/` directory |
| Commands | `/slash` commands | Instruction-based |
| Agents | Subagent Task tool | Multi-agent via `/agent` and `[agents.<name>]` roles |
| Security | Hook-based enforcement | Instruction + sandbox |
| MCP | Full support | Supported via `config.toml` and `codex mcp add` |

## Security Without Hooks

Since Codex lacks hooks, security enforcement is instruction-based:

1. Always validate inputs at system boundaries.
2. Never hardcode secrets — use environment variables.
3. Run `npm audit` / `pip audit` before committing.
4. Review `git diff` before every push.
5. Use `sandbox_mode = "workspace-write"` in config.

# Project Novel Rules

These project-specific rules apply to the local novel project `第七码头没有返航船`, especially requests to 续写, 下一章, 重写章节, 保存 txt, or match the existing suspense style.

## Core Writing Rules

- Draft chapter text in chat first. Do not write or overwrite `.txt` files until the user explicitly confirms.
- Each chapter must be more than 2000 and less than 2500 Chinese characters. Treat this as a hard range, not an approximate target.
- Start every正文 paragraph with two full-width spaces: `　　`.
- Do not output indent-only blank paragraphs. Paragraph separators must be empty lines, and every line that starts with `　　` must contain actual story text.
- After confirmation, save the chapter to `01_第七码头没有返航船/02_正文_续写章节/` as a `.txt` file.
- The file name may include the chapter number for organization, but avoid chapter-number or meta wording inside the story body unless it is the title.

## Style Rules

- Use 阮舷 first person.
- Keep sentences short, cold, restrained, and pressure-driven.
- Build horror through rules, systems, names, records, permissions, signatures, delivery, and identity confirmation.
- Avoid exposition dumps, monster fights, cultivation-like “斗法”, or characters explaining the whole truth.
- Preserve the “确认” mechanism: red pen, names, relationships, source, contact, signatures, permissions, inheritance, and receipt can all become confirmation.

## Continuation Workflow

1. Continue directly from the previous chapter hook.
2. Draft only in chat.
3. Before presenting the draft, keep the chapter inside the hard 2000-2500 Chinese-character range; aim for 2100-2400 to avoid boundary misses.
4. Wait for the user's confirmation or revision request.
5. Only after confirmation, write the accepted text to `01_第七码头没有返航船/02_正文_续写章节/`.
6. Verify the saved file can be read as UTF-8, paragraph indentation is preserved, and the chapter remains within the hard length range.

## Avoid

- Do not use out-of-story labels such as “第18章证据”, “本章记录”, “第几节”, or any file/chapter-management wording inside character actions.
- Do not let characters name files with chapter numbers or author-facing terms.
- Use in-world evidence names instead, such as `船票签收异常`, `夜班异常录音`, `收发记录备份`, or `旧船票记录`.

# 爆款网文写作规则（基于热门书拆解）

> 本节适用于后续新开书、大纲、章纲和正文写作。如与用户当次要求、特定书籍设定或上方的项目专属规则冲突，以用户要求和具体项目规则为准。

## 总目标

不复制某一本热门书，而是学习多本爆款作品反复出现的读者回报机制，用全新的人物、世界、设定和语言实现同类阅读快感。

## 一、开篇必须建立强问题

- 第一章不从无冲突的普通日常开始。
- 开篇优先投放：异常画面、身份危机、死局规则、被背叛、重生倒计、被误解或极端任务。
- 前3章必须让读者明白：主角遇到了什么、为什么不能逃、他将如何反应。
- 新世界观不在开头一次性讲完，先用具体证据和行动让读者感到异常，再逐步解释。

## 二、卖点必须具体

不满足于“系统、重生、玄幻、穿越”这类笼统标签，必须说清楚核心机制：

- 能力怎么运转？
- 主角如何立即利用？
- 使用代价和限制是什么？
- 第一次收益在哪一章落地？

## 三、主角必须主动

- 主角必须在前30章内做出一次不可逆的主动选择。
- 不让主角只是被追、被救、被误解或等待金手指发放。
- 主角的职业、知识、性格或记忆必须变成破局方法，不只是背景贴标。

## 四、能力必须同时带回报与限制

- 能力出现后，尽快用于一个小成功、小打脸、小收获或规则突破。
- 每个金手指必须有清晰代价：时间限制、资源消耗、使用条件、暴露风险、关系代价或身份代价。
- 代价不是为了虐主角，而是为了让每一次胜利都有压力。

## 五、情绪必须周期性回收

每个剧情模块按照：

`目标` → `阻力` → `规则/误导` → `主角行动` → `代价` → `回报` → `新问题`

小回报可以是爽点、打脸、揭秘、能力、收获、情感守护或新信息，但不能长期只铺垫不结算。

## 六、小问题必须升级为大问题

- 街区危机升级为城市危机。
- 个人仇恨升级为阵营冲突。
- 一局游戏升级为世界规则。
- 一个家庭秘密升级为主角的身份和世界真相。

每次解决后必须留下一个更大、但与当前行动有因果关系的新问题。

## 七、关系是情绪根基

- 主要人物关系必须影响决策，不只是交代人名。
- 至少建立一条守护、背叛、复仇、误会、师徒或队伍线。
- 第一个大高潮除了证明主角变强，还应让读者知道他想保护什么。

## 八、文笔必须服务阅读速度

- 紧张处用短句、独立动作和可视化细节。
- 普通场景用口语、反差、轻松对话调节奏。
- 用动作、光线、气味、声音、身体反应替代“他很害怕、她很生气”。
- 每句对话至少改变信息、关系、冲突或决策之一。
- 章尾优先使用新证据、新决策、新危机或情绪改变，少用笼统的“更大危险即将来临”。

## 九、创作流程

1. 先确定平台、读者和一句话卖点。
2. 设计主角的主动优势与金手指限制。
3. 设计前3章：强问题、第一次行动、第一次回报、新问题。
4. 设计前30章的三至五个剧情模块，每个模块都有回报。
5. 设计一条关系情绪根线，与主线同步升级。
6. 写完黄金三章后，以读者角度检查：卖点是否兑现，回报是否足够，章尾是否还有必读理由。

## 十、不可直接照搬

- 不复制任何作品的人物、地名、专有名词、标志性台词、设定组合或连续桥段。
- 不把一本书的热度当成可复制证明，要以多本书重复出现的模式为可借鉴信号。
- 不把金手指当成写作本身，没有主角决策、情绪代价和持续回报，单纯设定不能构成爆款。

## 十一、爆款自检清单

- 第1章是否有强问题？
- 前3章是否完成第一次行动与回报？
- 主角是否有主动优势？
- 金手指是否有限制与代价？
- 每个剧情模块是否有结算？
- 结算后是否产生新问题？
- 人物关系是否真正影响决策？
- 文笔是否有可识别的节奏和语感？
- 前30章是否存在连续无回报区段？
- 是否只学机制而没有复制原作表面元素？
