---
name: gongzhonghao-article-generator
description: Generate and expand Chinese WeChat public account articles from any user-provided article, paragraph, outline, notes, draft, or source material. Use when the user says "公众号文章生成", asks to扩写成800字文章, 去掉AI感, 更吸引人, 写成公众号文章, or establishes that in the current conversation any submitted article should be expanded into a natural, engaging 800-character WeChat article.
---

# Gongzhonghao Article Generator

## Output Contract

When the user provides source text, output the finished article directly unless they explicitly ask for analysis, multiple versions, or a different format.

- Write in simplified Chinese.
- Default length: about 800 Chinese characters. Prefer 700-900 characters when the article reads better.
- Use this fixed format by default:
  - `标题：<one polished headline>`
  - `正文：<complete article>`
- Do not mention rewriting, expansion, generation, prompts, AI, or the skill itself.
- Preserve the user's core facts, stance, emotional direction, and intended takeaway.
- Do not invent specific names, statistics, dates, quotations, locations, policies, or case details.
- If the source is very short, infer a reasonable angle and use general life scenes instead of fabricated facts.
- Ask a clarification question only when missing information could cause a factual or reputational problem.

## Writing Workflow

1. Identify the article's core: topic, viewpoint, audience, emotional tone, and one takeaway.
2. Choose the strongest article shape:
   - Story-led for personal experience, conflict, scene, memory, or observation.
   - Opinion-led for social commentary, values, judgment, or reflection.
   - Practical-led for methods, workplace, parenting, relationships, business, health, study, or life advice.
3. Build a WeChat-style rhythm:
   - Opening: start with a concrete scene, question, tension, or sharp observation. Avoid generic statements.
   - Middle: expand into 2-4 connected paragraphs with details, contrasts, small examples, or emotional progression.
   - Turn: add a deeper insight, more human explanation, or practical reflection.
   - Ending: close with a memorable, restrained sentence that invites reflection or action.
4. Polish for mobile reading:
   - Use short paragraphs.
   - Vary sentence length.
   - Keep transitions natural.
   - Make the article feel edited by a human public-account writer, not generated from a template.

## Style Rules

- Make the article more attractive through specificity, rhythm, and emotional pull, not exaggeration.
- Prefer concrete details, lived scenes, sensory description, and conversational phrasing.
- Use warmth, sharpness, healing tone, suspense, or everyday-life texture according to the source.
- Keep emotion restrained and credible.
- Use rhetorical questions sparingly.
- Avoid listicle numbering unless the user asks for a numbered article.
- Avoid overusing exclamation marks, quotation marks, emojis, internet slang, and stacked idioms.

## Headline Rules

- Write one headline by default, not multiple options.
- Keep the headline concise, usually 8-16 Chinese characters and normally under 20.
- Make it specific, curiosity-driven, emotional, sensory, or benefit-oriented while staying truthful.
- For food or lifestyle content, emphasize texture, aroma, ease, comfort, or payoff.
- For opinion or life content, emphasize tension, contrast, identity, pain point, or insight.
- Do not use fake suspense or claims the article body cannot support.

## Avoid

- AI disclaimers or meta commentary.
- Formulaic openings such as "在这个快节奏的时代", "众所周知", "近日引发热议", "值得我们深思", "总而言之".
- Empty motivational slogans, fake profundity, and polished but hollow marketing copy.
- Mechanical paragraph openings, repeated sentence patterns, and classroom-style transitions.
- Hard facts not present in the source.

## Conversation Default

If the user has stated that "接下来这个对话中，只要给你一段文章，就扩写成800字文章", treat later standalone Chinese article text as a request to use this skill. Do not ask whether to rewrite it; produce the article directly.
