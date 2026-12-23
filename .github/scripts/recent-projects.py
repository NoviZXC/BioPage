"""Actualiza _data/recent.json, la lista "Lo último que he construido" de /apps/.

Lee solo datos públicos de GitHub. Si algo falla termina con error sin escribir,
y la página conserva la lista anterior.
"""
import json
import os
import re
import urllib.request
from pathlib import Path

OWNER = "NoviZXC"
OUTPUT = Path(__file__).resolve().parents[2] / "_data" / "recent.json"

# Con "branch" la fecha es la del último commit de esa rama; sin ella, la de la
# última versión publicada. "path" es la página en esta web; sin él se enlaza a GitHub.
# "fork" añade "mi versión" y el enlace al proyecto original.
PROJECTS = [
    {"name": "Pulse", "repo": "pulse", "path": "/apps/pulse"},
    {"name": "ItsycalPlus", "repo": "ItsycalPlus", "path": "/apps/itsycalplus"},
    {"name": "UNA Interval Coach", "repo": "una-interval-coach", "branch": "main"},
    {"name": "Vorssaint", "repo": "vorssaint-utils", "branch": "personal/pulse-icon",
     "fork": "https://github.com/vorssaint/vorssaint-utils"},
]


def get(path):
    request = urllib.request.Request(f"https://api.github.com/repos/{OWNER}/{path}",
                                     headers={"Accept": "application/vnd.github+json"})
    if token := os.environ.get("GITHUB_TOKEN"):
        request.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def entry(project):
    repo, branch = project["repo"], project.get("branch")
    item = {"name": project["name"]}
    if branch:
        # La fecha de autor no cambia cuando la rama se rehace sobre otra versión.
        item["date"] = get(f"{repo}/commits/{branch}")["commit"]["author"]["date"]
        item["url"] = f"https://github.com/{OWNER}/{repo}" + ("" if branch == "main" else f"/tree/{branch}")
    else:
        release = get(f"{repo}/releases/latest")
        item["version"] = re.search(r"\d+(\.\d+)*", release["tag_name"]).group()
        item["date"] = release["published_at"]
        item["path"] = project["path"]
    if "fork" in project:
        item["fork"] = project["fork"]
    return item


items = sorted(map(entry, PROJECTS), key=lambda item: item["date"], reverse=True)
OUTPUT.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
