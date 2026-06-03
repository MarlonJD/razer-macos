# Chroma Studio Lite

Chroma Studio Lite is a v0.1 software-rendered lighting engine for layered Razer RGB effects on macOS. It is built on the existing `razer-macos` / `librazermacos` OpenRazer-derived device path and does not use proprietary Razer Synapse binaries, code, assets, or profile formats.

## Supported Targets

- Razer BlackWidow Elite, USB `1532:0228`
- Razer DeathAdder V2, USB `1532:0084`

## What Works In v0.2

- JSON profile loading and validation.
- A physical-coordinate BlackWidow Elite layout map for Chroma-like geometry.
- A layered frame renderer with stable timer scheduling.
- Wheel/rainbow base layer.
- Keypress ripple overlay.
- Dark shockwave overlay.
- Static, wave, reactive fade, and starlight layers.
- Blend modes: `replace`, `alpha`, `add`, `screen`, `darken`, `multiply`.
- Masks: `all`, `wasd`, `arrows`, `functionRow`, `numpad`, `letters`, and custom key lists.
- Palettes: `rainbow`, `cyberpunkBluePink`, `fire`, `ice`, and custom gradients.
- Profile-level `globalSpeedMultiplier`, `globalBrightness`, and `globalSaturation`.
- Brightness scaling and gamma correction.
- Dry-run rendering without hardware, including row-by-row text and JSON key-color previews.
- BlackWidow Elite matrix output through the existing custom-frame packet path.
- DeathAdder V2 color sync through the existing mouse static/no-store zone path.
- Ctrl+C stop/reset behavior for `play-profile`.

## Not Yet Implemented

- A full Chroma Studio UI.
- Perfect ISO/TR layout tuning.
- Per-zone mouse palette mapping beyond syncing available logo/scroll-wheel style zones to a sampled keyboard color.
- Persistent background daemon control. `stop` / `reset` resets currently attached supported devices, but it does not manage another already-running process.
- Hardware CI. Device protocol behavior still needs manual testing on the target devices.

## Commands

List attached devices:

```sh
npm run chroma -- list-devices
```

Set a static test color:

```sh
npm run chroma -- static-test --device blackwidow-elite --color "#00FF00"
npm run chroma -- static-test --device deathadder-v2 --color "#00FF00"
```

Render without hardware:

```sh
npm run chroma -- dry-run examples/profiles/wheel-ripple-blackwidow-elite.json
npm run chroma -- dry-run examples/profiles/wheel-ripple-blackwidow-elite.json --json
```

Play a profile on hardware:

```sh
npm run chroma -- play-profile examples/profiles/wheel-ripple-blackwidow-elite.json
```

Stop/reset supported devices to spectrum mode when possible:

```sh
npm run chroma -- stop
npm run chroma -- reset
```

## macOS Permissions

Keypress-triggered lighting uses physical keyboard events only. macOS may require Input Monitoring permission for the terminal or app running this command. Depending on the environment, Accessibility permission may also be needed for global key event capture.

If permissions are not granted, the wheel animation can still run, but keypress ripples may not trigger. Use `--no-input` to run `play-profile` without attempting to attach the input hook.

## Privacy

Chroma Studio Lite must not store typed text and must not behave as a general-purpose keylogger.

The input model stores only:

- physical key identifier
- x/y key coordinate from the layout map
- keydown/keyup
- timestamp

It does not log characters, passwords, application contents, or text input. The event queue is bounded and expires old events after the longest active ripple duration.

## Profile Format

The example profile is:

```sh
examples/profiles/wheel-ripple-blackwidow-elite.json
```

Validation checks required fields, layer type, blend mode, color strings, safe numeric ranges, and clamps FPS/brightness/opacity to safe bounds. Invalid profiles fail before random data is sent to a device.

Profile-level controls:

- `globalSpeedMultiplier`: scales time-based layer motion.
- `globalBrightness`: scales final frame brightness. The older `brightness` field is still accepted as an alias.
- `globalSaturation`: scales final frame saturation.

Supported layer types:

