/**
 * app.js
 * Skeleton client-side logic for the ESP32 beverage fridge dashboard.
 *
 * This file focuses on readable, commented code so you can follow along while
 * fleshing out the firmware and web stack. The UI assumes the ESP32 exposes a
 * REST-ish API. You can swap the fetch URLs later once your firmware is ready.
 */

const API_BASE = "/api"; // change to your actual base path when firmware is ready

const dom = {
  fridgeTemp: document.getElementById("fridge-temp"),
  fridgeTarget: document.getElementById("fridge-target"),
  beerTemp: document.getElementById("beer-temp"),
  beerTarget: document.getElementById("beer-target"),
  co2Pressure: document.getElementById("co2-pressure"),
  co2Regulator: document.getElementById("co2-regulator"),
  doorState: document.getElementById("door-state"),
  doorLastOpened: document.getElementById("door-last-opened"),
  eventLog: document.getElementById("event-log"),
  setpointsForm: document.getElementById("setpoints-form"),
  lightingForm: document.getElementById("lighting-form"),
  fridgeSetpointInput: document.getElementById("fridge-setpoint"),
  beerSetpointInput: document.getElementById("beer-setpoint"),
  lightingToggle: document.getElementById("lighting-toggle"),
  lightingBrightness: document.getElementById("lighting-brightness"),
};

/**
 * updateStatusCards
 * Patch DOM nodes with latest sensor readings.
 */
function updateStatusCards(payload) {
  const {
    fridgeTemp,
    fridgeTarget,
    beerTemp,
    beerTarget,
    co2Pressure,
    co2Regulator,
    doorState,
    doorLastOpened,
  } = payload;

  dom.fridgeTemp.textContent = formatNumber(fridgeTemp);
  dom.fridgeTarget.textContent = formatNumber(fridgeTarget);
  dom.beerTemp.textContent = formatNumber(beerTemp);
  dom.beerTarget.textContent = formatNumber(beerTarget);
  dom.co2Pressure.textContent = formatNumber(co2Pressure);
  dom.co2Regulator.textContent = formatNumber(co2Regulator);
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
 * Mock implementation of a polling call. Replace the timeout with a real
 * `fetch` once the ESP32 endpoint is live.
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
 * Demonstrates how to send form data to the MCU. Replace the `console.log`
 * with a real `fetch` call later.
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

/**
 * submitLighting
 * Same idea for a lighting control endpoint.
 */
async function submitLighting(event) {
  event.preventDefault();

  const payload = {
    enabled: dom.lightingToggle.checked,
    brightness: Number(dom.lightingBrightness.value),
  };

  appendEvent({
    message: `Lighting ${payload.enabled ? "enabled" : "disabled"} @ ${payload.brightness}% brightness`,
  });

  try {
    // await fetch(`${API_BASE}/lighting`, { method: "POST", body: JSON.stringify(payload) });
    console.log("POST", `${API_BASE}/lighting`, payload);
  } catch (error) {
    appendEvent({ message: `❌ Lighting update failed: ${error.message}` });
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
  dom.lightingToggle.checked = true;
  dom.lightingBrightness.value = 80;
}

function registerEventHandlers() {
  dom.setpointsForm.addEventListener("submit", submitSetpoints);
  dom.lightingForm.addEventListener("submit", submitLighting);
}

function init() {
  primeForms();
  registerEventHandlers();
  fetchStatus();
  // Poll every 15 seconds for now. Adjust once you have real data.
  setInterval(fetchStatus, 15000);
}

window.addEventListener("DOMContentLoaded", init);
