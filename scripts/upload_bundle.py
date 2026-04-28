import os
import sys
import argparse
import requests
import json

def load_env_file(path):
    """Parses a simple .env file into a dictionary."""
    if not os.path.exists(path):
        return {}
    env = {}
    try:
        with open(path, "r") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                if "=" in line:
                    key, value = line.split("=", 1)
                    env[key.strip()] = value.strip().strip('"').strip("'")
    except Exception as e:
        print(f"Warning: Failed to load .env from {path}: {e}")
    return env

def load_settings_env():
    """Loads Looker env from ~/.gemini/settings.json."""
    path = os.path.expanduser("~/.gemini/settings.json")
    if not os.path.exists(path):
        return {}
    try:
        with open(path, "r") as f:
            settings = json.load(f)
            # Check for MCP server config
            mcp_env = settings.get("mcpServers", {}).get("looker", {}).get("env", {})
            if mcp_env:
                return mcp_env
            # Fallback for older formats if applicable
            return settings.get("env", {})
    except Exception as e:
        print(f"Warning: Failed to load settings from {path}: {e}")
        return {}

def get_looker_config(args):
    """
    Resolves Looker configuration using a hierarchy of sources:
    1. CLI Arguments
    2. Environment Variables
    3. ~/.gemini/settings.json
    4. ~/.gemini/extensions/looker/.env
    5. Local .env file in the current directory
    """
    # Start with an empty config
    config = {}

    # --- Source 5: Local .env ---
    config.update(load_env_file(".env"))

    # --- Source 4: Extension .env ---
    ext_env_path = os.path.expanduser("~/.gemini/extensions/looker/.env")
    config.update(load_env_file(ext_env_path))

    # --- Source 3: settings.json ---
    config.update(load_settings_env())

    # --- Source 2: Environment Variables (Overlay) ---
    for var in ["LOOKER_BASE_URL", "LOOKER_CLIENT_ID", "LOOKER_CLIENT_SECRET"]:
        val = os.environ.get(var)
        if val:
            config[var] = val

    # --- Source 1: CLI Arguments (Final Override) ---
    if args.base_url: config["LOOKER_BASE_URL"] = args.base_url
    if args.client_id: config["LOOKER_CLIENT_ID"] = args.client_id
    if args.client_secret: config["LOOKER_CLIENT_SECRET"] = args.client_secret

    return config

def upload_bundle():
    parser = argparse.ArgumentParser(description="Upload a production bundle to a Looker project.")
    parser.add_argument("project_id", help="The Looker project ID (e.g., developers_playground)")
    parser.add_argument("remote_file", help="The filename to save as in the Looker project (e.g., bundle_viz.js)")
    parser.add_argument("local_path", help="The path to the local bundle file to upload")
    parser.add_argument("--base-url", help="Looker API Base URL")
    parser.add_argument("--client-id", help="Looker API Client ID")
    parser.add_argument("--client-secret", help="Looker API Client Secret")

    args = parser.parse_args()

    # 1. Resolve Configuration
    config = get_looker_config(args)
    
    base_url = config.get("LOOKER_BASE_URL")
    client_id = config.get("LOOKER_CLIENT_ID")
    client_secret = config.get("LOOKER_CLIENT_SECRET")

    # 2. Validation
    missing_vars = []
    if not base_url: missing_vars.append("LOOKER_BASE_URL")
    if not client_id: missing_vars.append("LOOKER_CLIENT_ID")
    if not client_secret: missing_vars.append("LOOKER_CLIENT_SECRET")

    if missing_vars:
        print(f"Error: Missing required configuration: {', '.join(missing_vars)}")
        print("Please set these environment variables or provide them via CLI arguments.")
        sys.exit(1)

    base_url = base_url.rstrip("/")
    
    if not os.path.exists(args.local_path):
        print(f"Error: Local file not found: {args.local_path}")
        sys.exit(1)

    # 3. Auth & Session
    print(f"Authenticating with {base_url}...")
    session = requests.Session()
    try:
        auth_resp = session.post(
            f"{base_url}/api/4.0/login", 
            data={"client_id": client_id, "client_secret": client_secret},
            timeout=10
        )
        auth_resp.raise_for_status()
        auth = auth_resp.json()
        session.headers.update({"Authorization": f"Bearer {auth['access_token']}"})
    except Exception as e:
        print(f"Authentication failed: {e}")
        if 'auth_resp' in locals() and auth_resp.text:
            print(f"Response: {auth_resp.text}")
        sys.exit(1)
    
    # Force Dev Mode
    try:
        session.patch(f"{base_url}/api/4.0/session", json={"workspace_id": "dev"}, timeout=10).raise_for_status()
    except Exception as e:
        print(f"Failed to switch to dev mode: {e}")
        sys.exit(1)

    # 4. Read bundle and upload
    print(f"Reading {args.local_path}...")
    with open(args.local_path, "r", encoding="utf-8") as f:
        content = f.read()

    url = f"{base_url}/api/4.0/projects/{args.project_id}/files"
    body = {"path": args.remote_file, "content": content}

    print(f"Uploading to {args.project_id} as {args.remote_file}...")
    try:
        # Try to update existing file first
        resp = session.put(url, json=body, timeout=30)
        if resp.status_code == 404:
            # If not found, create new
            resp = session.post(url, json=body, timeout=30)
        resp.raise_for_status()
        print(f"Done! {args.remote_file} uploaded successfully ({len(content):,} bytes).")
    except Exception as e:
        print(f"Upload failed: {e}")
        if 'resp' in locals() and resp.text:
            print(f"Response: {resp.text}")
        sys.exit(1)

if __name__ == "__main__":
    upload_bundle()
