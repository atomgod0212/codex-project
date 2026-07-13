---
name: novel-continuation
description: Use when continuing or revising chapters for the local novel project “第七码头没有返航船”, especially requests to 续写, 下一章, 重写章节, 保存 txt, or match the existing suspense style.
---

# Novel Continuation

## Core Rules

- Draft chapter text in chat first. Do not write or overwrite `.txt` files until the user explicitly confirms.
- Each chapter must be more than 2000 and less than 2500 Chinese characters. Treat this as a hard range, not an approximate target.
- Start every正文 paragraph with two full-width spaces: `　　`.
- Do not output indent-only blank paragraphs. Paragraph separators must be empty lines, and every line that starts with `　　` must contain actual story text.
- After confirmation, save the chapter to `01_第七码头没有返航船/02_正文_续写章节/` as a `.txt` file.
- The file name may include the chapter number for organization, but avoid chapter-number/meta wording inside the story body unless it is the title.

## Style

- Use 阮舟 first person.
- Keep sentences short, cold, restrained, and pressure-driven.
- Build horror through rules, systems, names, records, permissions, signatures, delivery, and identity confirmation.
- Avoid exposition dumps, monster fights, cultivation-like “斗法”, or characters explaining the whole truth.
- Preserve the “确认” mechanism: red pen, names, relationships, source, contact, signatures, permissions, inheritance, and receipt can all become confirmation.

## Continuation Workflow

1. Continue directly from the previous chapter hook.
2. Draft only in chat.
3. Before presenting the draft, keep the chapter inside the hard 2000-2500 Chinese-character range; aim for 2100-2400 to avoid boundary misses.
4. Wait for the user’s confirmation or revision request.
5. Only after confirmation, write the accepted text to `01_第七码头没有返航船/02_正文_续写章节/`.
6. Verify the saved file can be read as UTF-8, paragraph indentation is preserved, and the chapter remains within the hard length range.

## Avoid

- Do not use out-of-story labels such as “第18章证据”, “本章记录”, “第几节”, or any file/chapter-management wording inside character actions.
- Do not let characters name files with chapter numbers or author-facing terms.
- Use in-world evidence names instead, such as `船票签收异常`, `夜班异常录音`, `收发记录备份`, or `旧船票记录`.
