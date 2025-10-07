// config.js
// Shared configuration store with localStorage persistence and an optional
// backend sync hook you can wire up later from the ESP32 firmware.

const STORAGE_KEY = "esp32:config";

export const DEFAULT_CONFIG = {
  pressure: {
    maxPsi: 30,
  },
  air: {
    ppmNotifyThreshold: 1000,
  },
  fridge: {
    setpointMinC: 1.0,
    setpointMaxC: 7.0,
    notifyLowC: 1.5,
    notifyHighC: 6.5,
  },
};

let current = loadConfigInternal();
const subscribers = new Set();

function loadConfigInternal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    return mergeDefaults(parsed, DEFAULT_CONFIG);
  } catch (e) {
    console.warn("Config load failed, using defaults", e);
    return structuredClone(DEFAULT_CONFIG);
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch (e) {
    console.warn("Config save failed", e);
  }
}

function mergeDefaults(target, defaults) {
  const out = Array.isArray(defaults) ? [] : {};
  for (const key of Object.keys(defaults)) {
    if (typeof defaults[key] === "object" && defaults[key] !== null && !Array.isArray(defaults[key])) {
      out[key] = mergeDefaults(target?.[key] ?? {}, defaults[key]);
    } else {
      out[key] = target?.[key] ?? defaults[key];
    }
  }
  // Copy over any extra keys from target to preserve forward compat
  for (const key of Object.keys(target ?? {})) {
    if (!(key in out)) out[key] = target[key];
  }
  return out;
}

/**
 * getConfig
 * Returns a deep-cloned snapshot of the current configuration.
 */
export function getConfig() {
  return structuredClone(current);
}

/**
 * updateConfig
 * Apply a shallow patch at the top level, merge defaults, persist, and notify.
 * @param {Partial<typeof DEFAULT_CONFIG>} patch
 * @returns {typeof DEFAULT_CONFIG}
 */
export function updateConfig(patch) {
  current = mergeDefaults({ ...current, ...patch }, DEFAULT_CONFIG);
  persist();
  for (const fn of subscribers) {
    try { fn(structuredClone(current)); } catch {}
  }
  return getConfig();
}

/**
 * onConfigChange
 * Subscribe to config updates in-memory. Returns an unsubscribe function.
 */
export function onConfigChange(cb) {
  subscribers.add(cb);
  return () => subscribers.delete(cb);
}

// Stub for future MCU integration. Call this when you want to persist to the device.
/**
 * syncToBackend
 * TODO(back-end): Replace console log with a POST to your device API.
 */
export async function syncToBackend(base = "/api") {
  // Example only; replace with a real fetch when firmware is ready.
  // await fetch(`${base}/config`, { method: "POST", body: JSON.stringify(current) });
  console.log("SYNC CONFIG ->", base, current);
  return true;
}

/**
 * TODO(back-end): Provide a `loadFromBackend(base)` that GETs device config
 * and calls `updateConfig(...)` to hydrate both Admin and Dashboard.
 */
