"""Render the first installation's IAM import without logging user credentials."""
import getpass
import json
import os
from pathlib import Path
import re
import sys
import tempfile

root = Path(sys.argv[1])
target = root / ".secrets/realm-import/ecommerce-armas-realm.json"
template = json.loads((root / "deploy/keycloak/ecommerce-armas-realm.template.json").read_text())
settings = dict(line.split("=", 1) for line in (root / ".env").read_text().splitlines()
                if "=" in line and not line.startswith("#"))
admin = template["users"][1]
old = json.loads(target.read_text()) if target.exists() else {}
previous = next((u for u in old.get("users", []) if u.get("id") == admin["id"]), None)
if previous:
    template["users"][1] = previous
else:
    email = os.getenv("BOOTSTRAP_ADMIN_EMAIL") or settings.get("BOOTSTRAP_ADMIN_EMAIL")
    password = os.getenv("BOOTSTRAP_ADMIN_PASSWORD") or settings.get("BOOTSTRAP_ADMIN_PASSWORD")
    if sys.stdin.isatty():
        email = email or input("E-mail do primeiro administrador: ").strip()
        password = password or getpass.getpass("Senha inicial (mínimo 12 caracteres): ")
    if not email or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) or len(email)>254:
        sys.exit("Set BOOTSTRAP_ADMIN_EMAIL to a valid email address.")
    if not password or not 12 <= len(password) <= 128:
        sys.exit("Set BOOTSTRAP_ADMIN_PASSWORD to a password of 12–128 characters.")
    admin["username"] = admin["email"] = email.strip().lower()
    admin["credentials"][0]["value"] = password
for client in template["clients"]:
    if client.get("secret") == "__KEYCLOAK_CLIENT_SECRET__":
        client["secret"] = settings["KEYCLOAK_CLIENT_SECRET"]
with tempfile.NamedTemporaryFile("w", dir=target.parent, delete=False) as output:
    json.dump(template, output)
    output.flush()
    # Container UID differs from the host. The parent secrets directory is owner-only.
    os.chmod(output.name, 0o644)
os.replace(output.name, target)
