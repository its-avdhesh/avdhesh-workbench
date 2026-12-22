import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class LibraryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name) / "Toolkit sample"
        shutil.copytree(
            ROOT, self.root, ignore=shutil.ignore_patterns(".git", "__pycache__")
        )
        self.personal = self.root / "plugins/avdhesh/library/personal.json"
        self.personal.write_text('{"entries":[],"hidden":[]}')
        self.extra = self.root / "examples/component.json"

    def cli(self, *args, ok=True):
        p = subprocess.run(
            [sys.executable, str(self.root / "toolkit"), *args],
            check=False,
            capture_output=True,
            text=True,
        )
        self.assertEqual(p.returncode == 0, ok, p.stdout + p.stderr)
        return p.stdout if ok else p.stderr

    def test_integrity(self):
        self.cli("check")
        included = json.loads(self.cli("list", "--access", "included", "--json"))
        loaded = {row["command"] for row in included if row.get("command")}
        self.assertEqual(
            loaded, {"/avdhesh:" + s for s in ["brief", "find", "review", "scope"]}
        )
        self.assertEqual(len({d["id"] for d in included}), len(included))

    def test_marketplace(self):
        market = json.loads((self.root / ".claude-plugin/marketplace.json").read_text())
        names = {p["name"]: p["source"] for p in market["plugins"]}
        self.assertEqual(set(names), {"avdhesh", "context-bar"})
        for source in names.values():
            self.assertTrue((self.root / source / ".claude-plugin/plugin.json").is_file())
        bar = self.root / names["context-bar"]
        hooks = json.loads((bar / "hooks/hooks.json").read_text())
        for module in hooks["modules"]:
            self.assertTrue((bar / "hooks" / module).resolve().is_file())
        # The avdhesh plugin itself ships no hooks; the bar stays opt-in.
        self.assertFalse((self.root / "plugins/avdhesh/hooks").exists())
        self.assertNotIn("context-bar", (self.root / "scripts/install.sh").read_text())
        # The catalog lists it as an included plugin pointing at its README.
        entry = json.loads(self.cli("show", "context-bar"))
        self.assertEqual((entry["kind"], entry["access"]), ("plugin", "included"))
        self.assertTrue((self.root / "plugins/avdhesh" / entry["source"]).resolve().is_file())
        # An included path may reach other workbench plugins, never outside plugins/.
        catalog = self.root / "plugins/avdhesh/library/catalog.json"
        data = json.loads(catalog.read_text())
        for row in data["entries"]:
            if row["id"] == "context-bar":
                row["source"] = "../../README.md"
        catalog.write_text(json.dumps(data))
        self.assertIn("Missing plugin file", self.cli("check", ok=False))

    def test_rank(self):
        for query, key in [
            ("scope creep", "scope"),
            ("remember previous sessions", "claude-mem"),
            ("map dependencies", "graphify"),
            ("diagnose bug", "diagnosing-bugs"),
            ("tdd", "tdd"),
            ("technical specification tasks", "spec-kit"),
            ("browser automation", "playwright"),
            ("context window usage", "context-bar"),
        ]:
            with self.subTest(query=query):
                self.assertEqual(
                    json.loads(self.cli("find", query, "--json"))[0]["id"], key
                )

    def test_filters(self):
        self.assertIn(
            "brief", self.cli("list", "--stage", "L1", "--access", "included")
        )
        self.assertNotIn("brief", self.cli("list", "--stage", "U"))
        self.assertIn("graphify", self.cli("list", "--kind", "tool"))
        self.assertEqual(self.cli("find", "xyznoresults", "--json").strip(), "[]")

    def test_hide(self):
        self.cli("hide", "scope")
        self.assertNotIn(
            "scope", {r["id"] for r in json.loads(self.cli("list", "--json"))}
        )
        self.assertEqual(json.loads(self.cli("show", "scope"))["id"], "scope")
        self.cli("unhide", "scope")
        self.assertIn(
            "scope", {r["id"] for r in json.loads(self.cli("list", "--json"))}
        )
        self.cli("remove", "scope", ok=False)

    def test_registration(self):
        self.cli("add", self.extra)
        before = self.personal.read_text()
        self.cli("add", self.extra, ok=False)
        self.assertEqual(self.personal.read_text(), before)
        self.assertIn("my-api-review", self.cli("list", "--access", "personal"))
        self.assertIn("my-api-review", (self.root / "Library.html").read_text())
        self.cli("hide", "my-api-review")
        self.cli("remove", "my-api-review")
        self.assertNotIn("my-api-review", self.personal.read_text())
        self.assertTrue((self.root / "examples/api-review.md").is_file())

    def test_invalid_input(self):
        sample = json.loads(self.extra.read_text())
        for change in [
            {"id": "brief"},
            {"source": "javascript:alert(1)"},
            {"stages": ["L5"]},
            {"access": "included"},
            {"tags": []},
            {"id": "../x"},
            {"access": "reference", "source": "http://example.com"},
        ]:
            self.extra.write_text(json.dumps(dict(sample, **change)))
            self.cli("add", self.extra, ok=False)
            self.assertEqual(json.loads(self.personal.read_text())["entries"], [])

    def test_page_escaping(self):
        sample = json.loads(self.extra.read_text())
        payload = "</script><script>alert(1)</script>"
        sample["summary"] = payload
        self.extra.write_text(json.dumps(sample))
        self.cli("add", self.extra)
        page = (self.root / "Library.html").read_text()
        self.assertNotIn(payload, page)
        self.assertIn("\\u003c/script", page)

    def test_rebuild(self):
        self.cli("build")
        first = (self.root / "Library.html").read_bytes()
        self.cli("build")
        self.assertEqual(first, (self.root / "Library.html").read_bytes())
        self.assertNotIn(b"@@RECORDS@@", first)


if __name__ == "__main__":
    unittest.main()
