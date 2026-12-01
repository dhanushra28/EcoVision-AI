"""Secure runtime provisioning for trained model artifacts without storing binaries in Git."""

from __future__ import annotations

import hashlib
import logging
import os
import shutil
import tempfile
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

logger = logging.getLogger(__name__)

CHUNK_SIZE = 65536


class ModelProvisioningError(RuntimeError):
    """Raised when downloading or verifying remote model artifacts fails."""


def compute_file_sha256(file_path: Path) -> str:
    """Return lowercase hexadecimal SHA-256 digest of a file."""
    digest = hashlib.sha256()
    with open(file_path, "rb") as handle:
        while chunk := handle.read(CHUNK_SIZE):
            digest.update(chunk)
    return digest.hexdigest()


def _validate_download_url(url: str) -> None:
    parsed = urllib.parse.urlparse(url)
    allow_insecure = os.getenv("ALLOW_INSECURE_MODEL_URL", "false").strip().lower() == "true"
    allowed_schemes = ("https", "http") if allow_insecure else ("https",)
    if parsed.scheme not in allowed_schemes or not parsed.netloc:
        raise ModelProvisioningError(
            f"Invalid or insecure model URL scheme '{parsed.scheme}'. HTTPS is required."
        )


def _download_to_temp(url: str, target_dir: Path, auth_token: str = "") -> Path:
    _validate_download_url(url)
    target_dir.mkdir(parents=True, exist_ok=True)

    headers = {"User-Agent": "EcoVision-AI-ModelProvisioner/1.0"}
    if auth_token:
        headers["Authorization"] = f"Bearer {auth_token}"

    request = urllib.request.Request(url, headers=headers, method="GET")
    fd, tmp_name = tempfile.mkstemp(prefix=".download_", dir=str(target_dir))
    os.close(fd)
    tmp_path = Path(tmp_name)

    try:
        with urllib.request.urlopen(request, timeout=120) as response, open(
            tmp_path, "wb"
        ) as out_file:
            shutil.copyfileobj(response, out_file, length=CHUNK_SIZE)
        return tmp_path
    except Exception as exc:
        tmp_path.unlink(missing_ok=True)
        raise ModelProvisioningError(f"Failed to download model artifact: {exc}") from exc


def _safe_extract_zip(archive_path: Path, dest_dir: Path) -> None:
    """Extract zip contents safely, preventing path-traversal (Zip Slip)."""
    dest_resolved = dest_dir.resolve()
    with zipfile.ZipFile(archive_path, "r") as zf:
        for member in zf.infolist():
            member_path = (dest_resolved / member.filename).resolve()
            if dest_resolved not in member_path.parents and member_path != dest_resolved:
                raise ModelProvisioningError(
                    f"Unsafe zip entry detected: {member.filename}"
                )
        zf.extractall(dest_resolved)


def ensure_model_artifacts(
    model_path: Path,
    model_download_url: str = "",
    model_archive_url: str = "",
    expected_sha256: str = "",
    auth_token: str = "",
) -> bool:
    """
    Ensure `model_path` exists locally, downloading securely from remote URL if missing.

    Returns True if a remote download occurred, False if `model_path` was already present.
    """
    if model_path.is_file():
        return False

    download_url = model_archive_url.strip() or model_download_url.strip()
    if not download_url:
        return False

    is_archive = bool(model_archive_url.strip())
    target_dir = model_path.parent
    tmp_file = _download_to_temp(
        url=download_url,
        target_dir=target_dir,
        auth_token=auth_token.strip(),
    )

    try:
        normalized_expected = expected_sha256.strip().lower()
        if is_archive:
            _safe_extract_zip(tmp_file, target_dir)
            tmp_file.unlink(missing_ok=True)
            if not model_path.is_file():
                nested = next(target_dir.rglob(model_path.name), None)
                if nested is None:
                    raise ModelProvisioningError(
                        f"Archive extracted, but '{model_path.name}' was not found."
                    )
                shutil.move(str(nested), str(model_path))
            if normalized_expected:
                actual = compute_file_sha256(model_path)
                if actual != normalized_expected:
                    model_path.unlink(missing_ok=True)
                    raise ModelProvisioningError(
                        f"SHA-256 mismatch for {model_path.name}: expected {normalized_expected}, got {actual}"
                    )
        else:
            if normalized_expected:
                actual = compute_file_sha256(tmp_file)
                if actual != normalized_expected:
                    raise ModelProvisioningError(
                        f"SHA-256 mismatch for downloaded model: expected {normalized_expected}, got {actual}"
                    )
            tmp_file.replace(model_path)

        logger.info("Provisioned model artifact cleanly at %s", model_path)
        return True
    except Exception:
        tmp_file.unlink(missing_ok=True)
        raise
