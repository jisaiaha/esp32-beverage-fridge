/**
 * app.js
 * Skeleton client-side logic for the ESP32 beverage fridge dashboard.
 *
 * This file focuses on readable, commented code so you can follow along while
 * fleshing out the firmware and web stack. The UI assumes the ESP32 exposes a
 * REST-ish API. You can swap the fetch URLs later once your firmware is ready.
 *
 * TODO(back-end): Replace all mock data and console.log calls with real
 * HTTP requests to the ESP32 (e.g., GET /api/status, POST /api/pressure,
 * POST /api/setpoints). Persist device-side configuration to NVS.
 */
import { getConfig } from "./config.js";

const API_BASE = "/api"; // change to your actual base path when firmware is ready

const dom = {
  fridgeTemp: document.getElementById("fridge-temp"),
  fridgeTarget: document.getElementById("fridge-target"),
  beerTemp: document.getElementById("beer-temp"),
  beerTarget: document.getElementById("beer-target"),
  co2Pressure: document.getElementById("co2-pressure"),
  co2Regulator: document.getElementById("co2-regulator"),
  co2Ppm: document.getElementById("co2-ppm"),
  doorState: document.getElementById("door-state"),
  doorLastOpened: document.getElementById("door-last-opened"),
  eventLog: document.getElementById("event-log"),
  setpointsForm: document.getElementById("setpoints-form"),
  fridgeSetpointInput: document.getElementById("fridge-setpoint"),
  beerSetpointInput: document.getElementById("beer-setpoint"),
  pressureForm: document.getElementById("pressure-form"),
  pressureSetpointInput: document.getElementById("pressure-setpoint"),
  pressureSlider: document.getElementById("pressure-slider"),
  
};

/**
 * updateStatusCards
 * Patch DOM nodes with latest sensor readings.
 *
 * @param {Object} payload - Latest readings from the device API.
 * @param {number} payload.fridgeTemp - Fridge air temperature in °C.
 * @param {number} payload.fridgeTarget - Active control target for fridge in °C.
 * @param {number} payload.beerTemp - Beer line temperature in °C.
 * @param {number} payload.beerTarget - Beer line target in °C.
 * @param {number} payload.co2Pressure - Line pressure in PSI.
 * @param {number} payload.co2Regulator - Regulator setpoint in PSI.
 * @param {number} [payload.co2Ppm] - Ambient CO₂ ppm if available.
 * @param {string} payload.doorState - Door state label.
 * @param {number|string|Date} payload.doorLastOpened - Timestamp-ish.
 */
function updateStatusCards(payload) {
  const {
    fridgeTemp,
    fridgeTarget,
    beerTemp,
    beerTarget,
    co2Pressure,
    co2Regulator,
    co2Ppm,
    doorState,
    doorLastOpened,
  } = payload;

  dom.fridgeTemp.textContent = formatNumber(fridgeTemp);
  dom.fridgeTarget.textContent = formatNumber(fridgeTarget);
  dom.beerTemp.textContent = formatNumber(beerTemp);
  dom.beerTarget.textContent = formatNumber(beerTarget);
  dom.co2Pressure.textContent = formatNumber(co2Pressure);
  dom.co2Regulator.textContent = formatNumber(co2Regulator);
  if (dom.co2Ppm) dom.co2Ppm.textContent = formatNumber(co2Ppm);
  dom.doorState.textContent = doorState ?? "--";
  dom.doorLastOpened.textContent = formatTimestamp(doorLastOpened);
}

/**
 * appendEvent
 * Adds a new entry to the event log. Helpful for debugging and gives users
 * a sense that their actions worked.
 */
function appendEvent({ message, timestamp = Date.now() }) {
  if (!message) return;

  if (dom.eventLog.querySelector(".placeholder")) {
    dom.eventLog.innerHTML = "";
  }

  const entry = document.createElement("li");
  const text = document.createElement("span");
  text.textContent = message;

  const time = document.createElement("span");
  time.className = "timestamp";
  time.textContent = formatTimestamp(timestamp);

  entry.append(text, time);
  dom.eventLog.prepend(entry);
}

/**
 * fetchStatus
 * Mock implementation of a polling call.
 *
 * TODO(back-end): Replace with GET `${API_BASE}/status` (JSON) once live.
 */
