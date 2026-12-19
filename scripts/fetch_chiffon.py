"""Fetch public chiffon menu, independent from news and without exposing the API key."""
import json
import os
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

ENDPOINT = "https://lucklick.microcms.io/api/v1/chiffon"
DEST = Path(__file__).resolve().parent.parent / "data" / "chiffon-data.json"


def normalize(data):
    if not isinstance(data, dict) or "contents" in data:
        raise ValueError("Expected an object-format API")
    # An empty/missing optional text area means there is no announced seasonal flavor.
    raw = data.get("seasonalFlavors", "")
    if raw is None:
        raw = ""
    if not isinstance(raw, str):
        raise ValueError("seasonalFlavors must be text")
    flavors = []
    for line in raw.splitlines():
        flavor = line.strip()
        if not flavor or flavor in flavors:
            continue
        if len(flavor) > 80 or len(flavors) >= 12:
            raise ValueError("Flavor list exceeds its display limits")
        flavors.append(flavor)
    revised = data.get("revisedAt") or data.get("publishedAt")
    if revised:
        try:
            date = datetime.fromisoformat(revised.replace("Z", "+00:00"))
            revised = date.isoformat() if date.tzinfo else None
        except (ValueError, AttributeError, TypeError):
            revised = None
    return {"status": "published", "seasonalFlavors": flavors, "updatedAt": revised}


def read_public():
    key = os.environ.get("MICROCMS_API_KEY")
    if not key:
        raise ValueError("API key not configured")
    req = urllib.request.Request(
        ENDPOINT, headers={"X-MICROCMS-API-KEY": key, "Accept": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=20) as res:
        return normalize(json.load(res))


def main():
    try:
        result = read_public()
        print("Chiffon: public menu fetched successfully.")
    except (OSError, ValueError, TypeError, urllib.error.URLError) as error:
        # Do not break the site's deployment or publish an obsolete seasonal flavor.
        # Only the exception type / HTTP status is logged, never the key or response.
        status = getattr(error, "code", "")
        print(f"::warning::Chiffon menu unavailable ({type(error).__name__} {status}). Store guidance will be displayed.")
        result = {"status": "unavailable", "seasonalFlavors": [], "updatedAt": None}
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
