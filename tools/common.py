"""Small HTTP helpers (standard library only)."""
import json, mimetypes, urllib.error, urllib.request, uuid
from pathlib import Path


def request(url, data=None, headers=None, method=None, timeout=180):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read()
    except urllib.error.HTTPError as e:
        return e.code, {k.lower(): v for k, v in e.headers.items()}, e.read()


def check_health(base):
    status, _, body = request(base + "/api/health")
    data = json.loads(body) if status == 200 else {}
    print("health:", status, "model_loaded =", data.get("model_loaded"), "model_version =", data.get("model_version"))
    return status == 200 and data.get("model_loaded") is True


def predict(base, image, origin=None):
    image = Path(image)
    mark = uuid.uuid4().hex
    kind = mimetypes.guess_type(image.name)[0] or "image/jpeg"
    body = (f'--{mark}\r\nContent-Disposition: form-data; name="file"; filename="upload{image.suffix}"\r\n'
            f"Content-Type: {kind}\r\n\r\n").encode() + image.read_bytes() + f"\r\n--{mark}--\r\n".encode()
    headers = {"Content-Type": f"multipart/form-data; boundary={mark}"}
    if origin:
        headers["Origin"] = origin
    status, head, out = request(base + "/api/predict", body, headers, "POST")
    data = json.loads(out) if status == 200 else {}
    print("predict:", status, data.get("predicted_class"), data.get("confidence"))
    return status == 200 and bool(data.get("predicted_class")), head
