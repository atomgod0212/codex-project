"""Collect public Fanqie book metadata, covers, and catalogs (not chapter text)."""

from __future__ import annotations

import argparse
import csv
import json
import re
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
PAGE_PATTERN = re.compile(r'"page":(\{.*?\}),"reader":', re.DOTALL)
INVALID_FILENAME = re.compile(r'[<>:"/\\|?*]')


def safe_directory_name(value: str) -> str:
    return INVALID_FILENAME.sub("_", value).rstrip(". ")


def extract_page_state(html: str) -> dict[str, Any]:
    match = PAGE_PATTERN.search(html)
    if not match:
        raise ValueError("Fanqie page state was not found")
    payload = re.sub(r":undefined(?=[,}])", ":null", match.group(1))
    page = json.loads(payload)
    if not page.get("bookId") or not page.get("bookName"):
        raise ValueError("Fanqie page state is incomplete")
    return page


def flatten_catalog(page: dict[str, Any]) -> list[dict[str, Any]]:
    chapters: list[dict[str, Any]] = []
    for volume in page.get("chapterListWithVolume") or []:
        if isinstance(volume, list):
            fallback_volume = ""
            volume_chapters = volume
        else:
            fallback_volume = volume.get("label") or volume.get("name") or volume.get("volumeName") or ""
            volume_chapters = volume.get("value") or []
        for chapter in volume_chapters:
            chapters.append(
                {
                    "order": int(chapter.get("realChapterOrder") or len(chapters) + 1),
                    "item_id": str(chapter.get("itemId") or ""),
                    "title": chapter.get("title") or "",
                    "volume": chapter.get("volume_name") or fallback_volume,
                    "first_pass_time": chapter.get("firstPassTime") or "",
                    "is_locked": bool(chapter.get("isChapterLock")),
                    "need_pay": bool(chapter.get("needPay")),
                    "is_paid_publication": bool(chapter.get("isPaidPublication")),
                    "is_paid_story": bool(chapter.get("isPaidStory")),
                }
            )
    return chapters


def validate_book_bundle(directory: Path, expected_chapters: int) -> list[str]:
    errors: list[str] = []
    for name in ("metadata.json", "catalog.json", "catalog.csv"):
        if not (directory / name).is_file():
            errors.append(f"missing {name}")
    try:
        catalog = json.loads((directory / "catalog.json").read_text(encoding="utf-8"))
        if len(catalog) != expected_chapters:
            errors.append(f"catalog count {len(catalog)} != {expected_chapters}")
    except (OSError, json.JSONDecodeError) as exc:
        errors.append(f"invalid catalog.json: {exc}")
    return errors


def fetch(url: str, *, attempts: int = 3) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "*/*"})
    last_error: Exception | None = None
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return response.read()
        except Exception as exc:  # network errors vary by platform
            last_error = exc
            if attempt + 1 < attempts:
                time.sleep(1.0 * (attempt + 1))
    raise RuntimeError(f"failed to fetch {url}: {last_error}")


def parse_categories(raw: Any) -> list[dict[str, Any]]:
    if not raw:
        return []
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except json.JSONDecodeError:
            return []
    return raw if isinstance(raw, list) else []


def download_image(url: str, target_stem: Path) -> str | None:
    if not url or not url.startswith(("http://", "https://")):
        return None
    data = fetch(url)
    suffix = ".jpg"
    if data.startswith(b"\x89PNG"):
        suffix = ".png"
    elif data.startswith((b"RIFF", b"WEBP")):
        suffix = ".webp"
    target = target_stem.with_suffix(suffix)
    target.write_bytes(data)
    return target.name


def collect_book(item: dict[str, Any], output_root: Path) -> dict[str, Any]:
    rank = int(item["rank"])
    book_id = str(item["book_id"])
    html = fetch(f"https://fanqienovel.com/page/{book_id}").decode("utf-8")
    page = extract_page_state(html)
    title = page["bookName"]
    directory = output_root / safe_directory_name(f"{rank:02d}_{book_id}_{title}")
    directory.mkdir(parents=True, exist_ok=True)

    catalog = flatten_catalog(page)
    categories = parse_categories(page.get("categoryV2"))
    metadata = {key: value for key, value in page.items() if key not in {"chapterListWithVolume", "itemIds", "categoryV2"}}
    metadata.update(
        {
            "rank": rank,
            "book_id": book_id,
            "book_name": title,
            "author": page.get("author") or page.get("authorName"),
            "categories": categories,
            "readers_at_ranking": item.get("readers"),
            "source_url": f"https://fanqienovel.com/page/{book_id}",
            "collected_at": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
            "copyright_note": "Only public metadata and catalog entries were collected; chapter text is excluded.",
        }
    )

    (directory / "metadata.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    (directory / "page_state.json").write_text(json.dumps(page, ensure_ascii=False, indent=2), encoding="utf-8")
    (directory / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
    with (directory / "catalog.csv").open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(catalog[0].keys()) if catalog else ["order", "item_id", "title", "volume"])
        writer.writeheader()
        writer.writerows(catalog)

    cover_url = page.get("thumbUrl") or page.get("thumbUri") or ""
    avatar_url = page.get("avatarUri") or ""
    cover_file = download_image(cover_url, directory / "cover") if cover_url else None
    avatar_file = download_image(avatar_url, directory / "author_avatar") if avatar_url else None
    errors = validate_book_bundle(directory, int(page.get("chapterTotal") or len(catalog)))
    if errors:
        raise ValueError(f"invalid bundle for {book_id}: {'; '.join(errors)}")
    return {
        "rank": rank,
        "book_id": book_id,
        "title": title,
        "author": metadata["author"],
        "directory": directory.name,
        "chapter_count": len(catalog),
        "cover_file": cover_file,
        "author_avatar_file": avatar_file,
        "source_url": metadata["source_url"],
    }


def collect_all(index_path: Path, output_root: Path) -> list[dict[str, Any]]:
    source = json.loads(index_path.read_text(encoding="utf-8"))
    output_root.mkdir(parents=True, exist_ok=True)
    results = []
    for item in source["items"]:
        print(f"[{item['rank']:02d}/20] {item['title']}", flush=True)
        results.append(collect_book(item, output_root))
        time.sleep(0.15)
    (output_root / "index.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    return results


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--index", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    results = collect_all(args.index, args.output)
    print(f"Collected {len(results)} books into {args.output}")


if __name__ == "__main__":
    main()
