// admin.js
// Admin panel for managing device configuration and notification thresholds.
// Persists settings via config.js (localStorage for now) and provides a hook
// to sync with the ESP32 once the firmware HTTP API is ready.
import { getConfig, updateConfig, syncToBackend, DEFAULT_CONFIG } from "./config.js";

const dom = {
  maxPsi: document.getElementById("admin-max-psi"),
  ppmThreshold: document.getElementById("admin-ppm-threshold"),
  fridgeMin: document.getElementById("admin-fridge-min"),
  fridgeMax: document.getElementById("admin-fridge-max"),
  fridgeNotifyLow: document.getElementById("admin-fridge-notify-low"),
  fridgeNotifyHigh: document.getElementById("admin-fridge-notify-high"),
  saveForm: document.getElementById("save-admin"),
  syncForm: document.getElementById("sync-admin"),
  saveStatus: document.getElementById("save-status"),
};

/** Populate form fields from the current config snapshot. */
function loadIntoForm(cfg) {
  dom.maxPsi.value = cfg.pressure.maxPsi;
  dom.ppmThreshold.value = cfg.air.ppmNotifyThreshold;
  dom.fridgeMin.value = cfg.fridge.setpointMinC;
  dom.fridgeMax.value = cfg.fridge.setpointMaxC;
  dom.fridgeNotifyLow.value = cfg.fridge.notifyLowC;
  dom.fridgeNotifyHigh.value = cfg.fridge.notifyHighC;
}

/** Collect and normalize form values into a config patch. */
function getFormValues() {
  return {
    pressure: {
      maxPsi: clamp(parseFloat(dom.maxPsi.value), 0, 80),
    },
    air: {
      ppmNotifyThreshold: clamp(parseFloat(dom.ppmThreshold.value), 0, 10000),
    },
    fridge: {
      setpointMinC: parseFloat(dom.fridgeMin.value),
      setpointMaxC: parseFloat(dom.fridgeMax.value),
      notifyLowC: parseFloat(dom.fridgeNotifyLow.value),
      notifyHighC: parseFloat(dom.fridgeNotifyHigh.value),
    },
  };
}

/** Basic client-side validation for related fields. */
function validate(values) {
  const errs = [];
  if (!(values.fridge.setpointMinC <= values.fridge.setpointMaxC)) {
    errs.push("Fridge min must be <= max");
  }
  if (!(values.fridge.notifyLowC <= values.fridge.notifyHighC)) {
    errs.push("Fridge notify low must be <= high");
  }
  // Keep notify thresholds within outer range for sanity
  if (values.fridge.notifyLowC < values.fridge.setpointMinC) {
    errs.push("Notify low below allowed range");
  }
  if (values.fridge.notifyHighC > values.fridge.setpointMaxC) {
    errs.push("Notify high above allowed range");
  }
  return errs;
}

/** Clamp a number between lo and hi (inclusive). */
function clamp(n, lo, hi) {
  n = Number.isFinite(n) ? n : lo;
  return Math.max(lo, Math.min(hi, n));
}

/** Display a transient status message under the Save card. */
function showStatus(msg, ok = true) {
  dom.saveStatus.textContent = msg;
  dom.saveStatus.style.color = ok ? "" : "#fca5a5"; // red-ish when error
}

function init() {
  const cfg = getConfig();
  loadIntoForm(cfg);

  // TODO(back-end): On load, GET device config and hydrate UI, then call
  // updateConfig(...) so Dashboard and Admin share the latest settings.

  dom.saveForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const values = getFormValues();
    const errors = validate(values);
    if (errors.length) {
      showStatus(errors.join("; "), false);
      return;
    }
    updateConfig(values);
    showStatus("Settings saved");
  });

  dom.syncForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await syncToBackend("/api");
      showStatus("Sync requested (see console)");
    } catch (err) {
      showStatus(`Sync failed: ${err.message}`, false);
    }
  });
}

window.addEventListener("DOMContentLoaded", init);