- `static`: fills a mask with a color or palette gradient.
- `wheel`: radial wheel/rainbow style base layer.
- `wave`: directional palette or color wave over physical coordinates.
- `keypress_ripple`: keypress-origin ripple ring.
- `reactive_fade`: pressed key flashes and fades.
- `starlight`: deterministic per-key twinkles.

Supported masks:

- `all`
- `wasd`
- `arrows`
- `functionRow`
- `numpad`
- `letters`
- Custom list, e.g. `"mask": ["ESC", "SPACE", "ENTER"]` or `"mask": { "keys": ["W", "A", "S", "D"] }`

Supported palettes:

- `rainbow`
- `cyberpunkBluePink`
- `fire`
- `ice`
- Custom gradient, e.g. `"palette": { "type": "gradient", "colors": ["#00D5FF", "#FF2ED1"] }`

## Troubleshooting

Device not found:

- Confirm the device is connected directly or through a reliable USB hub.
- Run `npm run chroma -- list-devices`.
- Confirm BlackWidow Elite appears as `1532:0228` and DeathAdder V2 appears as `1532:0084`.
- If the native addon is missing, run `npm install` and `npm run rebuild`.
- On newer Homebrew setups where `python3` points at Python 3.12+ or 3.14 and `node-gyp` fails with `No module named 'distutils'`, use Python 3.11 for the rebuild:
  `npm_config_python=/opt/homebrew/bin/python3.11 npm run rebuild`.

Static works but animation does not:

- Run `npm run chroma -- dry-run examples/profiles/wheel-ripple-blackwidow-elite.json`.
- Lower profile `fps` to `20`.
- Lower profile `brightness`.
- Confirm the keyboard supports the existing custom-frame path.

Animation works but keypress ripple does not:

- Grant Input Monitoring permission to the terminal/app.
- Try `play-profile` without `--no-input`.
- Use dry-run with `--simulate-key W` to confirm profile behavior.

Mouse sync not working:

- Confirm DeathAdder V2 appears as `1532:0084`.
- v0.1 syncs through the existing static/no-store mouse effect path. If zones are not exposed correctly by the underlying device code, mouse sync needs adapter work in v0.2.

Frame rate too slow:

- Set profile `fps` to `20`.
- Lower `brightness`.
- Disable mouse sync.
- Use `--debug` to log adapter timing.

## Manual Hardware Test Checklist

A. Device detection:

- Connect BlackWidow Elite.
- Connect DeathAdder V2.
- Run `npm run chroma -- list-devices`.
- Confirm `1532:0228` and/or `1532:0084`.

B. Static color:

- Run `static-test` with red.
- Run `static-test` with green.
- Run `static-test` with blue.
- Confirm keyboard changes color.
- Confirm reset works.

C. Wheel:

- Run a profile with only `WheelLayer` enabled.
- Confirm smooth rotating wheel.
- If keys look geometrically wrong, update `src/chroma-lite/layout/blackwidowElite.js`.

D. Keypress ripple:

- Enable wheel plus keypress ripple.
- Press W, A, S, D, Space, Enter, Esc.
- Confirm ripple starts from the physical key location.
- Confirm no typed text is logged.

E. Dark shockwave:

- Enable dark shockwave layer.
- Press several keys quickly.
- Confirm the dark band appears but does not permanently black out keys.

F. Performance:

- Test 30 FPS.
- If flicker or lag occurs, test 20 FPS.
- Confirm the app stops cleanly with Ctrl+C.

G. Mouse sync:

- Enable `mouseSync`.
- Confirm DeathAdder V2 logo/scroll zones follow a sampled keyboard color.
- If unsupported, document that mouse sync is not yet implemented for the current native device path.

## Device Protocol Notes

BlackWidow Elite matrix rendering uses the existing `kbdSetCustomFrame` and `kbdSetModeCustom` native addon methods. In `librazermacos`, `USB_DEVICE_ID_RAZER_BLACKWIDOW_ELITE` is routed through the extended matrix custom-frame report with transaction id `0x1F`.

DeathAdder V2 sync uses the existing mouse static/no-store function. That function writes the same RGB value to the logo, scroll, left, and right effect calls in the native addon; the DeathAdder V2 device config currently disables left/right brightness controls, so v0.1 treats logo/scroll-wheel as the supported zones.
