# Feishu Knowledge Base Workspace

This folder is the local workspace for the Feishu knowledge base `atom个人知识库`.

## Directory Rules

Use the three top-level folders below for all local knowledge-base files:

1. `01-原始资料素材/`
   - Store collected raw materials here.
   - Use category subfolders for knowledge topics, not file types.
   - Keep files as close to the original source as possible.
   - Do not rewrite, summarize, or merge raw materials in this folder.

2. `02-我的知识点/`
   - Store knowledge-point files manually added by the user here.
   - Use category subfolders for knowledge topics, not file types.
   - Keep the user's wording and thinking structure unless explicitly asked to polish or reorganize it.
   - Do not mix AI-organized summaries into this folder.

3. `03-整理后知识点/`
   - Store AI-organized knowledge-point files here.
   - Use category subfolders for knowledge topics, not file types.
   - Files here should be cleaned, structured, deduplicated, and ready for reuse.
   - When a file is derived from raw materials or user notes, preserve source references whenever available.

## Current Category Subfolders

`01-原始资料素材/`:
- `01-植物造景知识/`
- `02-股票知识/`

`02-我的知识点/`:
- `01-植物造景知识/`
- `02-股票知识/`

`03-整理后知识点/`:
- `01-植物造景知识/`
- `02-股票知识/`

## Operating Guidelines

- Before adding a file, choose the correct top-level folder by file purpose: raw source, user-added note, or organized output.
- Within each top-level folder, classify files by their knowledge topic. Do not create categories based on file format, source channel, or media type.
- Use the matching numbered topic folder across all three top-level folders. The current topics are `01-植物造景知识` and `02-股票知识`.
- If a future topic does not fit, create the same new numbered topic folder under all three top-level folders.
- Prefer clear filenames that include the topic and date when useful, for example `AI工具调研-2026-07-10.md`.
- Do not store secrets, access tokens, app secrets, cookies, or private credentials in this workspace.
- Keep `feishu-kb.json` as non-sensitive connection metadata only.

## Temporary Chat Knowledge Workflow

For this chat, treat standalone knowledge-point summaries as temporary by default unless the user explicitly asks to add them to the personal knowledge base.

- Store temporary original materials in `11-本对话临时知识点/原始资料/`.
- Store temporary summaries in `11-本对话临时知识点/总结/`.
- Do not automatically write temporary summaries into `03-整理后知识点/`.
- Do not automatically upload temporary summaries to the Feishu knowledge base.
- Only after the user explicitly approves a specific knowledge point, copy or adapt it into `03-整理后知识点/` and upload it to `atom个人知识库`.

## Incoming Knowledge Workflow

When the user sends collected material or a self-written knowledge point in this chat, handle it as a knowledge-base intake unless the user says otherwise.

1. Identify the input type and category.
   - Classify the category by knowledge topic, not by file format.
   - Collected source material goes to `01-原始资料素材/<numbered-topic>/`.
   - A knowledge point written by the user goes to `02-我的知识点/<numbered-topic>/`.
   - An organized output goes to `03-整理后知识点/<numbered-topic>/`.
   - When a new topic is needed, create its matching numbered folder in all three top-level folders.
2. Preserve the incoming material locally before organizing it. Do not overwrite the original source or the user's original note.
3. Produce a separate, reusable Markdown knowledge document in `03-整理后知识点/<numbered-topic>/`.
   - Use a clear title, concise summary, structured key points, and source references when available.
   - Clearly distinguish facts from interpretations or suggestions.
4. Upload the organized document to the Feishu knowledge base `atom个人知识库` after local output is complete.
   - Use the authenticated Feishu user identity and target the configured knowledge-base space in `feishu-kb.json`.
   - Create uploaded knowledge-base documents under the configured home/root page node (`首页`) by default, not at the knowledge-space root.
   - By default, upload the organized document, not the raw source or the user's unedited note.
   - Do not upload when the user explicitly asks for local-only storage, a draft, or a review before publishing.
5. Report the local paths and the resulting Feishu document/node link or identifier after a successful upload.

## File Naming

- Prefer `主题-YYYY-MM-DD.md` for notes and organized documents.
- For multiple documents on the same topic and date, add a short differentiator, for example `主题-案例-2026-07-10.md`.
