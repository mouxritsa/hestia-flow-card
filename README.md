<h1>
  <img src="examples/Hestia Flow card 512.png" width="48" height="48" align="absmiddle" alt="Hestia Flow Card Logo">
  Hestia Flow Card
</h1>

# v1.2.100 – fix for the purchase history

**Only one example file changed. The card itself (`hestia-flow-card.js`) is exactly the same as in v1.2.0.**

## What was wrong
The example file `examples/10-history-and-compare.yaml` (v1.2.0) created the helper `hestia_oil_history` with the line `initial: ""`.
Because of that line, Home Assistant **empties the purchase history at every restart**, and the button 📜 Purchases shows an empty list.

## What to do if you copied the helper from v1.2.0
1. In your `configuration.yaml`, under `input_text:` → `hestia_oil_history:` delete the line `initial: ""`.
2. Restart Home Assistant (Settings → System → Restart).
3. From now on the history is kept after restarts.

Old purchases may still be in the history of Home Assistant: open **History**, pick `input_text.hestia_oil_history`, find the last day that had text, copy the value and write it back with **Developer tools → Actions → `input_text.set_value`**.

If you created the helper from **Settings → Devices & services → Helpers**, you are not affected.

## Changed
- `examples/10-history-and-compare.yaml`: removed `initial: ""` and added a warning comment.

Sorry for the mistake.

**Version v1.2.0** · A full-screen, animated flow card for a **heating boiler** in Home Assistant.

🇬🇷 **Ελληνικός οδηγός / Greek guide: [README.el.md](README.el.md)**

<p align="center">
  <img src="docs/preview-full.png" alt="Hestia Flow Card v1.2.0 on a wide screen: boiler, controls and oil cost on the left; compensation, time schedule and temperature chart on the right" width="100%">
</p>

<p align="center"><b>✨ New in v1.2.0</b></p>
<p align="center">
  <img src="docs/preview-oil-days.png" alt="Days of oil left and the date it runs out" width="48%">
  <img src="docs/preview-price.png" alt="Price per litre chart" width="48%">
</p>
<p align="center">
  <img src="docs/preview-night.png" alt="Night theme: the card dims after sunset" width="48%">
  <img src="docs/preview-weather-rain.png" alt="Weather effects: rain over the card" width="48%">
</p>
<p align="center">
  <img src="docs/preview-wizard.png" alt="The guide in the editor: What do you have at home? Choose, and on the right you see what will appear" width="40%">
</p>
<p align="center"><sub>The new guide in the editor: choose what you have at home, and on the right you see what will appear on the card.</sub></p>

<p align="center">
  <img src="docs/preview-heating.gif" alt="Heating: boiler burning, hot water going to the radiators, compensation panel" width="48%">
  <img src="docs/preview-turbo.gif" alt="Turbo: the valve turns to the hot-water tank" width="48%">
</p>

<p align="center">
  <img src="docs/preview-weather.gif" alt="Animated weather at the top of the card" width="34%">
</p>

<p align="center">
  <img src="docs/preview-compensation.png" alt="Compensation panel: heating curve, + / - buttons and the return margin" width="80%">
</p>

<p align="center">
  <img src="docs/preview-minimal.png" alt="Level 1: only a thermostat and 3 temperature sensors" width="48%">
  <img src="docs/preview-editor.png" alt="The visual editor has 4 groups, one for each level" width="40%">
</p>

> ### ⚠️ This is my first attempt
> This is the **first card I have ever made** (it started as version 0.0.1, and this is version 1.2.0).
> It works in my own boiler room, but your installation is different from mine, so something may not work for you.
> Please open an **Issue** on GitHub and tell me what happened - I will try to fix it in future versions.
>
> Made by **Mouxritsa** together with **Claude** (the AI assistant of Anthropic).

---

## Table of contents

