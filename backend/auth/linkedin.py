import os
import requests
import urllib.parse
import json
from dotenv import load_dotenv
from fastapi import APIRouter
from fastapi.responses import RedirectResponse, JSONResponse

load_dotenv(override=True)

router = APIRouter()

CLIENT_ID = os.getenv("LINKEDIN_CLIENT_ID")
CLIENT_SECRET = os.getenv("LINKEDIN_CLIENT_SECRET")
REDIRECT_URI = os.getenv("LINKEDIN_REDIRECT_URI")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5174")


@router.get("/linkedin/login")
def linkedin_login(scope_mode: str = "standard"):
    # Fetch latest env vars
    # We reload dotenv here to ensure we get changes if .env was edited without restart (though usually restart is better)
    load_dotenv(override=True)
    
    client_id = os.getenv("LINKEDIN_CLIENT_ID")
    redirect_uri = os.getenv("LINKEDIN_REDIRECT_URI")
    
    print(f"DEBUG: Using redirect_uri={redirect_uri}")
    
    # Define scope sets based on user request.
    # Default to OIDC scopes for broad compatibility. Legacy scopes require
    # special access and often fail for new apps.
    use_legacy = os.getenv("LINKEDIN_USE_LEGACY_SCOPES", "").lower() in {"1", "true", "yes"}
    oidc_scope = "openid profile email"

    if scope_mode in {"lite", "basic", "full", "combined"} and use_legacy:
        if scope_mode == "lite":
            # Legacy Lite Profile
            scope = "r_liteprofile r_emailaddress"
        elif scope_mode == "basic":
            # Legacy Basic Profile (often requires partner access)
            scope = "r_basicprofile"
        elif scope_mode == "full":
            # Legacy Full Profile (requires partner access)
            scope = "r_fullprofile"
        else:
            # Try everything at once
            scope = "openid profile email r_liteprofile r_basicprofile r_fullprofile"
    else:
        # Standard OIDC (Default or legacy disabled)
        if scope_mode in {"lite", "basic", "full", "combined"} and not use_legacy:
            print(f"Legacy scope_mode={scope_mode} requested, but legacy scopes are disabled. Using OIDC instead.")
        scope = oidc_scope

    print(f"Login requested with scope_mode={scope_mode}, scopes={scope}")

    auth_url = (
        "https://www.linkedin.com/oauth/v2/authorization"
        f"?response_type=code"
        f"&client_id={client_id}"
        f"&redirect_uri={redirect_uri}"
        f"&scope={scope}"
    )

    return RedirectResponse(auth_url)


@router.get("/linkedin/callback")
def linkedin_callback(
    code: str = None,
    error: str = None,
    error_description: str = None,
    scope_mode: str = "standard",
):
    # Fetch latest env vars
    load_dotenv(override=True)
    
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5174")
    client_id = os.getenv("LINKEDIN_CLIENT_ID")
    client_secret = os.getenv("LINKEDIN_CLIENT_SECRET")
    redirect_uri = os.getenv("LINKEDIN_REDIRECT_URI")

    if error:
        return RedirectResponse(f"{frontend_url}?error={error}&error_description={error_description}")

    if not code:
        return RedirectResponse(f"{frontend_url}?error=no_code")

    token_response = requests.post(
        "https://www.linkedin.com/oauth/v2/accessToken",
        data={
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": redirect_uri,
            "client_id": client_id,
            "client_secret": client_secret,
        },
    )

    token_data = token_response.json()

    if "access_token" not in token_data:
        error_msg = token_data.get("error_description", "Failed to retrieve access token")
        return RedirectResponse(f"{frontend_url}?error=token_error&details={error_msg}")

    access_token = token_data["access_token"]

    profile_data = {}

    # 1. Try Standard OIDC UserInfo (Works if 'openid' scope is present)
    try:
        userinfo_response = requests.get(
            "https://api.linkedin.com/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        if userinfo_response.status_code == 200:
            profile_data = userinfo_response.json()
        else:
            print(f"OIDC userinfo failed: {userinfo_response.status_code}")
    except Exception as e:
        print(f"OIDC fetch error: {e}")

    # 2. Try Legacy/Partner 'me' Endpoint (Works for r_liteprofile, r_basicprofile, etc.)
    # We use a broad projection to catch whatever we can
    try:
        # Attempt to fetch extra data using projection with MAX fields
        extra_response = requests.get(
            "https://api.linkedin.com/v2/me?projection=(id,vanityName,localizedHeadline,headline,firstName,lastName,profilePicture(displayImage~:playableStreams),positions,skills,educations,backgroundPicture,industryId)",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        
        if extra_response.status_code == 200:
            extra_data = extra_response.json()
            # If OIDC failed completely, this might be our primary data source
            if not profile_data:
                profile_data = extra_data
                # Map legacy fields to OIDC-like structure if needed for frontend compatibility
                if "localizedFirstName" in extra_data and "name" not in profile_data:
                    profile_data["name"] = f"{extra_data.get('localizedFirstName', '')} {extra_data.get('localizedLastName', '')}"
            else:
                profile_data.update(extra_data)
        else:
            print(f"Legacy 'me' fetch failed ({extra_response.status_code}). Response: {extra_response.text}")
            
    except Exception as e:
        print(f"Error fetching extra data: {e}")

    # Ensure keys exist but are empty to prevent frontend errors
    profile_data.setdefault("positions", {})
    profile_data.setdefault("skills", [])
    profile_data.setdefault("educations", {})
    
    # Attach meta info so frontend can show which scopes were used
    legacy_enabled = os.getenv("LINKEDIN_USE_LEGACY_SCOPES", "").lower() in {"1", "true", "yes"}
    legacy_requested = scope_mode in {"lite", "basic", "full", "combined"}
    if legacy_requested and legacy_enabled:
        if scope_mode == "lite":
            scopes_used = "r_liteprofile r_emailaddress"
        elif scope_mode == "basic":
            scopes_used = "r_basicprofile"
        elif scope_mode == "full":
            scopes_used = "r_fullprofile"
        else:
            scopes_used = "openid profile email r_liteprofile r_basicprofile r_fullprofile"
    else:
        scopes_used = "openid profile email"

    profile_data.setdefault("_meta", {})
    profile_data["_meta"].update(
        {
            "scope_mode": scope_mode,
            "legacy_enabled": legacy_enabled,
            "legacy_requested": legacy_requested,
            "scopes_used": scopes_used,
            "legacy_required_for_extras": True,
            "note": (
                "Legacy profile scopes are disabled. Enable LINKEDIN_USE_LEGACY_SCOPES and ensure LinkedIn app approval."
                if legacy_requested and not legacy_enabled
                else ""
            ),
        }
    )

    # Encode profile data to pass to frontend
    encoded_data = urllib.parse.quote(json.dumps(profile_data))
    
    return RedirectResponse(f"{frontend_url}?data={encoded_data}")
