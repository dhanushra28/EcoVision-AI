"""Start the backend, load V1 and classify one real photo. Run with the backend's Python.

    backend\\.venv\\Scripts\\python.exe tools\\smoke_test.py "C:\\path\\to\\photo.jpg"
"""
import json, socket, subprocess, sys, time
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import check_health, predict, request  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]


def main():
    if len(sys.argv) != 2 or not Path(sys.argv[1]).is_file():
        sys.exit(__doc__)
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    base, origin = f"http://127.0.0.1:{port}", "http://localhost:5173"
    server = subprocess.Popen([sys.executable, "-B", "-m", "uvicorn", "app.main:app", "--port", str(port)], cwd=ROOT / "backend")
    results = {}
    try:
        for _ in range(120):
            if server.poll() is not None:
                sys.exit("FAIL backend exited during start; see the error above")
            try:
                results["health and V1 model loaded"] = check_health(base)
                break
            except OSError:
                time.sleep(1)
        else:
            sys.exit("FAIL backend did not answer")
        ok, head = predict(base, sys.argv[1], origin=origin)
        results["real prediction"] = ok
        results["CORS header for the local frontend"] = head.get("access-control-allow-origin") == origin
        status, _, _ = request(base + "/api/predict", b"", {"Content-Type": "multipart/form-data; boundary=x"}, "POST")
        results["empty upload rejected"] = 400 <= status < 500
    finally:
        server.terminate()
        server.wait(timeout=30)
    for name, passed in results.items():
        print("PASS" if passed else "FAIL", name)
    sys.exit(0 if all(results.values()) else 1)


if __name__ == "__main__":
    main()
