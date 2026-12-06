const HISTORY_KEY = "ecovision_history_v1";
const LEGACY_THEME_KEY = "ecovision_theme_v1";
const ONBOARDING_KEY = "ecovision_onboarding_done_v1";
const MAX_STORED_RECORDS = 250;

export function clearLegacyThemePreference() {
  try {
    localStorage.removeItem(LEGACY_THEME_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function loadOnboardingCompleted() {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === "true";
  } catch {
    return false;
  }
}

export function saveOnboardingCompleted(done) {
  try {
    localStorage.setItem(ONBOARDING_KEY, done ? "true" : "false");
  } catch {
    // Ignore storage access errors
  }
}

export function loadPredictionHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePredictionHistory(records) {
  const capped = records.slice(0, MAX_STORED_RECORDS);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(capped));
    return { ok: true, trimmedThumbnails: false };
  } catch {
    // Gracefully strip thumbnails from older entries first if browser quota is reached.
    const withoutOldThumbs = capped.map((item, idx) =>
      idx < 25 ? item : { ...item, thumbnailDataUrl: "" }
    );
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(withoutOldThumbs));
      return { ok: true, trimmedThumbnails: true };
    } catch {
      const compact = withoutOldThumbs.slice(0, 50).map((item) => ({
        ...item,
        thumbnailDataUrl: "",
      }));
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(compact));
        return { ok: true, trimmedThumbnails: true };
      } catch {
        return { ok: false, trimmedThumbnails: true };
      }
    }
  }
}

export function estimateHistoryStorageBytes() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY) || "";
    return new Blob([raw]).size;
  } catch {
    return 0;
  }
}
