"""Check every file against MANIFEST.sha256. Run right after extracting: python tools/verify_package.py"""
import hashlib, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
bad = []
lines = (root / "MANIFEST.sha256").read_text(encoding="utf-8").splitlines()
for line in lines:
    digest, name = line.split("  ", 1)
    path = root / name
    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        bad.append(name)
print(f"{len(lines)} files checked, {len(bad)} problems", *bad, sep="\n")
sys.exit(1 if bad else 0)
