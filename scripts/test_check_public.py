import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location(
    "check_public", Path(__file__).with_name("check-public.py")
)
check = importlib.util.module_from_spec(spec)
spec.loader.exec_module(check)


class PublicCheckTests(unittest.TestCase):
    def test_safe_templates(self):
        self.assertEqual(check.content_issues("Use ~/.pi/agent and EXA_API_KEY."), [])
        self.assertEqual(check.path_issues(Path("examples/config/settings.example.json")), [])
        self.assertEqual(check.path_issues(Path("templates/.envrc.example")), [])
        self.assertEqual(check.path_issues(Path(".env.example")), [])

    def test_private_files(self):
        for name in ["auth.json", "config/models.json", "sessions/run.jsonl", ".env.prod", "core", "core.123", "crash.core", "crash.dmp"]:
            with self.subTest(name=name):
                self.assertTrue(check.path_issues(Path(name)))

    def test_private_content(self):
        samples = [
            "/home/" + "example/project",
            "/Users/" + "example/project",
            "/nix/" + "store/" + "a" * 32,
            "person" + "@" + "example.org",
            "sk-" + "x" * 24,
            "-----BEGIN " + "PRIVATE KEY-----",
            "https://" + "user:password@" + "example.org",
            ".".join(["192", "0", "2", "1"]),
        ]
        for sample in samples:
            with self.subTest(sample=sample):
                self.assertTrue(check.content_issues(sample))

    def test_private_terms(self):
        self.assertTrue(check.content_issues("PrivateHandle", ["privatehandle"]))
        self.assertEqual(check.content_issues("public", ["privatehandle", ""]), [])


if __name__ == "__main__":
    unittest.main()
