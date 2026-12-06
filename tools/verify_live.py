"""Check the deployed site with one real photo.

    python verify_live.py https://BACKEND.onrender.com https://FRONTEND.vercel.app photo.jpg
"""
import re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import check_health, predict, request  # noqa: E402


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    backend, frontend, image = sys.argv[1].rstrip("/"), sys.argv[2].rstrip("/"), sys.argv[3]
    results = {}
    results["backend health and model"] = check_health(backend)
    ok, head = predict(backend, image, origin=frontend)
    results["real prediction"] = ok
    results["CORS allows the frontend"] = head.get("access-control-allow-origin") in (frontend, "*")
    html = ""
    for route in ("/", "/scanner", "/analytics", "/history", "/knowledge", "/research"):
        status, _, body = request(frontend + route)
        results[f"page {route} is served"] = status == 200 and b'id="root"' in body
        html = html or body.decode("utf-8", "replace")
    bundle = ""
    for src in re.findall(r'(?:src|href)="(/assets/[^"]+\.js)"', html):
        bundle += request(frontend + src)[2].decode("utf-8", "replace")
    results["frontend built with the backend address"] = backend in bundle
    for name, passed in results.items():
        print("PASS" if passed else "FAIL", name)
    print("Still check by eye: dashboard renders, scanning works, history saves, no console errors, Render logs clean.")
    sys.exit(0 if all(results.values()) else 1)


if __name__ == "__main__":
    main()
