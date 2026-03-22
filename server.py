import json
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


HOST = "127.0.0.1"
PORT = 8000
SWIPES_PATH = Path(__file__).with_name("swipes.json")


class DataSwipeHandler(SimpleHTTPRequestHandler):
    def do_GET(self) -> None:
        if self.path_matches("/api/swipes"):
            self.handle_get_swipes()
            return

        super().do_GET()

    def do_POST(self) -> None:
        if self.path_matches("/api/swipes"):
            self.handle_post_swipes()
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Not found")

    def handle_get_swipes(self) -> None:
        payload = self.read_swipes_file()
        self.send_json(HTTPStatus.OK, payload)

    def handle_post_swipes(self) -> None:
        content_length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(content_length)

        try:
            incoming = json.loads(raw.decode("utf-8") or "{}")
            payload = self.normalize_payload(incoming)
        except (UnicodeDecodeError, json.JSONDecodeError, ValueError) as error:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})
            return

        self.write_swipes_file(payload)
        self.send_json(HTTPStatus.OK, {"ok": True, "saved": len(payload["ratings"])})

    def path_matches(self, target: str) -> bool:
        return urlparse(self.path).path == target

    def read_swipes_file(self) -> dict:
        if not SWIPES_PATH.exists():
            return self.default_payload()

        try:
            payload = json.loads(SWIPES_PATH.read_text(encoding="utf-8"))
            return self.normalize_payload(payload)
        except (json.JSONDecodeError, OSError, ValueError):
            return self.default_payload()

    def write_swipes_file(self, payload: dict) -> None:
        SWIPES_PATH.parent.mkdir(parents=True, exist_ok=True)
        temp_path = SWIPES_PATH.with_suffix(".json.tmp")
        temp_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        temp_path.replace(SWIPES_PATH)

    def normalize_payload(self, payload: object) -> dict:
        if not isinstance(payload, dict):
            raise ValueError("Swipe payload must be a JSON object.")

        raw_ratings = payload.get("ratings", [])
        if not isinstance(raw_ratings, list):
            raise ValueError("Swipe payload must contain a ratings array.")

        ratings = []
        for item in raw_ratings:
            if not isinstance(item, dict):
                continue

            try:
                dataset_id = int(item.get("id"))
                value = int(item.get("value"))
            except (TypeError, ValueError):
                continue

            if value not in (-1, 1):
                continue

            direction = item.get("direction")
            if direction not in {"left", "right"}:
                direction = "right" if value > 0 else "left"

            decision = item.get("decision")
            if decision not in {"yes", "no"}:
                decision = "yes" if value > 0 else "no"

            ratings.append(
                {
                    "id": dataset_id,
                    "headline": str(item.get("headline", "")).strip(),
                    "edition": str(item.get("edition", "")).strip(),
                    "value": value,
                    "direction": direction,
                    "decision": decision,
                    "swipedAt": str(item.get("swipedAt", "")).strip(),
                }
            )

        view = payload.get("view")
        normalized_view = view if view in {"deck", "results"} else "deck"

        current_id = payload.get("currentId")
        if not isinstance(current_id, int):
            current_id = None

        raw_result_ids = payload.get("resultIds", [])
        result_ids = []
        if isinstance(raw_result_ids, list):
            for item in raw_result_ids:
                try:
                    result_ids.append(int(item))
                except (TypeError, ValueError):
                    continue

        updated_at = payload.get("updatedAt")
        if not isinstance(updated_at, str) or not updated_at.strip():
            updated_at = datetime.now(timezone.utc).isoformat()

        return {
            "ratings": ratings,
            "view": normalized_view,
            "currentId": current_id,
            "resultIds": result_ids,
            "updatedAt": updated_at,
        }

    def default_payload(self) -> dict:
        return {
            "ratings": [],
            "view": "deck",
            "currentId": None,
            "resultIds": [],
            "updatedAt": None,
        }

    def send_json(self, status: HTTPStatus, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), DataSwipeHandler)
    print(f"Serving DataSwipe at http://{HOST}:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
