from base64 import b64encode
from json import dumps
from pathlib import Path

root = Path(__file__).resolve().parent.parent
site = root / "public" if (root / "public").is_dir() else root
types = {".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
         ".json": "application/json; charset=utf-8", ".html": "text/html; charset=utf-8", ".png": "image/png", ".txt": "text/plain; charset=utf-8"}
files = {
    "/" + path.name: [types[path.suffix], b64encode(path.read_bytes()).decode()]
    for path in sorted(site.iterdir()) if path.is_file() and path.suffix in types
}
target = root / "dist" / "server" / "index.js"
target.parent.mkdir(parents=True, exist_ok=True)
auth = (root / "server" / "firebase-auth.js").read_text().replace("export async function", "async function").replace("export const ", "const ")
worker = (root / "server" / "worker.js").read_text().split("\n", 6)[6]
meal_ai = (root / "server" / "meal-ai.js").read_text().replace("export async function", "async function").replace("export const ", "const ")
firestore = (root / "server" / "firestore.js").read_text().replace("export function", "function")
sharing = (root / "server" / "routine-sharing.js").read_text().replace("export async function", "async function")
membership = (root / "server" / "membership.js").read_text().replace("export async function", "async function")
reminder_metrics = (root / "server" / "reminder-metrics.js").read_text().replace("export async function", "async function")
target.write_text("const ASSETS = " + dumps(files) + ";\n" + auth + "\n" + meal_ai + "\n" + firestore + "\n" + sharing + "\n" + membership + "\n" + reminder_metrics + "\n" + worker)
