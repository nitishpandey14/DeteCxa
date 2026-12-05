
"""
DeteCxa - Google OAuth 2.0 Integration
Generates OAuth authorization URL and exchanges authorization code for tokens.
"""

from flask import current_app
from google_auth_oauthlib.flow import Flow


def get_oauth_flow(state: str = None):
    """Instantiate Google OAuth flow from environment settings."""
    client_id = current_app.config.get('GOOGLE_CLIENT_ID')
    client_secret = current_app.config.get('GOOGLE_CLIENT_SECRET')
    redirect_uri = current_app.config.get('GOOGLE_REDIRECT_URI')
    scopes = current_app.config.get('GOOGLE_SCOPES')

    client_config = {
        "web": {
            "client_id": client_id,
            "client_secret": client_secret,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [redirect_uri]
        }
    }

    flow = Flow.from_client_config(
        client_config,
        scopes=scopes,
        state=state,
        autogenerate_code_verifier=False
    )
    flow.redirect_uri = redirect_uri
    return flow


def generate_authorization_url(state: str):
    """Generate Google OAuth consent URL."""
    flow = get_oauth_flow(state=state)

    authorization_url, _ = flow.authorization_url(
        access_type='offline',
        prompt='consent'
    )

    return authorization_url


def exchange_code_for_credentials(code: str, state: str = None):
    """Exchange authorization code for token credentials dict."""
    flow = get_oauth_flow(state=state)
    flow.fetch_token(code=code)
    creds = flow.credentials

    return {
        'token': creds.token,
        'refresh_token': creds.refresh_token,
        'token_uri': creds.token_uri,
        'client_id': creds.client_id,
        'client_secret': creds.client_secret,
        'scopes': creds.scopes,
        'expiry': creds.expiry.isoformat() if creds.expiry else None
    }
