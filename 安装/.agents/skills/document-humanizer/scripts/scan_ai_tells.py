#!/usr/bin/env python3
"""Scan Chinese documents for common AI-like writing tells.

The script reports patterns only. It does not rewrite text.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path


FILLER_PHRASES = [
    "在当今时代",
    "众所周知",
    "值得我们深思",
    "总而言之",
    "不可否认的是",
    "更为重要的是",
    "与此同时",
    "进一步",
    "此外",
    "因此",
    "通过",
    "围绕",
    "聚焦",
    "依托",
    "基于",
    "赋能",
    "闭环",
    "抓手",
    "高质量发展",
    "能力建设",
    "价值提升",
    "多维协同",
]

VALUE_WORDS = [
    "重要",
    "深刻",
    "显著",
    "全面",
    "有效",
    "有力",
    "持续",
    "积极",
    "充分",
    "不断",
    "切实",
    "扎实",
]

ABSTRACT_SUFFIXES = [
    "机制",
    "体系",
    "能力",
    "建设",
    "发展",
    "优化",
    "提升",
    "赋能",
    "协同",
    "治理",
    "管理",
    "服务",
    "保障",
]


def read_text(path: Path) -> str:
    for encoding in ("utf-8-sig", "utf-8", "gb18030"):
        try:
            return path.read_text(encoding=encoding)
        except UnicodeDecodeError:
            continue
    return path.read_text(errors="replace")


def split_paragraphs(text: str) -> list[str]:
    raw = re.split(r"\n\s*\n|\r\n\s*\r\n", text)
    return [p.strip() for p in raw if p.strip()]


def chinese_len(text: str) -> int:
    return len(re.findall(r"[\u4e00-\u9fff]", text))


def count_terms(text: str, terms: list[str]) -> list[tuple[str, int]]:
    hits = []
    for term in terms:
        n = text.count(term)
        if n:
            hits.append((term, n))
    return sorted(hits, key=lambda x: (-x[1], x[0]))


def abstract_chain_score(paragraph: str) -> int:
    score = 0
    tokens = re.findall(r"[\u4e00-\u9fff]{2,8}", paragraph)
    for token in tokens:
        if any(token.endswith(suffix) for suffix in ABSTRACT_SUFFIXES):
            score += 1
    return score


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print("Usage: scan_ai_tells.py <text-or-markdown-file>", file=sys.stderr)
        return 2

    path = Path(argv[1])
    if not path.exists():
        print(f"File not found: {path}", file=sys.stderr)
        return 2

    text = read_text(path)
    paragraphs = split_paragraphs(text)
    total_chars = chinese_len(text)

    print(f"# AI-like Writing Scan: {path}")
    print(f"- Chinese characters: {total_chars}")
    print(f"- Paragraphs: {len(paragraphs)}")

    filler_hits = count_terms(text, FILLER_PHRASES)
    value_hits = count_terms(text, VALUE_WORDS)

    print("\n## High-frequency filler")
    if filler_hits:
        for term, count in filler_hits[:30]:
            print(f"- {term}: {count}")
    else:
        print("- None found")

    print("\n## Generic value words")
    if value_hits:
        for term, count in value_hits[:30]:
            print(f"- {term}: {count}")
    else:
        print("- None found")

    print("\n## Paragraph rhythm")
    lengths = [chinese_len(p) for p in paragraphs]
    if lengths:
        avg = sum(lengths) / len(lengths)
        near_avg = sum(1 for n in lengths if avg * 0.8 <= n <= avg * 1.2)
        print(f"- Average paragraph length: {avg:.1f} Chinese chars")
        print(f"- Paragraphs within +/-20% of average: {near_avg}/{len(lengths)}")
        if len(paragraphs) >= 5 and near_avg / len(lengths) >= 0.65:
            print("- Warning: paragraph lengths are unusually uniform")
    else:
        print("- No paragraphs found")

    print("\n## Dense abstract paragraphs")
    dense = []
    for i, paragraph in enumerate(paragraphs, start=1):
        score = abstract_chain_score(paragraph)
        if score >= 6:
            dense.append((i, score, paragraph[:80].replace("\n", " ")))
    if dense:
        for index, score, preview in dense[:20]:
            print(f"- Paragraph {index}: abstract score {score}; {preview}")
    else:
        print("- None found")

    print("\n## Suggested next edit")
    print("- Reduce repeated filler and generic value words first.")
    print("- Rewrite dense abstract paragraphs with actor + action + object + result.")
    print("- Break uniform paragraph rhythm and remove repeated paragraph templates.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
