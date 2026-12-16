import tempfile, unittest
from pathlib import Path
from unittest.mock import patch
import release as r

class Gates(unittest.TestCase):
    def test_merge_and_checks(self):
        pr = dict(merged=True, merge_commit_sha="abc", base=dict(ref="main",repo=dict(full_name=r.REPO)),merged_by=dict(login="fogletg"))
        job = dict(head_sha="abc", head_branch="main",event="push",path=r.WORKFLOW,status="completed",conclusion="success")
        self.assertTrue(r.approved(pr,"abc") and r.passed(job,"abc"))
        for changes in [dict(merged=False),dict(merged_by=dict(login="someone")),dict(merge_commit_sha="old")]:
            self.assertFalse(r.approved(pr | changes,"abc"))
        for changes in [dict(head_sha="old"),dict(event="pull_request"),dict(conclusion="failure"),dict(status="queued")]:
            self.assertFalse(r.passed(job | changes,"abc"))
    def test_config(self):
        old = 'services:\n  practice:\n    image: rijlab-practice:12345678\n    build:\n      context: "' + r.GIT + '#' + '1'*40 + '"\n    ports: [8080]\n'
        new = r.update(old.encode(),"a"*40).decode()
        self.assertEqual(new.count("a"*40),2)
        self.assertIn("ports: [8080]",new)
        with self.assertRaises(ValueError):
            r.update(b"unrecognised","a"*40)
    def test_rollback(self):
        with tempfile.TemporaryDirectory() as d, patch.object(r,"STATE",Path(d)), patch.object(r,"run",return_value="image"), patch.object(r,"switch") as switch, patch.object(r,"digest",return_value="actual"),patch.object(r.time,"sleep"):
            with self.assertRaises(RuntimeError):
                r.promote("broken",b"old",b"new",{"/":"wrong"},{"/":"actual"})
            self.assertEqual([x.args[0] for x in switch.call_args_list],[b"new",b"old"])
            self.assertEqual((r.STATE/"blocked").read_text(),"broken")
            self.assertFalse((r.STATE/"pending").exists())
            r.promote("good",b"old",b"new",{"/":"actual"},{"/":"actual"})
            self.assertEqual((r.STATE/"live").read_text(),"good")
if __name__ == "__main__":
    unittest.main()
