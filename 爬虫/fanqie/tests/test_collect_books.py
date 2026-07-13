import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from collect_books import extract_page_state, flatten_catalog, safe_directory_name, validate_book_bundle


FIXTURE_HTML = '''
<script>
window.__INITIAL_STATE__=(function(){return {"page":{"hasFetch":true,"bookId":"123","bookName":"测试/书名","author":"作者","chapterTotal":2,"categoryV2":"[{\\"Name\\":\\"悬疑\\"}]","chapterListWithVolume":[{"label":"第一卷","value":[{"itemId":"1","title":"第一章","realChapterOrder":"1"},{"itemId":"2","title":"第二章","realChapterOrder":"2"}]}]},"reader":{}}})()
</script>
'''


class CollectorTests(unittest.TestCase):
    def test_extracts_page_state_from_server_html(self):
        page = extract_page_state(FIXTURE_HTML)
        self.assertEqual(page["bookId"], "123")
        self.assertEqual(page["bookName"], "测试/书名")

    def test_flattens_volume_catalog(self):
        chapters = flatten_catalog(extract_page_state(FIXTURE_HTML))
        self.assertEqual([c["item_id"] for c in chapters], ["1", "2"])
        self.assertEqual(chapters[0]["volume"], "第一卷")

    def test_flattens_catalog_when_volumes_are_bare_arrays(self):
        page = {
            "chapterListWithVolume": [
                [{"itemId": "9", "title": "第九章", "volume_name": "第二卷", "realChapterOrder": "9"}]
            ]
        }
        chapters = flatten_catalog(page)
        self.assertEqual(chapters[0]["item_id"], "9")
        self.assertEqual(chapters[0]["volume"], "第二卷")

    def test_sanitizes_windows_directory_names(self):
        self.assertEqual(safe_directory_name('01_测试/书名:*?'), "01_测试_书名___")

    def test_validates_complete_bundle(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "metadata.json").write_text(json.dumps({"book_id": "123"}), encoding="utf-8")
            (root / "catalog.json").write_text(json.dumps([{"item_id": "1"}, {"item_id": "2"}]), encoding="utf-8")
            (root / "catalog.csv").write_text("order,title\n1,第一章\n2,第二章\n", encoding="utf-8")
            self.assertEqual(validate_book_bundle(root, expected_chapters=2), [])


if __name__ == "__main__":
    unittest.main()
