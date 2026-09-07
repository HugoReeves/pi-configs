import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location(
    "check_reference", Path(__file__).with_name("check-reference.py")
)
check = importlib.util.module_from_spec(spec)
spec.loader.exec_module(check)


class ReferenceCheckTests(unittest.TestCase):
    def test_frontmatter(self):
        fields = check.frontmatter("---\nname: example\ndescription: >\n  A folded description.\n---\nBody")
        self.assertEqual(fields, {"name": "example", "description": ">"})

    def test_missing_frontmatter(self):
        with self.assertRaises(ValueError):
            check.frontmatter("# no metadata")

    def test_links_ignore_external_and_fences(self):
        text = (
            "[guide](guide.md#section)\n[web](https://example.org)\n"
            "```md\n[fake](missing.md)\n```\n"
            "[spaced](a%20b.md)\n"
        )
        self.assertEqual(list(check.local_links(text)), ["guide.md", "a b.md"])

    def test_selection_counts(self):
        self.assertEqual(len(check.SKILLS), 15)
        self.assertEqual(len(check.AGENTS), 5)
        self.assertEqual(len(check.PROMPTS), 1)


if __name__ == "__main__":
    unittest.main()