async function fetchStatus() {
  try {
    // Example placeholder payload. Swap out with `await fetch(...)` later.
    const fakeResponse = await Promise.resolve({
      ok: true,
      json: async () => ({
        fridgeTemp: 3.2,
        fridgeTarget: 3.5,
        beerTemp: 3.8,
        beerTarget: 4.0,
        co2Pressure: 12.5,
        co2Regulator: 12,
        co2Ppm: 420,
        doorState: "Closed",
        doorLastOpened: Date.now() - 1000 * 60 * 42,
      }),
    });

    if (!fakeResponse.ok) throw new Error("Failed to load status");

    const data = await fakeResponse.json();
    updateStatusCards(data);
  } catch (error) {
    console.error(error);
    appendEvent({ message: `⚠️ ${error.message}` });
  }
}

/**
 * submitSetpoints
 * Demonstrates how to send form data to the MCU.
 *
 * TODO(back-end): POST `${API_BASE}/setpoints` with payload shape below.
 * TODO(ui): Clamp inputs using admin-configured min/max (fridge.setpointMinC/MaxC).
 */
async function submitSetpoints(event) {
  event.preventDefault();

  const payload = {
    fridge: parseFloat(dom.fridgeSetpointInput.value),
    beer: parseFloat(dom.beerSetpointInput.value),
  };

  appendEvent({ message: `Setpoints queued → fridge ${payload.fridge}°C, beer ${payload.beer}°C` });

  try {
    // await fetch(`${API_BASE}/setpoints`, { method: "POST", body: JSON.stringify(payload) });
    console.log("POST", `${API_BASE}/setpoints`, payload);
  } catch (error) {
    appendEvent({ message: `❌ Failed to update setpoints: ${error.message}` });
  }
}

 */
async function submitPressure(event) {
  event.preventDefault();

  const payload = {
    targetPsi: parseFloat(dom.pressureSetpointInput.value),
  };

  appendEvent({ message: `Pressure target set to ${payload.targetPsi} PSI` });

  try {
    // await fetch(`${API_BASE}/pressure`, { method: "POST", body: JSON.stringify(payload) });
    console.log("POST", `${API_BASE}/pressure`, payload);
  } catch (error) {
    appendEvent({ message: `�?O Pressure update failed: ${error.message}` });
  }
}

/** Utility helpers */
function formatNumber(value) {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return "--";
  }
  return Number(value).toFixed(1);
}

function formatTimestamp(value) {
  if (!value) return "--";
  const date = typeof value === "number" ? new Date(value) : new Date(String(value));
  return date.toLocaleString();
}

function primeForms() {
  // Sensible defaults you can tweak once you know your ideal setpoints
  dom.fridgeSetpointInput.value = 3.5;
  dom.beerSetpointInput.value = 4.0;
  if (dom.pressureSetpointInput) dom.pressureSetpointInput.value = 12.0;
  if (dom.pressureSlider) dom.pressureSlider.value = dom.pressureSetpointInput.value;
}

function registerEventHandlers() {
  dom.setpointsForm.addEventListener("submit", submitSetpoints);
  if (dom.pressureForm) dom.pressureForm.addEventListener("submit", submitPressure);
  if (dom.pressureSlider && dom.pressureSetpointInput) {
    dom.pressureSlider.addEventListener("input", () => {
      dom.pressureSetpointInput.value = dom.pressureSlider.value;
    });
    dom.pressureSetpointInput.addEventListener("input", () => {
      dom.pressureSlider.value = dom.pressureSetpointInput.value;
    });
  }
}

function init() {
  const cfg = getConfig();
  if (dom.pressureSlider) dom.pressureSlider.max = cfg.pressure.maxPsi;
  if (dom.pressureSetpointInput && dom.pressureSlider) {
    const v = Math.min(Number(dom.pressureSetpointInput.value), Number(dom.pressureSlider.max));
    dom.pressureSetpointInput.value = v;
    dom.pressureSlider.value = v;
  }
  primeForms();
  registerEventHandlers();
  fetchStatus();
  // Poll every 15 seconds for now. Adjust once you have real data.
  setInterval(fetchStatus, 15000);
}

window.addEventListener("DOMContentLoaded", init);
