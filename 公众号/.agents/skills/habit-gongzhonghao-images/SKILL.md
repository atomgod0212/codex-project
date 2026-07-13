---
name: habit-gongzhonghao-images
description: Generate habit-themed WeChat public account image-article packages with rewritten under-20-character suspense titles, simple high-quality JPG image cards, a Word document containing an about-100-character贴图说明, a strong first cover, and human friendly copy. Use when the user asks for habit direction公众号内容, 习惯类公众号, 标题带数字和悬疑感, JPG图片形式表达内容, Word文档, 公众号贴图文案, 去AI感文案, or reusable WeChat image-text content packs.
---

# Habit Gongzhonghao Images

## Output Goal

Create a complete habit-themed WeChat public account package in a new folder under the current 公众号 workspace. The package must include:

- A rewritten, curiosity-driven title within 20 Chinese characters.
- Image-first content: one JPG cover image plus concise JPG content image pages.
- A Word `.docx` document containing only an about-100-character posting note for the WeChat image article.
- A warm posting note around 90-110 Chinese characters.
- Human, friendly wording with no generic AI-sounding claims.
- A manifest file listing every generated asset and the posting copy.

## Quick Start

Use the bundled generator for a first draft:

```powershell
python .agents/skills/habit-gongzhonghao-images/scripts/generate_habit_pack.py --topic "变美习惯" --angle beauty --count 8 --out "04-习惯公众号"
```

Then review and lightly humanize the generated copy before final delivery. If the user provides a specific audience, tone, title, or habit list, pass those choices into the generation process and overwrite weak defaults.

## Workflow

1. Choose a concrete angle: beauty, sleep, energy, self-discipline, anxiety relief, money habits, social habits, focus, health, or a user-provided niche.
2. Treat the user's title as a subject, not final copy. Rewrite it into a title under 20 Chinese characters using the title rules in `references/style-guide.md`; pick the strongest one unless the user asked for options.
3. Build image pages:
   - Page 1: JPG cover with a strong hook, large number, and suspense line.
   - Pages 2-N: two habits per JPG; each uses only a number, a short heading, and one plain explanation.
   - Final JPG: soft closing line or save/share reminder if useful.
4. Keep every page skimmable on mobile. Avoid dense paragraphs.
5. Generate or update the output folder with `.jpg` image files, one simple `.docx` Word document, and a `manifest.md`.
6. Visually review the cover, one representative content page, and the ending page before delivery. Check title fitting, text alignment, spacing, line breaks, and clipping; revise any page with an awkward standalone punctuation line or inconsistent alignment.
7. Verify the folder contains the JPG cover, all JPG content pages, the Word document, a title under 20 characters, and an about-100-character posting note.

## Copy Rules

- Use specific daily-life phrasing: "睡前刷到停不下来", "早上第一口先喝甜的", "总觉得明天再说".
- Avoid slogans such as "开启自律人生", "赋能成长", "高能干货", "底层逻辑".
- Avoid medical certainty. Say "可能更容易", "很多人会", "先试试".
- Keep the voice like a close friend reminding the reader, not a teacher grading them.
- Do not shame the reader. Use "看看有没有你也中招的" instead of "你必须改掉".

## Image Direction

Use clean vertical JPG cards at 1080 x 1440. The cover must use the user-approved structure: the top one-third is a large, centered, bold black title that visually fills both sides, with no punctuation symbols. Use a natural two-line break rather than punctuation to separate the thought. Let short titles use a larger font while always fitting inside the cover width. Put one compact, centered, dark-gray subline close to the top of the illustration panel; do not use a long paragraph there. Place the sample illustration near the top of the panel so it reads as one compact title-and-image group. The lower two-thirds is a large illustration panel. First select the matching high-resolution user-provided 月薪喵 sample from `04-习惯公众号/样图` and use it directly; do not redraw, vectorize, or remove its white paper background. Trim only the excess outer paper margin, then scale the sample so the visible cat body has nearly the same visual width as the cover title. Choose the panel color to blend with the selected sample, using white when the sample background is white. Only fall back to the cached SVG crop under `assets/monthly-cat-vectors/` when no matching sample exists. Content pages must use the simple reference-style information layout: only the blue top bar is centered; all green number blocks, habit headings, and explanation text are left aligned. Put two habits on each content page, with a single concise explanation under each heading. Do not include action tips, focus blocks, decorative borders, or extra modules.

The script outputs JPG directly for WeChat upload. It also creates a simple Word `.docx` containing only the short posting note to paste with the images. Ending pages follow the same alignment convention as content pages: only the blue top bar is centered, while body copy and the “小提醒” section are left aligned. Use `公众号：小妍爱自己` as the bottom account identifier on every future image; content pages may prefix it with their group number.

## Resources

- Read `references/style-guide.md` when writing or editing titles, page copy, or visual direction.
- Run `scripts/generate_habit_pack.py` when producing a new reusable content package.
- Use the `returns` angle for women's life-investment topics covering time, body, money, and daily order; use the hard-hat monthly-cat sample for this angle.