1. [What it does](#what-it-does)
2. [Important: the card is graphic only](#important-the-card-is-graphic-only)
3. [Safety - please read](#safety---please-read)
4. [What do I need? Start small (4 levels)](#what-do-i-need-start-small)
5. [What you need before you start](#what-you-need-before-you-start)
6. [Installation](#installation)
7. [Set up the card](#set-up-the-card)
8. [What to add to Home Assistant (configuration.yaml and automations.yaml)](#what-to-add-to-home-assistant)
9. [All options of the card](#all-options-of-the-card)
10. [How the card behaves](#how-the-card-behaves)
11. [Compensation panel](#compensation-panel)
12. [Start-up warning and the ΔT badge](#start-up-warning-and-the-δt-badge)
13. [Oil cost panel](#oil-cost-panel)
14. [Time schedule panel](#time-schedule-panel)
15. [Temperature chart](#temperature-chart)
16. [Is the boiler really burning?](#is-the-boiler-really-burning)
17. [Phone notification](#phone-notification)
18. [Big screens, two columns](#big-screens-two-columns)
19. [Weather](#weather)
20. [ESP32 controller (optional)](#esp32-controller-optional)
    (new in v1.0.1: [Glass style, windows and rooms](#glass-style-windows-and-rooms); new in v1.1.0: [Alerts and Away](#alerts-and-away-v110); new in v1.2.0: [What is new in v1.2.0](#new-in-v120))
21. [Troubleshooting](#troubleshooting)
22. [Changelog](#changelog)
23. [Support](#support)
24. [Credits and license](#credits-and-license)

---

## What it does

The card draws your boiler room as a live picture:

- **The boiler** with a flame, the **supply** (outlet) and **return** (inlet) water temperatures and, optionally, the temperature of the boiler body.
- The **outdoor temperature** and, in the middle at the top, the **current weather** as a **free animated picture** (sun, clouds, rain, snow, fog, wind, thunderstorm, moon at night). The weather is found **automatically for your location** - see [Weather](#weather).
- A **compensation panel**: the heating curve drawn live, with **+ / -** buttons to change it from the card, and a **return margin** (0-10 °C) that tells you in degrees when the boiler switches off (for example `62 - 8 = 54 °C`) - see [Compensation panel](#compensation-panel).
- **New in v1.1.0:** a **low-oil alert** (the tank box turns red, an orange banner with the litres left); an **alert for a silent sensor** (an orange banner says which one stopped sending data); an **AWAY** button inside the thermostat window with your own away temperature; the **windows** (thermostat, compensation, schedule) **also in the classic style**; the oil panel is named **"Oil · cost (estimate)"** and the RESET button moved to the left; the editor has a **5th group "Rooms"** with all 8 rooms. Details: [Alerts and Away](#alerts-and-away-v110).
- **New in v1.2.0:** a **"Month" window** (burner hours, ignitions, litres, litres per degree-day, cost, flue gas - day by day); a **purchase history** window; a **"Compare" window** (this season against the last one, outdoor temperature against consumption, with the indoor temperature); **extra temperature boxes** (boiler, radiators, underfloor) and a **flue-gas box**, shown only when you set a sensor; an alert when the burner **starts too many times in an hour**; a **"What do you have in your home?"** guide in the editor; and an optional **Christmas theme**. Details: [New in v1.2.0](#new-in-v120).
- **Also new in v1.2.0:** **days of oil left** with the date it runs out; a **price-per-litre chart**; an alert when the **burner runs non-stop**; **weather effects** (rain, snow, fog, clouds, rare gentle lightning); a **night theme**; and tiles for **radiator valves** (`room1_trv` ...) - see [What is new in v1.2.0](#new-in-v120).
- **New in v1.0.1:** a **glass style** in dark orange (`theme: glass`) with **6 colour tones** (`accent`); a **thermostat window** (tap the thermostat box: vertical thermometer, 0.5° steps, three quick buttons, APPLY); **windows for the compensation and the schedule** (tap the title, change the values with big buttons, they are applied only with APPLY); up to **8 room tiles** (temperature, humidity, sensor battery); a **tooltip on the chart**; a **RESET** button for the oil data. Details: [Glass style, windows and rooms](#glass-style-windows-and-rooms).
- **New in v1.0.0:** the **ΔT badge** (supply minus return) and a **start-up warning** when the boiler burns but the water does not heat up; an **oil cost panel** (cost today / this month, average price, litres left in the tank); a **time schedule** (hour → room temperature, up to 8 zones, "7 days" or "5 + 2"); a **temperature chart** (6 h / 24 h / 7 days). On a wide screen the card uses **two columns** and fits the window height.
- The **pipes** with moving water: red when hot water goes out, blue when it comes back.
- The **circulator pump**, which is drawn spinning only when the supply water is hot enough.
- Optional: **radiators**, a **hot-water tank**, **underfloor heating**, and one or two **3-way valves** (real or virtual).
- Your **room thermostat**: tap its box and a window opens (vertical thermometer, steps of 0.5 °C, quick buttons, **APPLY**).
- Buttons to choose where the hot water goes: **radiators** or **underfloor heating**. While **Turbo** is on, the **BOILER** button shows the valve open and the radiators show it closed; when Turbo ends the valve goes back.
- A **Turbo** button (with an "are you sure?" question) for heating the hot-water tank.
- Your own name in **neon letters** (you can type any text, or switch it off completely).
- **3 languages** - Greek, English, German. It follows the language of your Home Assistant automatically.
- A **visual editor** with **4 groups, one for each level**: you fill in the entities in a form, no YAML is needed.
- **Start small:** a room thermostat and 3 temperature sensors are enough to see your boiler. Relays, 3-way valves and underfloor heating are added step by step - see [What do I need?](#what-do-i-need-start-small).

Every part is **optional**: if you have no hot-water tank or no underfloor heating, you simply turn that part off and it is not drawn.

## Important: the card is graphic only

The card **shows** what is happening and gives you a few buttons. It does **not** control your boiler by itself.

The real work - switching the boiler on and off, the compensation (how hot the water must be), the Turbo - is done by **Home Assistant automations**, which keep running even when no browser is open. That is the safe way to do it.
In this repository you get ready-made examples for them: see [`examples/`](examples) and [`docs/COMPENSATION.md`](docs/COMPENSATION.md).

The 3-way valves in the picture are **virtual** by default (just a drawing). If you really have 3-way valves and a sensor that tells their position, you can connect them (`triodos_entity`, `triodos_uf_entity`).

## Safety - please read

This is a hobby project, made for my own house and shared "as is", **without any warranty** (see the [LICENSE](LICENSE)). You use it at your own risk.

- **A card and an automation are not a safety device.** Your boiler must always have its own safety equipment (safety thermostat, pressure valve, etc.). Wiring relays to a boiler should be done by a qualified person.
- ⚠️ **Underfloor heating needs a 3-way mixing valve.** The underfloor curve (30-40 °C) is for the water that reaches the floor, not for the boiler, which must keep its own minimum temperature. Underfloor heating is normally limited to about 40 °C. Water at 60 °C in the floor can damage it. The card refuses to switch to underfloor heating when the supply water is above `underfloor_max_temp` (default 40 °C), **but this is only a software help**. The real protection must be **hardware**: a mixing valve and a safety thermostat on the underfloor circuit.
- **Simple (non-condensing) oil or gas boilers** can be damaged when the **return water is too cold** (below about 45-50 °C), because acid forms inside the boiler. Check the manual or the plate of your boiler for its minimum return temperature. This is why the compensation example asks for at least 55 °C when it heats. Read [`docs/COMPENSATION.md`](docs/COMPENSATION.md).
- **Turbo** (the Turbo relay, "relay 7" in our example, wired in parallel with the thermostat) forces the boiler to burn without asking the thermostat. The example automation allows Turbo only when the house is not asking for heat, hands it over to the heating if the house starts asking for heat, and stops it above 70 °C, when the sensor is lost, and after 60 minutes. Do not remove these safety stops.

## What do I need? Start small

You do **not** need 3-way valves, and you can start without relays. Pick your level:

| Level | What you have | What the card gives you | Files |
|---|---|---|---|
| **1 - Only look** | a Wi-Fi room thermostat (`climate`) + 3 temperature sensors (boiler supply, boiler return, outdoor) | the picture of the boiler, live temperatures, the weather and the heating demand. No water target, no compensation panel, no relay plates. | [`4-minimal-card.yaml`](examples/4-minimal-card.yaml) |
| **2 - Compensation (radiators)** | + a relay (switch) in series with the room thermostat | the **compensation**: heating curve, the panel with **+ / -** buttons, and the example automation that stops the boiler by the **return temperature**. The relay is what makes the compensation work. | `1-configuration.yaml`, `2-automations.yaml`, `3-dashboard-card.yaml` |
| **3 - Turbo and tank** | + a relay for Turbo, a hot-water tank, real 3-way valves | Turbo button, tank and valves in the picture | same files |
| **4 - Underfloor heating** | + underfloor heating **and a 3-way mixing valve** with a safety thermostat | the underfloor button, its own heating curve and its own helpers. **Separate from the other levels**, because the water must be much cooler and the floor can be damaged. Not tested in a real house. | [`5-underfloor.yaml`](examples/5-underfloor.yaml) |

**The new v1.0.0 panels and what each one needs:**

| Panel | What it needs | Level |
|---|---|---|
| ΔT badge, start-up warning | the supply and return sensors (the warning needs to know that the boiler "burns": with a relay it follows the relay, without a relay it follows the call for heat of your thermostat) | 1 and up |
| Temperature chart | the sensors you already gave, and the **recorder** of Home Assistant (it is on by default) | 1 and up |
| Time schedule | the room thermostat + the helpers and the automation of [`7-schedule.yaml`](examples/7-schedule.yaml) | 1 and up |
| Oil cost | a relay (to know when the boiler burns) + the helpers, script and automations of [`6-oil-cost.yaml`](examples/6-oil-cost.yaml) | 2 and up |

Every panel **appears only when its helpers exist**. If you do not want one, you do nothing: it is simply not drawn (or set `show_oil: false`, `show_schedule: false`, `show_chart: false`).

The compensation needs the relay: without it nothing can stop the boiler, so the card does not show the compensation panel at level 1.
Levels 1-3 contain **nothing** about underfloor heating in their files. If you do not have underfloor heating, ignore level 4 completely.

## What you need before you start

You need these in Home Assistant. Entities marked **Optional** can be left out if you do not have them:

| What | Used for | Required? |
|---|---|---|
| Supply (outlet) temperature sensor of the boiler | the red pipe, circulator, safety | **Yes** |
| Return (inlet) temperature sensor of the boiler | the blue pipe, and the "warm water came back" rule | **Yes** (strongly recommended) |
| Outdoor temperature sensor | outdoor panel and compensation | **Yes** |
| A room thermostat (`climate` entity) | thermostat window, and the heating-demand sensor of the examples is made from it | **Yes** (the example demand sensor needs it) |
| A heating-demand `binary_sensor` | tells the card the house wants heat | Optional: without it the card works the demand out from your room thermostat (an example sensor is in `examples/1-configuration.yaml`) |
| A switch (relay) that lets the boiler burn ("relay 6") | shows if the boiler is allowed to burn | Optional |
| A switch (relay) for Turbo ("relay 7") and an `input_boolean` for the Turbo button | Turbo | Optional |
| A boiler body temperature sensor | shown on the boiler | Optional |

> **About the relay numbers.** "Relay 6" (boiler enable) and "relay 7" (Turbo) are the channel numbers of the optional ESP32 example in `esp32/`. In your installation they can be any switch, for example relay 1 and relay 2. Wherever this page says relay 6 or relay 7, read "your boiler-enable switch" or "your Turbo switch".

The author uses an ESP32 with relays and DS18B20 sensors. The code and the Home Assistant entries are in [`esp32/`](esp32/README.md) - optional, any other hardware that gives the same entities works too.

Your sensors can have any names. In this guide, **`{ put your ... here }`** or **`YOUR_...`** always means "the entity of YOUR installation".

## Installation

**Requirements:** a recent Home Assistant (2024.10 or newer is needed for the YAML examples), and for Option A the **Marketplace** of Home Assistant (2026.11 or newer) or, on older versions, [HACS](https://hacs.xyz).

### Option A - Marketplace / HACS (recommended)

Since Home Assistant **2026.11** HACS is built into Home Assistant and is called the **Marketplace** (same catalog, same repositories). Older Home Assistant versions still use HACS.

1. Home Assistant 2026.11 or newer: open **Settings → Marketplace** (the first time you must accept the risk message). Older versions: open **HACS**.
2. Search for **Hestia Flow Card** and open it.
3. Click **Download** (or *Install*).
4. Refresh the browser with **Ctrl+F5** (on a phone: close and open the app).

> The Marketplace / HACS adds the resource automatically if your dashboards are in the normal (UI) mode. If you use dashboards in YAML mode, add the resource yourself: URL `/local/community/hestia-flow-card/hestia-flow-card.js` (older HACS: `/hacsfiles/hestia-flow-card/hestia-flow-card.js`, which still works), type *JavaScript module*.

**If you do not find it in the search**, add it as a custom repository (in the Marketplace use its custom-repository option, see the Home Assistant Marketplace documentation; the steps below are for HACS):

1. In HACS click the three dots **⋮** (top right) → **Custom repositories**.
2. In *Repository* paste `https://github.com/mouxritsa/hestia-flow-card`.
3. In *Type* choose **Dashboard** (in old HACS versions it is called **Lovelace**). Click **Add**.
4. Find **Hestia Flow Card** in the list, click **Download** and refresh the browser with **Ctrl+F5**.

### Option B - manual

1. Download `hestia-flow-card.js` from the latest [Release](https://github.com/mouxritsa/hestia-flow-card/releases).
2. Copy it into the folder `www` inside your Home Assistant configuration folder (the one that contains `configuration.yaml`). If the folder `www` does not exist, create it and **restart Home Assistant once**, otherwise `/local/` does not work.
3. In Home Assistant open **Settings → Dashboards → ⋮ (top right) → Resources** (if you do not see *Resources*, first turn on **Advanced mode** in your user profile).
4. Click **Add resource**:
   - URL: `/local/hestia-flow-card.js?v=1`
   - Type: **JavaScript module**
5. Refresh the browser with **Ctrl+F5**.

When you later replace the file with a newer one, change `?v=1` to `?v=2` (then `3`, ...) so the browser downloads the new file and does not use the old copy.

## Set up the card

1. Make a dashboard view, and for a **full-screen** look set its type to **Panel (1 card)** (edit the view → *View type*).
2. Click **Add card** → search for **Hestia Flow Card**.
3. Fill in the form. The labels are in your language. The form has **4 groups, one for each level** (see "What do I need?"): open only the groups you need. Level 4 (underfloor) is closed by default. Choose the entities of your installation and tick what you have (radiators, hot-water tank, underfloor heating, 3-way valves).
4. Save.

<p align="center"><img src="docs/preview-editor.png" alt="The visual editor with its 4 groups" width="60%"></p>

If you prefer YAML, a full example with `YOUR_...` placeholders is in [`examples/3-dashboard-card.yaml`](examples/3-dashboard-card.yaml).

## What to add to Home Assistant

The card needs a few helper entities and automations to work well. They are explained step by step in **[`docs/COMPENSATION.md`](docs/COMPENSATION.md)**. Short version:

| File | What you add | Example file |
|---|---|---|
| `configuration.yaml` | an `input_boolean` for the Turbo button, the **`input_number` helpers of the compensation** (new in v0.0.3), a `binary_sensor` "heating demand", and a `sensor` with the compensation target | [`examples/1-configuration.yaml`](examples/1-configuration.yaml) |
| `automations.yaml` | the automation for the boiler relay (relay 6) and the automation for Turbo (relay 7) | [`examples/2-automations.yaml`](examples/2-automations.yaml) |
| `configuration.yaml` + a script + 3 automations | the **oil cost** panel (v1.0.0) | [`examples/6-oil-cost.yaml`](examples/6-oil-cost.yaml) |
| `configuration.yaml` + 1 automation | the **time schedule** panel (v1.0.0) | [`examples/7-schedule.yaml`](examples/7-schedule.yaml) |
| 1 automation | the **phone notification** (v1.0.0) | [`examples/8-notification.yaml`](examples/8-notification.yaml) |
| 2 helpers + 3 automations | **alerts and Away** (v1.1.0) | [`examples/9-alerts-and-away.yaml`](examples/9-alerts-and-away.yaml) |
| `recorder`, 1 helper, 1 sensor + 1 helper made with the mouse | **Month, Purchases and Compare windows** (v1.2.0) | [`examples/10-history-and-compare.yaml`](examples/10-history-and-compare.yaml) |

In these files replace every `YOUR_...` with your own entity. After changing `configuration.yaml` check it first (**Developer tools → YAML → Check configuration**), then reload the helpers (**Developer tools → YAML → Input number** and so on) or do a full restart of Home Assistant (**Settings → System →** power icon at the top right **→ Restart Home Assistant**).

> **Three things that trip many people (YAML):**
> 1. A YAML file may contain each top-level key (`input_number:`, `input_boolean:`, `template:` ...) only **once**. If you already have it, add the new items **under** it - never paste a second `input_number:`.
> 2. In the automation editor (**⋮ → Edit in YAML**) paste the automation **without** the `- ` at the start. Scripts are in the other tab, **Scripts**, not in Automations.
> 3. Never name a variable `n`, `y`, `yes`, `no`, `on` or `off` in your own templates: YAML reads them as true / false.

## All options of the card

All entities are chosen from lists in the visual editor. In YAML the names are:

| Option | Type | Default | What it does |
|---|---|---|---|
| `name` | text | `Boiler` (in your language) | Title written on the boiler |
| `outdoor_temp` | `sensor` | - | Outdoor temperature |
| `weather_entity` | `weather` | automatic | Optional: the weather entity to draw. If you leave it empty the card uses the weather of **your home location** (see [Weather](#weather)) |
| `show_weather` | true / false | `true` | `false` = never show the weather |
| `show_compensation` | true / false | `true` | `false` = never show the compensation panel. The panel also needs the `input_number` helpers and at least one of `relay6`, `relay7`, `turbo_entity` (see "What do I need?"); without them it is not drawn |
| `supply_temp` | `sensor` | - | Boiler **supply / outlet** water temperature (the hot water leaving the boiler) |
| `return_temp` | `sensor` | - | Boiler **return / inlet** water temperature (the water coming back) |
| `boiler_temp` | `sensor` | - | Optional: temperature of the boiler body |
| `climate_entity` | `climate` | - | Your room thermostat. Gives the thermostat window (0.5 °C steps) and shows the room and set temperature |
| `demand_entity` | `binary_sensor` | - | **ON** when the room thermostat is calling for heat. The animation that shows **heating** to the radiators / underfloor runs only when this is ON (with hot water and no demand the card shows *CIRCULATING*, see "How the card behaves") |
| `target_temp` | `sensor` | - | Optional: the water temperature your compensation asks from the boiler (°C). Shown in the "heating request" box. `0` means no request |
| `relay6` | `switch` | - | The switch that lets the boiler burn (wired in series with the thermostat). The card shows it as active / inactive |
| `relay7` | `switch` | - | The Turbo switch (wired in parallel). If ON, the card shows Turbo running |
| `turbo_entity` | `input_boolean` or `switch` | - | What the **Turbo button** toggles. Without it there is no Turbo button |
| `confirm_turbo` | true / false | `true` | Ask "are you sure?" before Turbo is switched |
| `has_radiators` | true / false | `true` | Draw radiators |
| `has_boiler` | true / false | `true` | Draw the **hot-water tank** (in the Greek/English text it is called "boiler" or "hot water"; the water goes to it when Turbo is on) |
| `has_underfloor` | true / false | `false` | Draw underfloor heating |
| `has_triodos` | true / false | `false` | ("triodos" is the Greek word for a 3-way valve) Draw 3-way valve 1 (radiators / hot-water tank). Needs radiators and the hot-water tank |
| `has_triodos_uf` | true / false | `false` | Draw 3-way valve 2 (underfloor). Needs underfloor heating |
| `underfloor_entity` | `input_boolean` or `switch` | - | Optional: remembers the choice of the radiators / underfloor buttons in Home Assistant. **ON = underfloor, OFF = radiators**. Without it the card remembers the choice in the browser. You can use it in your own automation to move a real valve |
| `underfloor_max_temp` | number (°C) | `40` | The highest supply water temperature that may go to the underfloor. Above it the underfloor button is blocked and shows a message |
| `triodos_entity` | `binary_sensor`, `switch`, `input_boolean` or `sensor` | - | Optional: a real sensor of 3-way valve 1. **ON = radiators, OFF = hot-water tank**. Without it the valve is virtual |
| `triodos_uf_entity` | `binary_sensor`, `switch`, `input_boolean` or `sensor` | - | Optional: a real sensor of 3-way valve 2. **ON = underfloor open**. Without it the valve is virtual |
| `circulator_entity` | `switch`, `input_boolean` or `binary_sensor` | - | Optional: the real circulator pump. Without it the pump is drawn spinning when the supply water is **40 °C or more** (and stops below 40 °C) |
| `neon_text` | text | `By Mouxritsa` | The neon text at the top. Write **your own name** |
| `show_neon_text` | true / false | `true` | `false` = **nothing** is written (no neon name at all). Use it if you do not want a name; if you only clear `neon_text` in the editor, the default `By Mouxritsa` comes back |
| `circulator_on_temp` | number (°C) | `40` | The temperature at which **your** circulator starts: set the same number as on the thermostat of your pump. Used for the drawing and for the start-up warning |
| `warn_minutes` | number 0-5 | `3` | Warn "the boiler is not heating up" when it has burned this many minutes and the supply water is still below `circulator_on_temp`. `0` = no warning. If the red warning shows on every **cold start**, raise it to 5 |
| `show_oil` | true / false | `true` | `false` = never show the oil cost panel (it is drawn only if the helpers exist) |
| `show_oil_litres` | true / false | `true` | `false` = hide the "litres in the tank" box |
| `show_schedule` | true / false | `true` | `false` = never show the time schedule panel (it is drawn only if the helpers exist) |
| `show_chart` | true / false | `true` | `false` = never show the temperature chart |
| `chart_room_entity` | `sensor` | - | Optional: the indoor temperature for the chart. Without it the chart takes `current_temperature` of `climate_entity` |
| `burner_entity` | any entity | - | Optional: a **real** burner sensor (flame, current, flue-gas temperature). Without it the card only knows the **commands**. See [Is the boiler really burning?](#is-the-boiler-really-burning) |
| `burner_on_above` | number (°C) | `100` | Only when `burner_entity` is a **temperature** sensor: it counts as burning above this value |
| `oil_days_window` | number | `14` | Days of oil left = litres in the tank / the average use of the last N days. `0` = the old estimate from the month. |
| `burner_max_hours` | number | `6` | If the burner runs without a stop for this many hours, an orange banner says so. `0` = off. |
| `weather_effects` | true / false | `false` | Rain, snow, fog, clouds and rare gentle lightning drawn over the card, following the real weather. |
| `weather_effects_test` | text | `auto` | Preview a weather (rainy, pouring, snowy, fog, cloudy, lightning). Put it back to `auto` afterwards. |
| `night_dim` | off / auto / on | `off` | The card gets darker in the evening. `auto` = while the sun (`sun.sun`) is below the horizon. |
| `night_dim_level` | 40 - 95 | `70` | How bright the card stays while dimmed. |
| `room1_trv` ... `room8_trv` | climate entity | - | A radiator valve for the room. See [Radiator valves](#radiator-valves). |
| `fit_height` | true / false | `true` | Wide screens: the whole card fits in the height of the window (no scroll bar at the side). `false` = normal height, you scroll |

## Glass style, windows and rooms

New in v1.0.1 (the windows also work in the classic style since v1.1.0). The classic look is still the default; everything below is **optional**.

![Glass style, dark orange](docs/preview-glass.png)

| Option | Type | Default | What it does |
|---|---|---|---|
| `theme` | `classic` / `glass` | `classic` | `glass` = the dark-orange glass style, the thermostat window, the compensation and schedule windows |
| `accent` | `orange` `cyan` `purple` `gold` `green` `pink` | `orange` | The colour tone of the glass style. The colours that mean something stay the same: blue = cold, red = hot, green = ok, the flame and the radiators |
| `preset_night`, `preset_comfort`, `preset_warm` | number (°C) | `18`, `21`, `22` | The three quick buttons of the thermostat window |
| `room1_name` ... `room8_name` | text | the sensor name | Name of the room tile |
| `room1_temp` ... `room8_temp` | `sensor` | - | Temperature of the room. **A room appears only if you set this.** |
| `room1_humidity` ... `room8_humidity` | `sensor` | - | Optional: humidity |
| `room1_battery` ... `room8_battery` | `sensor` | - | Optional: battery of the sensor (red and ⚠ below 20 %) |

Example:

```yaml
type: custom:hestia-flow-card
theme: glass
accent: cyan
room1_name: Living room
room1_temp: sensor.living_room_temperature
room1_humidity: sensor.living_room_humidity
room1_battery: sensor.living_room_battery
room2_name: Bedroom
room2_temp: sensor.bedroom_temperature
```

- **Thermostat window.** Tap the thermostat box (no + / - on it, in both styles). Move the thermometer or press − / + (0.5 °C steps), or one of the three quick buttons, and press **APPLY**. **CANCEL** changes nothing. It also shows the schedule line and the rooms.
- **Compensation and schedule windows.** Tap the **title** (it has a small ✎). The + / - buttons on the card stay as they were, for the PC. In the window the buttons are big, good for a phone or a tablet. The compensation window draws the curve live with your new values. Nothing is sent to Home Assistant until you press **APPLY**; the changed values are shown in yellow.
- **Rooms.** Between the two columns on a wide screen, under the drawing on a phone. They are **only an indication**: they do not change the heating. Colours: below 19.5 °C blue, up to 22.5 °C orange, above red.
- **Chart tooltip.** Hover with the mouse or touch the chart: it shows the time and the values (target, supply, indoor, outdoor).
- **Oil data reset.** Next to "LOG PURCHASE" there is a red **RESET** button. After a confirmation it sets to 0: cost today, cost this month, average price and litres in the tank. The nozzle (GPH) stays. Use it while you are finding the right nozzle value, then log your purchase again from the start. It needs no new helpers or scripts.
- The card keeps your scroll position when it redraws itself (before, on a phone it could jump to the top).
- The editor has fields for all the new options (colour, quick buttons, 8 rooms), in Greek, English and German.

![Compensation window](docs/preview-popup-compensation.png)
![Schedule window](docs/preview-popup-schedule.png)

## New in v1.2.0

<p align="center"><img src="docs/preview-boxes.png" alt="The card with the extra temperature boxes (boiler, radiators, flue gas) at the top" width="80%"></p>

*The pictures of the windows below are made with sample data.* Everything here is **optional**, works in the classic and the glass style and in all 6 colours.

| Option | Default | What it does |
|---|---|---|
| `box_boiler`, `box_radiators`, `box_floor` | - | An extra temperature box at the top for the boiler, the radiators or the underfloor. **A box appears only if you set its sensor.** |
| `flue_entity` | - | A flue-gas temperature box (any temperature sensor, for example a K-type thermocouple with a MAX31855 on an ESP32). |
| `cycles_per_hour` | `5` | If the burner starts more than this many times in the last hour, an orange banner says so (a boiler that starts too often wastes oil and wears out). `0` = off. |
| `burner_hours_entity` | - | A sensor with the **total burner hours**. With it the "Compare" window keeps the numbers for years. See [`10-history-and-compare.yaml`](examples/10-history-and-compare.yaml). |
| `degree_day_base` | `18` | The base temperature of the "litres per degree-day". A day with 8 °C outside counts 10 degree-days. |
| `christmas` | `false` | `true` = a garland with lights, falling snow and a snowy bottom edge, **only from 1 December to 6 January**. It stops by itself on a slow device and when the system asks for less motion. |

**Month window.** The button **📊 Month** is on the chart. Tabs *this month / previous / last year*. Tiles: burner hours, ignitions, litres (estimate), litres per degree-day, cost (estimate), average flue-gas temperature. Below: a bar for every day (litres) with the outdoor temperature as a line, and the flue-gas line. Hover or touch a bar for the exact numbers. If the history is shorter than the month, the card says "data for 12 of 26 days". **Add `recorder: purge_keep_days: 35`** (part A of [`10-history-and-compare.yaml`](examples/10-history-and-compare.yaml)), otherwise Home Assistant keeps only 10 days.

<p align="center"><img src="docs/preview-month.png" alt="The Month window" width="46%"> <img src="docs/preview-buy.png" alt="The purchase history window" width="46%"></p>

**Purchase history.** The button **📜 Purchases** is in the oil panel. It lists date, litres, price per litre and total for each purchase, and the total of the season (from 1 July). It needs the helper `input_text.hestia_oil_history` and the new step in the purchase script (parts B of [`10-history-and-compare.yaml`](examples/10-history-and-compare.yaml) and [`6-oil-cost.yaml`](examples/6-oil-cost.yaml)). It remembers about the last 15 purchases.

**Compare window.** The button **📈 Compare** is on the chart. Top: litres per degree-day, *this season*, *last season (same period)*, the difference in % and the average indoor temperature. Middle: bars per month (orange = this season, blue = last season, green line = indoor temperature). Bottom: one dot for every day (outdoor temperature on the left-right axis, consumption up) with a trend line for each season: **the lower the line, the less the boiler burns for the same weather**. Hover or touch for the numbers of the day.

<p align="center"><img src="docs/preview-compare.png" alt="The Compare window" width="46%"></p>

- Without `burner_hours_entity` the window shows only the last ~35 days (from the history). With it the numbers stay for years. The sensor counts **from the day you create it**, so last season's comparison starts to fill next winter.
- The litres are an **estimate** (hours × nozzle GPH × 3.785), calculated with the GPH set **now**. If you change the burner or the nozzle, take a picture of the tiles first: the old days will be recalculated with the new GPH.
- Use a **sensor** for `chart_room_entity` (for example your Zigbee thermometer): a sensor keeps long-term statistics, a thermostat does not.

**Alert for too many starts.** <img src="docs/preview-cycles.png" alt="Orange banner: the burner started 7 times in the last hour" width="40%" align="right"> The card counts the burner starts of the last hour. Above `cycles_per_hour` (default 5) an orange banner says "The burner started N times in the last hour (limit 5)". Usual reasons: the thermostat swings too fast, the boiler is oversized, the minimum on/off times are too short. The message is only on the card; there is no phone message on purpose.

**"What do you have in your home?"** When you open the editor, a window with switches (radiators, hot-water tank, oil tank, underfloor, schedule, chart, compensation, and the sensors you have) shows on the right **what will appear and what will not** and why. Then you pick the names of your sensors below. The old groups are still there, and nothing changes for an existing card.

<p align="center"><img src="docs/preview-wizard.png" alt="The guide in the editor" width="46%"></p>

**Christmas theme.** <img src="docs/preview-christmas.png" alt="The card with the Christmas garland and snow" width="40%" align="right"> `christmas: true`. It is drawn over the card and does not touch the buttons. Outside 1 December - 6 January nothing is drawn, even if the option stays on.

### Days of oil left and the price chart

<p align="center"><img src="docs/preview-oil-days.png" alt="The oil panel with the days left and the date" width="46%"></p>

The oil panel shows **how many days the oil in the tank will last, and the date it runs out**. It is calculated from your use in the last `oil_days_window` days (default 14), so it follows the weather. `oil_days_window: 0` brings back the old estimate from the month.

The purchase history window has a **price-per-litre chart**. A dashed line shows the weighted average price. It needs **at least 2 purchases**.

<p align="center"><img src="docs/preview-price.png" alt="Price per litre chart" width="46%"></p>

### Alert: the burner runs non-stop

<p align="center"><img src="docs/preview-continuous.png" alt="Orange banner: the burner has been running for 6 hours" width="80%"></p>

If the burner runs without a stop for more than `burner_max_hours` hours (default 6), an orange banner says how long. It needs the burner flag sensor from [`10-history-and-compare.yaml`](examples/10-history-and-compare.yaml). The phone version is in [`11-days-and-alerts.yaml`](examples/11-days-and-alerts.yaml). `burner_max_hours: 0` switches it off.

### Weather effects

<p align="center"><img src="docs/preview-weather-rain.png" alt="Heavy rain over the card" width="30%"> <img src="docs/preview-weather-snow.png" alt="Snow over the card" width="30%"> <img src="docs/preview-weather-lightning.png" alt="Lightning over the card" width="30%"></p>

`weather_effects: true`. The card follows the real weather: drops when it rains, flakes when it snows, fog, a light darkening when cloudy, and a rare, gentle lightning in a storm. With sun nothing changes. It is drawn over the card and does not touch the buttons, and it stops by itself on a slow device. To try it, choose a weather in `weather_effects_test`, and put it back to `auto` afterwards. In the visual editor all of this is in group **7 - Appearance and effects** (style, colour, neon, weather, Christmas, night).

### Night theme

<p align="center"><img src="docs/preview-day.png" alt="Daytime" width="46%"> <img src="docs/preview-night.png" alt="The same card at night" width="46%"></p>

`night_dim: auto` makes the card darker after sunset so that it does not dazzle in a dark room. It uses `sun.sun`; if you have no such entity it uses the weather. `on` keeps it always dark (good for testing). `night_dim_level` sets how bright it stays (70 = light, 50 = very dark).

### Radiator valves

Set `room1_trv` ... `room8_trv` to a `climate` entity (a smart radiator valve) and the room tile shows the valve: its temperature, target and, when the device reports it, the battery, the open valve and an open window. The card finds these from the same device by itself. The room temperature and the valve temperature are shown **side by side**, because a valve on a hot radiator reads higher than the room. The valve opening values the device gives are **limits** (minimum / maximum), not the exact opening. The card only shows them; it does not change your heating.

### Green pump and valve arrows

The circulator pump and the 3-way valve arrows stay **green in every style and colour**, so you can always see at a glance that they work.

## Alerts and Away (v1.1.0)

<p align="center"><img src="docs/preview-alerts.png" alt="Low-oil alert: red tank box and an orange banner" width="46%"> <img src="docs/preview-popup-away.png" alt="Thermostat window with the AWAY button" width="46%"></p>

All of this is **optional** and works in the classic and in the glass style, in all 6 colours.

| Option | Default | What it does |
|---|---|---|
| `oil_low_liters` | `100` | Below this number of litres the tank box is red, an orange banner shows the litres left (the tank label also shows the estimated days, "≈ N d"). `0` = off. A tank with 0 litres means "not set": no alert. Needs the oil panel ([`6-oil-cost.yaml`](examples/6-oil-cost.yaml)). |
| `stale_minutes` | `120` | If the outdoor, supply, return, boiler or room sensors send nothing for this many minutes, or are unavailable, an orange banner (under the weather) names them. `0` = off. (The room thermostat itself is not checked for silence.) |
| `show_alerts` | `true` | `false` = never show the banners |
| `away_entity` | `input_boolean.hestia_away` | The helper that means "I am away" |
| `away_temp_entity` | `input_number.hestia_away_temp` | The helper with the away temperature (5-20 °C, steps of 0.5) |

- **AWAY.** In the thermostat window there is a chip "AWAY 15.0°" with − / +. Choose the temperature, press **APPLY**: the card switches the away helper ON and sets that temperature on the thermostat. The title shows "· AWAY". Press it again and APPLY: the card goes back to the temperature of the schedule zone that is valid now, or to the temperature you had before. Moving the set temperature in the window cancels "away". While you are away the time schedule does not change the thermostat. There is no date: it is a simple button.
- **Phone messages.** The card shows the banners only while it is open in a browser. For a message on your phone use the ready automations in [`examples/9-alerts-and-away.yaml`](examples/9-alerts-and-away.yaml). That file also has the two new helpers and the updated schedule automation (see [`7-schedule.yaml`](examples/7-schedule.yaml), part C).
- **Self-check.** If an entity you wrote in the card does not exist, is unavailable or is silent, the banner tells you which one, so you find a typo quickly.

## How the card behaves

- **Water flow animation.** Hot water is drawn going to the radiators or the underfloor when the circulator is running (supply 40 °C or more): with heat demand, and also **without demand** while the boiler still holds hot water. The water goes to the hot-water tank when Turbo is on.
- **The circulator.** If you do not give `circulator_entity`, the picture assumes the usual boiler pump with its own 40 °C thermostat: it spins when the supply water is 40 °C or more and stops below 40 °C. Below 40 °C the pipes do not move, even if the flame is on. If the water is hot and the house asks for nothing, the water is still drawn going round through the open valve: the pump pushes the leftover heat of the boiler to the radiators, and the radiators say **CIRCULATING · boiler heat**.
- **The flame** is shown when the house asks for heat (and relay 6, if you set it, is ON), or when Turbo (relay 7) is ON.
- **Only one heating circuit at a time.** If you have both radiators and underfloor heating, exactly one is open: radiators by default. Press the **underfloor** button and radiators close; press **radiators** and the underfloor closes. They are never both open and never both closed.
- **Underfloor safety limit.** If the supply water is above `underfloor_max_temp` (40 °C by default), the underfloor button cannot be selected. Pressing it shows a message: *"Water is above the limit ... it cannot go to the underfloor heating"*. If the underfloor is open and the water goes above the limit, the picture goes back to the radiators (when you have radiators). **This is only the picture:** `underfloor_entity` stays ON, so your own automation must turn it OFF if you want the real circuit (and the underfloor curve of the target sensor) to follow.
- **3-way valve 1** points to the radiators or to the hot-water tank following the water flow. **3-way valve 2** is open when water goes to the underfloor. With `triodos_entity` / `triodos_uf_entity` they follow your real sensor instead.
- **Turbo button.** It toggles `turbo_entity`. Your automation (see `examples/2-automations.yaml`) then switches relay 7 and also protects you with the limits.
- **Thermostat window.** Tap the thermostat box (both styles, there are no + / - on it). It changes the set temperature of `climate_entity` in 0.5 °C steps within the limits of that thermostat, and only after APPLY.

## Compensation panel

The compensation decides **how hot the boiler water must be** for the weather outside. Before v0.0.3 its numbers were inside a code file. Now you change them **from the card**, like on a heat pump: the panel under the boiler draws the **heating curve** (the orange dot is the outdoor temperature right now) and has **+ / -** buttons for:

| Number | What it does |
|---|---|
| **Base** | Water temperature when it is 0 °C outside |
| **Slope** | °C of water for every 1 °C colder outside |
| **Shift** | °C of water for every 1 °C the room thermostat is above 21 °C |
| **Minimum** | Never less water temperature than this when heating (protects a simple boiler) |
| **Maximum** | Never more than this |
| **Cut-off** | At or above this outdoor temperature no heating is requested |
| **Return margin** | The boiler is switched **off** when the **return** water reaches *(target minus this number)*. With target 55 °C and margin 8 it stops at 47 °C; with margin 0 it stops only when the return reaches 55 °C. Range 0–10. Under it the card shows the result in degrees (e.g. `55 − 8 = 47 °C`). It needs the `hestia_off_margin` helper and the updated relay-6 automation (`examples/2-automations.yaml`) |

Radiators and underfloor heating have **separate sets** of numbers; the card shows the set that is active (underfloor only at level 4, with `has_underfloor: true`).

**How to switch it on (one time):**

1. Add the `input_number` helpers and the new `Hestia Target Temperature` sensor from [`examples/1-configuration.yaml`](examples/1-configuration.yaml) (step 1b). If you already have `input_number:`, add the items under it - a YAML key may appear only once.
2. Restart Home Assistant.
3. **Set the starting values** (the helpers start at their minimum): on the card with **+ / -**, or in *Settings → Devices & services → Helpers*. Suggested for radiators: base 75, slope 2.0, shift 3.0, minimum 55, maximum 70, cut-off 22, return margin 8.
4. Without the helpers the panel simply does not appear. `show_compensation: false` hides it.

The new water target is used **immediately**, because the compensation sensor reads the helpers. See [`docs/COMPENSATION.md`](docs/COMPENSATION.md) for the details and the margins of relay 6.

> The numbers are a starting point. Old boilers do not like a cold return: do not set the minimum below the value written on your boiler (if you do not know it, keep 55 °C).

## Start-up warning and the ΔT badge

**ΔT badge.** Between the boiler and the blue pipe the card shows `ΔT +9.4 °C` = supply minus return. It is the heat the water takes from the boiler. A very small ΔT with the burner on means the heat does not go anywhere (for example the pump is not running); a very big one means the flow is too small.

**Start-up warning.** When the boiler has been "burning" for `warn_minutes` (1-5, default 3) and the supply water is **still below** `circulator_on_temp` (default 40 °C), the neon name is replaced by the red text **THE BOILER IS NOT HEATING UP** with the minutes and the temperatures. It disappears when the water passes the limit or the boiler stops. Possible reasons: no oil, the burner locked out, a bad sensor, a stuck relay.

- `circulator_on_temp` is **drawing and warning only**: it does not control anything. Set it to the number written on **your** pump thermostat.
- "Burning" is the **command** (relay 6 ON and the house asks for heat, or relay 7 ON), not the real flame - see [Is the boiler really burning?](#is-the-boiler-really-burning).
- To get the same warning on your **phone**, use [`examples/8-notification.yaml`](examples/8-notification.yaml).

## Oil cost panel

An **estimate** of what the oil costs: today, this month, the average price per litre, and the litres left in the tank. It is shown on the left, under the controls.

**How it counts.** Every minute that the boiler burns, an automation adds `GPH × 3.785 / 60` litres (GPH = the number printed on your burner **nozzle**; 1 GPH = 3.785 litres per hour), multiplies them by the average price and adds the cost to "today" and "this month". The litres are taken from the tank estimate.

**Buying oil.** On the card set *New purchase - litres* and *price (€/L)* with the **+ / -** buttons and press **RECORD PURCHASE**. The script adds the litres and calculates the **weighted average price**: `(old litres × old price + new litres × new price) / (old + new litres)`. The litres go back to 0 after the press, so you cannot register the same purchase twice.

**Set up (once, about 10 minutes):** follow [`examples/6-oil-cost.yaml`](examples/6-oil-cost.yaml). There are 4 parts: the helpers (A), the script (B), the counting automation (C) and the two reset automations (D). Then set the nozzle, the first litres in the tank and the average price on the card.

**Be careful, it is an estimate:**
- The GPH of a nozzle is measured at 7 bar. A pump at 10-12 bar burns **20-30 % more**. After your first real purchase compare the estimate with the truth and change the GPH on the card until they match.
- The card counts the **commands**, not the flame. A boiler that is asked to burn but does not (no oil, locked out) is counted as burning. With a real sensor it is exact - see [Is the boiler really burning?](#is-the-boiler-really-burning).
- The panel is drawn only if the helpers exist; `show_oil: false` hides it, `show_oil_litres: false` hides only the litres box.

## Time schedule panel

<p align="center"><img src="docs/preview-schedule.png" alt="Time schedule panel: ON, 7 DAYS or 5 + 2, the two tabs Monday-Friday and Weekend, zones with time and temperature, and what is valid now" width="80%"></p>

Up to **8 zones**: "from this time, this room temperature". There are **three completely independent programs**, and each has its **own number of zones (1 to 8)**, its own times and its own temperatures:

| Mode on the card | Program you see and edit | When it is used |
|---|---|---|
| **7 DAYS** | the "7 days" program | every day, Monday-Sunday |
| **5 + 2** → tab *Monday–Friday* | the Monday-Friday program | Monday to Friday |
| **5 + 2** → tab *Weekend* | the Saturday-Sunday program | Saturday and Sunday |

The **Zones − / +** buttons change the number of zones of the program you are looking at. Switching between **7 DAYS** and **5 + 2** loses nothing: each program keeps its own values. The automation follows the selected mode.

Under the zones the card writes **what is valid now** and **what comes next**, for example `Now: 18.0 °C (from 05:00) · Next: 07:00 → 19.0 °C`. The **ON / OFF** button switches the whole schedule.

**The card only shows and edits the numbers.** The work is done by an automation: every minute it looks if a zone starts, and if yes it sets your room thermostat to that temperature **once**. So you can still change the thermostat by hand, and the schedule changes it again only at the next zone.

**Set up (once):** follow [`examples/7-schedule.yaml`](examples/7-schedule.yaml): helpers (A, B) and the automation (C). In the automation **change `climate.YOUR_ROOM_THERMOSTAT` to your own thermostat** (the same as `climate_entity` of the card).

**Before you switch it ON:** every program starts with 1 zone at `00:00` and `10 °C`. Set your times and temperatures in all the programs you will use first, otherwise at midnight your thermostat will be set to 10 °C.

**Test it:** set a zone 3-4 minutes after the present time with another temperature, switch the schedule ON, wait. Then open the automation → *Traces*: the last step must be `climate.set_temperature`.

## Temperature chart

A chart with up to 4 lines, with buttons **6 HOURS / 24 HOURS / 7 DAYS**:

| Line | Colour | Where it comes from |
|---|---|---|
| Curve target | orange | `target_temp` (the line stops when there is no heating request - this is on purpose) |
| Supply temperature | red | `supply_temp` |
| Indoor | green | `chart_room_entity`, or `current_temperature` of `climate_entity` |
| Outdoor | blue | `outdoor_temp` |

A line you did not configure is simply **not drawn**. The chart reads the history of the **recorder** of Home Assistant (WebSocket), refreshes every 5 minutes, and does **not** need any other card (no apexcharts, no mushroom). If an entity is excluded from the recorder it has no line.

## Is the boiler really burning?

**Out of the box the card does not know if there is a real flame.** It knows only the **commands**: "burning" = relay 6 ON and the house asks for heat, or relay 7 (Turbo) ON. So the flame in the picture, the start-up warning and the oil estimate are **indicative**.

If you **have a real sensor** you can give it in `burner_entity`, and it replaces the commands for the flame, the glow, the warning:

- a flame sensor or any `on / off` entity that is `on` when the burner runs;
- a **number** (power of a smart plug in W, current of a clamp in A) → give the sensor and `burner_on_above` **in the unit of that sensor** (for example `50` for 50 W). It counts as burning above that value;
- a **flue-gas temperature** sensor (for example a K-type thermocouple with a MAX31855 on an ESP32) → give the sensor and `burner_on_above` (for example `100` °C). It counts as burning above that value.

If the sensor is `unavailable` or `unknown`, the card goes back to the commands. The counting of the **oil** is done by an automation of yours: if you have a real sensor, change the `conditions:` of that automation too (the note is in [`examples/6-oil-cost.yaml`](examples/6-oil-cost.yaml)). You do **not** need a sensor to use the card.

## Phone notification

The card runs only in the browser, so it cannot send a message. For a message on your phone use the automation of [`examples/8-notification.yaml`](examples/8-notification.yaml): it sends **one** message when the boiler has burned for 5 minutes and the supply is still under 40 °C. You need the Home Assistant app on the phone.

## Big screens, two columns

On a wide screen (card wider than about 1100 px) the card uses **two columns**:

- **left:** the boiler picture, the controls and the oil cost;
- **right:** the compensation, the time schedule and the temperature chart.

The two columns end at the same height, and with `fit_height: true` (default) the whole card **fits in the height of the window**, so you do not scroll. On a phone or a narrow window it is one column. For the best look set the dashboard view type to **Panel (1 card)**.

## Weather

The weather appears **in the middle at the top**, between the outdoor-temperature box and the thermostat box, as a **free animated picture** (no frame) with its name below. The temperature number stays **your own outdoor sensor** (`outdoor_temp`).

- **Automatic for your region.** The card does not call any website and needs no key. It reads a `weather` entity of your Home Assistant. During the first setup Home Assistant normally creates one for **your home location** (for example `weather.home` or `weather.forecast_home`). The card uses `weather.home` if it exists, otherwise a `weather` entity with "home" in its name, otherwise the first one (alphabetically). To change the location go to *Settings → System → General* in Home Assistant.
- **Another weather source?** Choose it in the card editor (**Weather**) or write `weather_entity: weather.your_entity`.
- **Night.** If the entity `sun.sun` exists (it does in a normal Home Assistant), the picture shows the **moon** after sunset.
- **No weather entity?** Then no weather is drawn. `show_weather: false` does the same.
- **Pictures:** sunny, clear night, partly cloudy, cloudy, rainy, heavy rain, snowy, sleet, fog, hail, thunderstorm, thunderstorm with rain, windy, windy and cloudy, exceptional. The names are in Greek, English or German like the rest of the card.

## ESP32 controller (optional)

The author uses an **ESP32** with relays and DS18B20 temperature sensors, connected to Home Assistant with MQTT. The code (in English) and the Home Assistant entries are in [`esp32/`](esp32/README.md). It has a **failsafe**: if the ESP32 cannot reach MQTT for 2 minutes, the boiler relay and the Turbo relay switch OFF. You do not need it - any other hardware that gives the same entities works too.

## Troubleshooting

| Problem | What to do |
|---|---|
| **"Custom element doesn't exist: hestia-flow-card"** | The file is not loaded. Check that the resource exists (Settings → Dashboards → ⋮ → Resources), that the type is *JavaScript module*, and refresh with **Ctrl+F5**. |
| **404 when opening `/local/hestia-flow-card.js`** | The file is not in the right folder. It must be in `www` next to your `configuration.yaml`. Check the name is exactly `hestia-flow-card.js`. |
| The card does not change after I replaced the file | The browser keeps the old copy. Change `?v=1` to `?v=2` in the resource, and press **Ctrl+F5**. (With HACS: press *Update* in HACS, then **Ctrl+F5**.) |
| The card is loaded twice | You have the manual resource **and** the HACS one. Delete the manual `/local/...` resource. |
| No water animation | Check that `supply_temp` is **40 °C or more** (below it the pump is drawn stopped), or give your real `circulator_entity`. With heat demand also check that `demand_entity` is ON. |
| The underfloor button says "Water above limit" | The supply water is above `underfloor_max_temp`. This is on purpose. See [Safety](#safety---please-read). |
| Turbo button is missing | You did not set `turbo_entity`. |
| A panel (oil cost, time schedule, compensation) does **not appear** | Its helpers do not exist (yet). Check **Settings → Devices & services → Helpers** for `hestia_oil_*`, `hestia_sch_*`, `hestia_rad_*`. After adding them to `configuration.yaml`, check the configuration and reload the helpers or restart. |
| A panel shows **"Unknown entity"** / the numbers are `--` | The helpers were added to the file but not loaded yet. **Developer tools → YAML → Check configuration → reload "Input number"** (or restart). |
| The oil **litres in the tank never go down** | The litres per minute are very small. In the counting automation the stock must be rounded to **3 decimals** (`round(3)`), not 1. The example file has it right. |
| The oil **average price keeps changing** when I press the button | Every press registers a **new purchase**. Put the litres and the price only when you really bought oil. The script sets the litres back to 0 after the press. |
| The schedule **does not change the thermostat** | Open the automation → **Traces**. If it stops at the variables step with `'n' is undefined`, you use an old copy: take the automation from [`examples/7-schedule.yaml`](examples/7-schedule.yaml). Also check that the schedule is **ON**, that the zone time is exactly in the minute, and that `climate.YOUR_ROOM_THERMOSTAT` is your thermostat. |
| The chart has **no line** for a sensor | The sensor has no history: it is excluded from the **recorder**, or it is new. The chart needs some hours of history to look good. |
| The target line of the chart is short or missing | On purpose: the line is drawn only while there is a heating request (target above 0). |
| The warning **"the boiler is not heating up"** shows on every cold start | Raise `warn_minutes` (max 5), or check `circulator_on_temp`: it must be the temperature of your pump thermostat. |
| The card is **cut at the bottom** or you need to scroll | Set the dashboard view to **Panel (1 card)**, or `fit_height: false` for the normal height. |
| The boiler does not switch on or off | The card does not control it. Check the automation of relay 6 (`examples/2-automations.yaml`) and read [`docs/COMPENSATION.md`](docs/COMPENSATION.md). |

If you still have a problem, open an **Issue** and write: what you see, your Home Assistant version, and the YAML of the card.

## Changelog

- **v1.2.0** (complete list)
  - **Days of oil left** with the date it runs out (`oil_days_window`, default 14; `0` = old estimate).
  - **Price-per-litre chart** in the purchase window, with the weighted average (needs 2 purchases).
  - **Alert when the burner runs non-stop** (`burner_max_hours`, default 6, `0` = off).
  - **Weather effects** (`weather_effects`): rain, heavy rain, snow, fog, clouds, rare gentle lightning; `weather_effects_test` to preview.
  - **Night theme** (`night_dim`, `night_dim_level`).
  - **Radiator valves** `room1_trv` ... `room8_trv` (battery, valve limits and open window found from the same device).
  - **New editor group 7** "Appearance and effects" (style, colour, neon, weather, Christmas, night).
  - The circulator pump and the 3-way valve arrows stay green in every style and colour.
  - New example [`11-days-and-alerts.yaml`](examples/11-days-and-alerts.yaml).
  - **Month window** (📊 on the chart): burner hours, ignitions, litres, litres per degree-day, cost and flue gas, day by day; tabs this month / previous / last year; values on hover or touch.
  - **Purchase history window** (📜 in the oil panel) with the total of the season; the purchase script writes into `input_text.hestia_oil_history`.
  - **Compare window** (📈 on the chart): this season against last season by month, and outdoor temperature against consumption for every day with a trend line; indoor temperature next to it. Optional `burner_hours_entity` keeps the numbers for years.
  - **Extra temperature boxes** `box_boiler`, `box_radiators`, `box_floor` and a **flue-gas box** `flue_entity`, shown only when set.
  - **Alert for too many burner starts per hour** (`cycles_per_hour`, default 5, `0` = off).
  - **Guide "What do you have in your home?"** at the top of the editor (switches on the left, what will / will not appear on the right).
  - **Optional Christmas theme** (`christmas: true`), only 1 December - 6 January.
  - New settings `degree_day_base`, `burner_hours_entity`; new example [`10-history-and-compare.yaml`](examples/10-history-and-compare.yaml); the purchase script in [`6-oil-cost.yaml`](examples/6-oil-cost.yaml) writes the history.
  - Everything works in the classic and the glass style and in all 6 colours. **Works with** any boiler that has a simple 2-wire thermostat contact. Tested only on an oil boiler.
- **v1.1.0** (complete list)
  - **Low-oil alert:** the tank box turns red, an orange banner shows the litres left (the tank label also shows the estimated days) (`oil_low_liters`, default 100, `0` = off).
  - **Silent-sensor alert:** an orange banner under the weather names every sensor that is unavailable or sends nothing for `stale_minutes` (default 120, `0` = off). `show_alerts: false` hides all banners.
  - **AWAY button** in the thermostat window (`away_entity`, `away_temp_entity`): choose the away temperature with − / + (steps of 0.5), press APPLY. Coming back restores the schedule temperature (or the one you had before). The time schedule pauses while you are away.
  - **Windows in the classic style too:** the thermostat, compensation and schedule windows open in both styles. The thermostat box has no + / - any more, in either style: tap it.
  - **Oil panel:** the title is now "Oil · cost (estimate)"; the red RESET button is on the left, on the same row as LOG PURCHASE.
  - **Editor:** a new 5th group "Rooms" with all 8 rooms, and fields for the new options.
  - **Self-check messages** in the banner for a missing, unavailable or silent entity.
  - **Examples:** new [`9-alerts-and-away.yaml`](examples/9-alerts-and-away.yaml); the schedule automation in [`7-schedule.yaml`](examples/7-schedule.yaml) pauses while you are away.
  - **Works with** any boiler that has a simple 2-wire thermostat contact. Tested only on an oil boiler.
- **v1.0.1** (complete list)
  - **New look, optional:** glass style in dark orange (`theme: glass`, the classic look stays the default) with **6 colour tones** (`accent`: orange, cyan, purple, gold, green, pink). Colours that mean something (flame, radiators, blue = cold, red = hot, green = ok) do not change with the tone.
  - **Thermostat window** (tap the thermostat box): vertical thermometer, big target number, − / + in 0.5° steps, 3 quick buttons (`preset_night` 18, `preset_comfort` 21, `preset_warm` 22), the schedule line and the rooms inside, **APPLY** / **CANCEL**. The value is sent only with APPLY. No + / - on the box any more in the glass style.
  - **Compensation window** (tap the title): live curve and big buttons for base, slope, shift, minimum, maximum, cut-off and return margin. Applied only with APPLY. The + / - on the card are unchanged.
  - **Schedule window** (tap the title): the three programs (7 days, Mon–Fri, Sat–Sun), number of zones, time and temperature of every zone with big buttons. Applied only with APPLY. Changed values are shown in yellow.
  - **Up to 8 room tiles** (`room1_*` ... `room8_*`): name, temperature, humidity and sensor battery (red and ⚠ below 20 %). Indication only, they do not change the heating. Between the two columns on a wide screen, under the drawing on a phone.
  - **Chart tooltip:** time and values (target, supply, indoor, outdoor) on hover or touch.
  - **RESET button for the oil data** next to "LOG PURCHASE": today, month, average price and tank litres go to 0 after a confirmation. The nozzle stays. No new helpers are needed.
  - **Fix:** the card keeps the scroll position when it redraws itself (on a phone it could jump to the top).
  - **Fix:** the ΔT box stays green in every colour tone.
  - **Editor:** fields for the new options, in Greek, English and German.
  - **Docs:** installation now describes the **Marketplace** of Home Assistant 2026.11+ (HACS is built in and renamed), the resource path `/local/community/...`, new sections "Glass style, windows and rooms", new screenshots.
- **v1.0.0** - the first complete version.
  - **ΔT badge** (supply − return) between the boiler and the blue pipe, and the **start-up warning** "THE BOILER IS NOT HEATING UP" (`warn_minutes`, `circulator_on_temp`).
  - **Oil cost panel**: cost today and this month, average price, litres in the tank, nozzle (GPH), new purchases with a weighted average price ([`6-oil-cost.yaml`](examples/6-oil-cost.yaml)).
  - **Time schedule panel**: up to 8 zones, three independent programs ("7 days", "5+2 Monday-Friday", "5+2 weekend"), each with its own number of zones ([`7-schedule.yaml`](examples/7-schedule.yaml)).
  - **Temperature chart**: target, supply, indoor, outdoor; 6 hours / 24 hours / 7 days; no other card needed.
  - **Two columns** on wide screens, equal height, and the whole card **fits the window** (`fit_height`). The compensation panel is bigger.
  - Optional **real burner sensor** (`burner_entity`, `burner_on_above`). Without it the burning is indicative.
  - Phone notification example ([`8-notification.yaml`](examples/8-notification.yaml)).
  - Greek README ([`README.el.md`](README.el.md)).

- **v0.0.4**
  - **Fix:** when the house asks for heat while Turbo is on, the card now draws the water going **only to the radiators (or underfloor)**, and the valve buttons follow. Before, it drew water to both.
  - The example Turbo automation (`examples/2-automations.yaml`) now **hands Turbo over to the heating** when the house starts asking for heat: relay 6 is switched on first, then Turbo and relay 7 are switched off, so the boiler does not stop in between. **Update your Turbo automation** with the new `house_heat` trigger and branch.
  - The relay numbers are explained as example channel numbers.
- **v0.0.3**
  - **Start small, 4 levels:** only a room thermostat and 3 temperature sensors are enough to see your boiler (the card hides what you do not have, and works out the heating demand from the thermostat). The compensation needs a relay. Underfloor heating is a separate level 4 with its own file `5-underfloor.yaml` and a clear warning: it needs a 3-way mixing valve.
  - **Compensation panel** on the card: heating curve and **+ / -** buttons for base, slope, shift, minimum, maximum, cut-off and the **return margin** (0-10 °C). The green line shows in degrees when the boiler switches off, also when the boiler is not heating (`input_number` helpers, `show_compensation`).
  - The valve buttons follow **Turbo**: BOILER open while Turbo is on, back to the radiators when it ends.
  - The water is drawn going round also **when there is no heat demand**, as long as the supply water is 40 °C or more: the leftover heat of the boiler goes to the radiators (they say *CIRCULATING · boiler heat*).
  - The visual editor has **4 coloured groups**, one for each level.
  - The weather is a free animated picture in the middle at the top, the outdoor and thermostat boxes have the same size, and the neon name can be switched off (`show_neon_text: false`).
  - The example automation uses the return margin and a safety ceiling of 75 °C.
  - New: optional **ESP32** code with a failsafe (`esp32/`), and the Ko-fi and PayPal support buttons.
- **v0.0.2** - animated **weather**, found automatically for your location (`weather_entity`, `show_weather`). Security fix: the card title and the neon text are now escaped before they are drawn. The README now leads with searching in HACS.
- **v0.0.1** - first version.

## Support

If the card helps you, you can support my work:

[![Revolut](https://img.shields.io/badge/Revolut-Support-0666EB?logo=revolut&logoColor=white)](https://revolut.me/konstab2pm)

Every contribution, big or small, is precious and encourages me to continue this open source adventure.

Thank you to everyone who supports my work! 🙏

## Credits and license

- First attempt, made by **Mouxritsa** together with **Claude** (AI assistant of Anthropic).
- License: [MIT](LICENSE) - free to use and change, **without any warranty**.
