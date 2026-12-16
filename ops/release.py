#!/usr/bin/env python3
"""Installed separately by the operator. Never update this file from a timer."""
import hashlib, json, os, re, subprocess, tempfile, time
from pathlib import Path

REPO = "fogletg/rijlab"
GIT = "https://github.com/" + REPO + ".git"
PUBLIC = "https://freedrivingtheory.nl"
ROOT = Path("/docker/rijlab")
CONFIG = ROOT / "docker-compose.yml"
STATE = Path("/var/lib/rijlab-release")
ROUTES = ["/", "/about-us/", "/english-driving-theory/", "/dutch-priority-rules/",
          "/dutch-road-signs/", "/dutch-theory-mock-exam/", "/ads.txt", "/sitemap.xml", "/robots.txt"]
WORKFLOW = ".github/workflows/course-checks.yml"

def run(*args, timeout=90):
    return subprocess.check_output(args, timeout=timeout, text=True).strip()

def read(url):
    return subprocess.check_output(["curl", "-fsS", "--max-time", "25", "--retry", "1",
                                    "-H", "Cache-Control: no-cache", url], timeout=60)

def api(path):
    return json.loads(read("https://api.github.com/repos/" + REPO + "/" + path))

def head():
    sha = run("git", "ls-remote", "--exit-code", GIT, "refs/heads/main").split()[0]
    if not re.fullmatch("[0-9a-f]{40}", sha):
        raise ValueError("Invalid commit")
    return sha

def approved(pr, sha):
    return (pr.get("merged") is True and pr.get("merge_commit_sha") == sha
            and pr["base"]["ref"] == "main" and pr["base"]["repo"]["full_name"] == REPO
            and pr["merged_by"]["login"] == "fogletg")

def passed(job, sha):
    return (job.get("head_sha") == sha and job.get("head_branch") == "main"
            and job.get("event") == "push" and job.get("path") == WORKFLOW
            and job.get("status") == "completed" and job.get("conclusion") == "success")

def eligible(sha):
    prs = api("commits/" + sha + "/pulls")
    if not any(approved(api("pulls/" + str(int(p["number"]))), sha)
               for p in prs if p.get("merge_commit_sha") == sha):
        return False
    jobs = api("actions/workflows/course-checks.yml/runs?event=push&branch=main&head_sha=" + sha)["workflow_runs"]
    if not jobs or not passed(max(jobs, key=lambda x:x["id"]), sha):
        return False
    # A change in the checks requires explicit operator review.
    return read("https://raw.githubusercontent.com/" + REPO + "/" + sha + "/" + WORKFLOW) == (STATE / "checks.yml").read_bytes()

def atomic(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    os.replace(f.name, path)

def update(raw, sha):
    source = raw.decode()
    def change(pattern, replacement):
        nonlocal source
        source, count = re.subn(pattern, replacement, source, flags=re.M)
        if count != 1:
            raise ValueError("Unexpected Compose layout")
    change(r'^    image: ["\x27]?rijlab-practice:[a-zA-Z0-9_.-]+["\x27]? *$', '    image: rijlab-practice:' + sha)
    change(r'^      context: ["\x27]?' + re.escape(GIT) + r'#[0-9a-f]{40}["\x27]? *$', '      context: "' + GIT + '#' + sha + '"')
    return source.encode()

def digest(url):
    data = read(url)
    if not data:
        raise ValueError("Empty response " + url)
    return hashlib.sha256(data).hexdigest()

def verify(expected):
    for path, want in expected.items():
        for attempt in range(4):
            try:
                if digest(PUBLIC + path) == want:
                    break
            except subprocess.SubprocessError:
                pass
            time.sleep(2)
        else:
            raise RuntimeError("Public verification failed " + path)

def switch(config):
    atomic(CONFIG, config)
    run("docker", "compose", "-f", str(CONFIG), "-p", "rijlab", "up", "-d",
        "--no-deps", "--no-build", "--pull", "never", "practice")

def recover():
    pending = STATE / "pending"
    if pending.exists():
        switch((STATE / "previous.yml").read_bytes())
        verify(json.loads((STATE / "previous.json").read_text()))
        pending.unlink()
        print("Previous version restored and verified", flush=True)

def promote(sha, old, new, expected, previous):
    atomic(STATE / "previous.yml", old)
    atomic(STATE / "previous.json", json.dumps(previous).encode())
    atomic(STATE / "pending", sha.encode())
    try:
        switch(new)
        if run("docker","inspect","-f","{{.Image}}","rijlab-practice-1") != run("docker","image","inspect","-f","{{.Id}}","rijlab-practice:" + sha):
            raise RuntimeError("Running image differs from candidate")
        verify(expected)
    except BaseException:
        atomic(STATE / "blocked", sha.encode())
        recover()
        raise
    (STATE / "pending").unlink()
    atomic(STATE / "live", sha.encode())
    print("Verified", sha, len(expected), "public URLs", flush=True)

def main():
    os.chdir(ROOT)
    recover()
    sha = head()
    if any((STATE / f).exists() and (STATE / f).read_text().strip() == sha for f in ("live","blocked")):
        return
    if not eligible(sha):
        print("Waiting for owner merge, successful push checks or workflow review", sha)
        return
    old = CONFIG.read_bytes()
    new = update(old, sha)
    current = run("docker", "inspect", "-f", "{{.Config.Image}}", "rijlab-practice-1")
    if current != run("docker", "compose", "-f", str(CONFIG), "config", "--images"):
        raise RuntimeError("Running image differs from Compose")
    image = "rijlab-practice:" + sha
    subprocess.run(["docker", "build", "--build-arg", "PUBLIC_ORIGIN=" + PUBLIC,
                    "-t", image, GIT + "#" + sha], check=True, timeout=900)
    # Copy static output without starting the candidate or exposing server credentials.
    container = run("docker", "create", "--network", "none", image)
    try:
        with tempfile.TemporaryDirectory() as temp:
            run("docker", "cp", container + ":/srv/.", temp)
            expected = {}
            for route in ROUTES:
                path = Path(temp) / (route.lstrip("/") + ("index.html" if route.endswith("/") else ""))
                if not path.resolve().is_relative_to(Path(temp)) or not path.stat().st_size:
                    raise RuntimeError("Invalid output " + route)
                expected[route] = hashlib.sha256(path.read_bytes()).hexdigest()
    finally:
        run("docker", "rm", "-v", container)
    previous = {path:digest(PUBLIC + path) for path in ROUTES}
    if head() != sha or CONFIG.read_bytes() != old or not eligible(sha):
        print("Superseded during build")
        return
    promote(sha, old, new, expected, previous)

if __name__ == "__main__":
    main()
