"""Collect recent Reddit posts (last 12 months) from the subreddits where the
Bible Chat audience talks about life problems.

Only post id, subreddit, created date, title, body and permalink are kept.
Usernames are never stored.

Uses Reddit's official API (application-only OAuth). Needs the environment
variables REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET from a "script" app at
https://www.reddit.com/prefs/apps.

Usage: python3 -I research/collect.py research/raw
"""
import base64, json, os, sys, time, urllib.request, urllib.parse

SUBS = {
    # grief
    "GriefSupport": "Grief", "widowers": "Grief", "Miscarriage": "Grief", "Petloss": "Grief",
    # marriage & family
    "Marriage": "Marriage", "Divorce": "Marriage", "survivinginfidelity": "Marriage",
    "relationship_advice": "Marriage", "SingleParents": "Family", "Parenting": "Family",
    "AgingParents": "Family",
    # mental health
    "Anxiety": "Anxiety", "depression": "Depression", "lonely": "Loneliness",
    "socialanxiety": "Anxiety", "CPTSD": "Trauma",
    # addiction
    "stopdrinking": "Addiction", "NoFap": "Addiction", "redditorsinrecovery": "Addiction",
    "Gambling": "Addiction", "OpiatesRecovery": "Addiction",
    # money & work
    "personalfinance": "Money stress", "povertyfinance": "Money stress", "jobs": "Work & purpose",
    # faith, doubt, deconstruction
    "Christianity": "Faith", "TrueChristian": "Faith", "Christian": "Faith", "Catholicism": "Faith",
    "PrayerRequests": "Faith", "Deconstruction": "Doubt", "exchristian": "Doubt",
    "Reformed": "Faith", "OpenChristian": "Faith", "religion": "Doubt",
}
UA = "persona-research/0.1 (research script)"
CUTOFF = time.time() - 365 * 86400


_token = None


def token():
    global _token
    if _token is None:
        cid, sec = os.environ["REDDIT_CLIENT_ID"], os.environ["REDDIT_CLIENT_SECRET"]
        req = urllib.request.Request(
            "https://www.reddit.com/api/v1/access_token",
            data=b"grant_type=client_credentials",
            headers={"User-Agent": UA,
                     "Authorization": "Basic " + base64.b64encode(f"{cid}:{sec}".encode()).decode()},
        )
        with urllib.request.urlopen(req, timeout=30) as r:
            _token = json.load(r)["access_token"]
    return _token


def get(url):
    url = url.replace("https://www.reddit.com/", "https://oauth.reddit.com/").replace(".json?", "?")
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Authorization": "Bearer " + token()})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def main(out):
    os.makedirs(out, exist_ok=True)
    for sub, topic in SUBS.items():
        posts, after = [], None
        for listing in ("top.json?t=year", "new.json?"):
            after = None
            for _ in range(4):
                url = f"https://www.reddit.com/r/{sub}/{listing}&limit=100" + (f"&after={after}" if after else "")
                try:
                    d = get(url)["data"]
                except Exception as e:
                    print(sub, listing, "failed:", e, file=sys.stderr)
                    break
                for c in d["children"]:
                    p = c["data"]
                    if p.get("created_utc", 0) < CUTOFF or not p.get("selftext") or p.get("over_18"):
                        continue
                    posts.append({
                        "id": p["id"], "subreddit": "r/" + sub, "topic": topic,
                        "date": time.strftime("%Y-%m-%d", time.gmtime(p["created_utc"])),
                        "title": p["title"], "body": p["selftext"][:4000],
                        "url": "https://www.reddit.com" + p["permalink"],
                        "score": p.get("score", 0), "comments": p.get("num_comments", 0),
                    })
                after = d.get("after")
                time.sleep(2)
                if not after:
                    break
        uniq = {p["id"]: p for p in posts}
        with open(os.path.join(out, sub + ".json"), "w") as f:
            json.dump(list(uniq.values()), f, indent=1)
        print(sub, len(uniq))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "research/raw")
