/**
 * Client-side persistence for genuine MRI prediction history using localStorage.
 * Never fabricates or seeds synthetic records.
 */

const STORAGE_KEY = "neurocare_ai_prediction_history_v1";
const MAX_HISTORY_ITEMS = 25;

export function loadPredictionHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePredictionHistory(records) {
  try {
    const trimmed = records.slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors gracefully without disrupting analysis.
  }
}

export function clearPredictionHistory() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function createThumbnailDataUrl(file, maxEdge = 112) {
  return new Promise((resolve) => {
    if (!file) {
      resolve(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxEdge / Math.max(img.width || maxEdge, img.height || maxEdge));
        const w = Math.max(1, Math.round((img.width || maxEdge) * scale));
        const h = Math.max(1, Math.round((img.height || maxEdge) * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(null);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    img.src = objectUrl;
  });
}
