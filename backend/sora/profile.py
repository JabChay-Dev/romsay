"""Load only opted-in personalization fields with the signed-in user's RLS permissions."""
import os

import httpx
from flask import g, request

FIELDS = ("first_name", "pronouns", "bio")


def shared_profile():
    url = os.getenv("SUPABASE_URL", "").rstrip("/")
    key = os.getenv("SUPABASE_ANON_KEY")
    if not url.startswith("https://") or not key:
        return {}
    try:
        response = httpx.get(
            f"{url}/rest/v1/user_profiles",
            headers={"apikey": key, "Authorization": request.headers["Authorization"]},
            params={
                "select": ",".join(FIELDS),
                "user_id": f"eq.{g.user['id']}",
                "share_with_sora": "is.true",
                "limit": 1,
            },
            timeout=3,
            follow_redirects=False,
        )
        response.raise_for_status()
        rows = response.json()
    except (httpx.HTTPError, ValueError):
        return {}
    if not isinstance(rows, list) or not rows or not isinstance(rows[0], dict):
        return {}
    row = rows[0]
    return {k: row[k] for k in FIELDS if isinstance(row.get(k), str) and row[k].strip()}
