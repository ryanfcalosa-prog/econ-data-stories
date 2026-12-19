"""Run ONCE on your own computer to authorise the pipeline for your YouTube channel.

1. Google Cloud Console -> new project -> enable "YouTube Data API v3".
2. OAuth consent screen: External, add yourself as test user, then PUBLISH the app
   (testing-mode refresh tokens expire after 7 days).
3. Credentials -> Create OAuth client ID -> Desktop app -> download JSON as client_secret.json.
4. pip install google-auth-oauthlib && python tools/get_refresh_token.py client_secret.json
5. Sign in with the Google account that owns the NEW channel (not a Calosa account),
   choose the channel, and copy the three values into GitHub Secrets.
"""
import json
import sys

from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.force-ssl",
          # optional, for the growth dashboard: watch time + a Drive mirror of the stats (stats workflow)
          "https://www.googleapis.com/auth/yt-analytics.readonly", "https://www.googleapis.com/auth/drive.file"]

path = sys.argv[1] if len(sys.argv) > 1 else "client_secret.json"
flow = InstalledAppFlow.from_client_secrets_file(path, SCOPES)
creds = flow.run_local_server(port=0, prompt="consent", access_type="offline")
cfg = json.load(open(path))["installed"]
print("\nAdd these as GitHub repository secrets:\n")
print(f"YT_CLIENT_ID={cfg['client_id']}")
print(f"YT_CLIENT_SECRET={cfg['client_secret']}")
print(f"YT_REFRESH_TOKEN={creds.refresh_token}")
