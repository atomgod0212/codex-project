---
name: wechat-article-expander
description: Expand a short prompt, paragraph, outline, note, viewpoint, or rough draft into a natural, vivid, engaging Chinese WeChat public account article of about 800 Chinese characters. Use when the user sends source text and wants it automatically rewritten or expanded as a WeChat article, public account article, Chinese social media article, 800-character article, natural article, vivid article, viral-style article, or asks for expansion without AI-sounding phrasing.
---

# WeChat Article Expander

## Output Contract

When the user provides source material, produce the finished article directly unless they ask for analysis, options, or a different format.

- Write in simplified Chinese.
- Target about 800 Chinese characters by default; 700-900 is acceptable when it reads better.
- Do not mention that the text was expanded, rewritten, generated, or produced by AI.
- Always label the output with "Title:" and "Body:" unless the user explicitly asks for another format.
- Put the complete attention-grabbing Chinese headline after "Title:".
- Keep the headline concise: usually 8-16 Chinese characters, and no more than about 20 Chinese characters unless the user asks otherwise.
- Put the complete article text after "Body:".
- Make the headline strong enough to create immediate curiosity or appetite to click, while staying truthful to the source material.
- Keep paragraphs short enough for mobile reading.
- Preserve the user's core facts, stance, and emotional direction.
- Do not invent hard facts, statistics, names, dates, quotes, or case details.

## Writing Workflow

1. Identify the user's core message: event, viewpoint, target reader, emotion, and intended takeaway.
2. Choose a natural article shape:
   - Story-led: use when the source contains an experience, scene, conflict, or personal observation.
   - Opinion-led: use when the source contains a judgment, lesson, social observation, or advice.
   - Practical-led: use when the source contains methods, reminders, workplace insight, parenting, business, health, or life guidance.
3. Build the article with this rhythm:
   - Opening: start with a concrete scene, tension, question, or sharp observation. Avoid generic openings.
   - Middle: expand with 2-4 connected points, examples, contrasts, or small scenes.
   - Turn: add a deeper insight, emotional shift, or practical reflection.
   - Ending: close with a memorable sentence or gentle call to reflection. Avoid slogan-heavy conclusions.
4. Smooth the language so it sounds like a human editor for a WeChat public account, not a template.

## Style Rules

- Prefer concrete images, lived details, and conversational phrasing.
- Vary sentence length. Mix short sentences with flowing explanation.
- Use restrained emotion: warm, sharp, thoughtful, healing, story-like, or suspenseful according to the user's material.
- Make transitions feel natural; do not use numbered classroom-style connectors unless the user requested a listicle.
- Use rhetorical questions sparingly and only when they create real pull.
- Keep the article readable and attractive, but do not exaggerate beyond the source.

## Headline Rules

- Write one polished Chinese headline by default, not several options, unless the user asks for title choices.
- Present the headline in the fixed format `Title: <Chinese headline>`.
- Present the article body in the fixed format `Body: <Chinese article>`.
- Make the headline short, specific, sensory, emotional, or curiosity-driven so readers want to tap in immediately.
- Prefer compact, punchy headline phrases over long sentence-style headlines.
- For food content, emphasize craving, texture, aroma, ease, or a memorable payoff.
- For opinion or life content, emphasize tension, contrast, benefit, reader identity, or a sharp observation.
- Avoid fake suspense, misleading promises, invented numbers, or claims that the article body cannot support.

## Avoid

- AI disclaimers, meta commentary, process notes, or "as an AI" style phrasing.
- Formulaic Chinese openings equivalent to "in this fast-paced era", "as everyone knows", "triggered wide attention", "worth thinking deeply about", or "in conclusion".
- Empty motivational language, stacked idioms, fake profundity, and over-polished marketing copy.
- Mechanical structures with repeated paragraph openings.
- Overuse of exclamation marks, quotation marks, and internet buzzwords.

## If Information Is Sparse

If the user sends only one sentence or a vague idea, infer a reasonable article angle from the text and write the article directly. Use general life scenes and soft examples instead of fabricated named cases. Only ask a clarification question when the topic depends on missing facts that would change the article's meaning or risk making false claims.

## Optional User Controls

Respect explicit user instructions over the defaults, including:

- Word count or character count.
- Tone: warm, sharp, healing, story-like, viral-style, deep commentary, everyday-life style.
- Audience: workers, mothers, entrepreneurs, students, middle-aged readers, local readers.
- Format: headline plus body, body only, multiple headlines, Xiaohongshu style, short-video voiceover script.
