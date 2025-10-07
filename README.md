# ESP32 Beverage Fridge

This repository will eventually hold the firmware for an ESP32 powered keg fridge, but for now we're laying the groundwork with a skeleton web UI. The page gives you a place to plug sensor readings and controls into once the MCU firmware exposes APIs.

## Project layout

```
web/
├── index.html   # Semantic markup for the dashboard
├── styles.css   # Modern dark theme styling with responsive layout
└── app.js       # Lightweight controller with placeholder fetch logic
```

## Trying the UI locally

You do not need to flash the ESP32 or push anything to a remote Git host yet—the files live in this repository. Feel free to
experiment in-place, and once you're happy you can push the repo to your own GitHub project with the normal `git remote` and
`git push` workflow.

### Where the UI files live

All of the dashboard assets are already tracked in version control under the [`web/`](web) directory:

```
web/
├── index.html
├── styles.css
└── app.js
```

If you want to double-check from the command line you can run `git ls-tree HEAD web` to see the three files that ship with the
repository.

To view the UI locally you can serve the `web/` directory with any static file server. For example using Python:

```bash
cd web
python -m http.server 8000
```

Then open <http://localhost:8000> in your browser. All network calls are mocked for now; as you build out the ESP32 firmware you can replace the placeholder `fetch` calls in `app.js` with real REST endpoints.

## Uploading the UI to an ESP32 filesystem

When you are ready to try the dashboard on-device you can copy the same `web/` files into the filesystem image used by your
firmware project. A common workflow with PlatformIO or the Arduino IDE is:

1. Create a `data/` directory next to your firmware `src/` folder (if one does not already exist).
2. Copy `web/index.html`, `web/styles.css`, and `web/app.js` from this repository into that `data/` directory.
3. Use your toolchain's filesystem upload task (e.g. `pio run -t uploadfs` in PlatformIO or the "ESP32 Sketch Data Upload"
   plugin in the Arduino IDE) to flash the assets to SPIFFS/LittleFS.

Once uploaded you can serve those files from the ESP32's HTTP server just like you did locally.
