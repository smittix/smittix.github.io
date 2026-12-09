#!/usr/bin/env python3
"""Refresh data/github/*.json, the GitHub stats shown on the site.

The deploy workflow runs this just before Hugo builds, so the live site has
current numbers. Run it locally now and then and commit the result, so the
committed copy (the fallback) doesn't get too stale:

    python3 scripts/update-github-stats.py

Rules it keeps to:
- It never fails the build. If a request fails (network, timeout, rate limit,
  odd JSON), it prints a warning, leaves the existing files untouched and
  exits 0. Both files are only replaced once everything has been fetched and
  checked, and each is written to a temporary file first and then renamed.
- It only writes data/github/. Nothing hand-maintained is touched.
- It only talks to api.github.com. GITHUB_TOKEN, if set, is only sent there
  and is never printed. Without it the limit is 60 requests an hour; one run
  makes four or five.
- Contributor logins aren't stored, only a count of people other than me.
Standard library only.
"""
import json
import os
import pathlib
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone

USER = "smittix"
API = "https://api.github.com/"
SKIP = {"smittix", "claude", "Copilot"}  # me, and AI coding agents
OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "github"


def get(path, optional=False):
    req = urllib.request.Request(API + path,
                                 headers={"Accept": "application/vnd.github+json",
                                          "X-GitHub-Api-Version": "2022-11-28",
                                          "User-Agent": "smittix.net-stats"})
    tok = os.environ.get("GITHUB_TOKEN")
    if tok:
        req.add_header("Authorization", "Bearer " + tok)
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if optional and e.code == 404:
            return None
        if e.code in (403, 429) and e.headers.get("x-ratelimit-remaining") == "0":
            raise RuntimeError(f"rate limited on {path}") from None
        raise RuntimeError(f"HTTP {e.code} on {path}") from None


def count(v):
    """A non-negative int, or None. None means 'unknown': the site hides it."""
    return v if isinstance(v, int) and not isinstance(v, bool) and v >= 0 else None


def write(name, data):
    tmp = OUT / (name + ".tmp")
    tmp.write_text(json.dumps(data, indent=2) + "\n")
    tmp.replace(OUT / name)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    repos = get(f"users/{USER}/repos?per_page=100")
    if not isinstance(repos, list) or not repos:
        raise RuntimeError("unexpected repo list")
    intercept = next((r for r in repos if r.get("name") == "intercept"), None)
    if intercept is None or count(intercept.get("stargazers_count")) is None:
        raise RuntimeError("intercept missing from the repo list")
    rel = get(f"repos/{USER}/intercept/releases/latest", optional=True) or {}
    contributors = get(f"repos/{USER}/intercept/contributors?per_page=100", optional=True)
    detail = get(f"repos/{USER}/intercept", optional=True) or {}
    slim = [{"name": r.get("name"), "html_url": r.get("html_url"), "description": r.get("description"),
             "stargazers_count": count(r.get("stargazers_count")), "forks_count": count(r.get("forks_count")),
             "language": r.get("language"), "fork": bool(r.get("fork")), "pushed_at": r.get("pushed_at")}
            for r in repos]
    others = None
    if isinstance(contributors, list):
        # Only the count is kept: people other than me, not bots or AI agents.
        others = sum(1 for c in contributors if c.get("type") == "User" and c.get("login") not in SKIP)
    fetched = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    data = {
        "fetched": fetched,
        "stargazers_count": count(intercept.get("stargazers_count")),
        "forks_count": count(intercept.get("forks_count")),
        "open_issues_count": count(intercept.get("open_issues_count")),
        "subscribers_count": count(detail.get("subscribers_count")),
        "release": {"tag_name": rel.get("tag_name"), "name": rel.get("name"),
                    "published_at": rel.get("published_at"), "html_url": rel.get("html_url")},
        "contributors_others": others,
    }
    write("intercept.json", data)
    write("repos.json", {"fetched": fetched, "repos": slim})
    print("GitHub stats updated: stars", data["stargazers_count"], "forks", data["forks_count"],
          "release", rel.get("tag_name"))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # keep the cached copy, whatever went wrong
        print(f"warning: GitHub stats not updated, keeping the cached copy ({e})", file=sys.stderr)
    sys.exit(0)
