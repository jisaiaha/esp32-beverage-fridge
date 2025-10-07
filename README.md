ESP32 Beverage Fridge

Minimal instructions to preview the web UI locally and check the layout.

Quick Local Preview

- Files live in `web/` (`index.html`, `styles.css`, `app.js`).
- Serve the folder with any static server. Example with Python 3:
  - `cd web`
  - `python -m http.server 8000`
- Open `http://localhost:8000` in your browser.
- Admin page: `http://localhost:8000/admin.html` (config + thresholds).
- No firmware required; API calls are stubbed for layout-only testing.

Configuration

- Shared config lives in `web/config.js` (persisted to `localStorage`).
- Both Dashboard (`index.html`) and Admin (`admin.html`) read/write config.
- Ready for future ESP32 sync via `syncToBackend('/api')` stub.

TODOs

- HTTP server on ESP32
  - Choose and implement filesystem (SPIFFS or LittleFS) and HTTP server.
  - Serve `index.html`, `styles.css`, `app.js`, and assets.
  - Add endpoints: `GET /api/status`, `POST /api/setpoints`, `POST /api/pressure`, `GET/POST /api/config`.
- Pressure sensor (ADC integration)
  - Read raw ADC for line/regulator pressure; calibrate to PSI.
  - Enforce `pressure.maxPsi` from config on-device.
- Temperature sensors (ADC / digital)
  - Integrate fridge and beer line temperature sensors.
  - Air temperature sensor: unknown yet (TBD).
  - Add notification thresholds and clamping based on config.
- Lid switch (GPIO integration)
  - Detect open/close via GPIO with debounce/interrupt.
  - Update `doorState` and `doorLastOpened` in status.
- Air quality sensor integration
  - Select sensor (e.g., CCS811/SCD4x or similar) — TBD.
  - Map to CO₂ PPM and trigger notify threshold.
- Config sync
  - Implement `GET/POST /api/config` on device and wire `syncToBackend`.
  - Persist to ESP32 NVS and hydrate UI on load.
- UI clamps & validation
  - Clamp fridge setpoint inputs to Admin-configured range.
  - Clamp pressure target to `maxPsi` (already applied on slider); enforce backend too.

Notes

- Encoding: UI uses `°C` and `CO₂` symbols; if compiling assets elsewhere, ensure UTF‑8.
