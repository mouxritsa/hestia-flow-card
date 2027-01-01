/*
 * Hestia Flow Card  v1.2.0
 * A full-screen animated flow card for a heating boiler in Home Assistant.
 *
 * This is my FIRST attempt at a Home Assistant card - please be kind and
 * report anything that does not work: it will be fixed in the next versions.
 * Made by Mouxritsa together with Claude (AI by Anthropic).
 *
 * Languages: Greek (el) · English (en) · German (de) - automatic, follows the Home Assistant language.
 *
 * THE CARD IS GRAPHIC ONLY.
 * It draws what is happening. The real control of the boiler (relays, compensation, Turbo)
 * is done by Home Assistant automations - see the README and docs/COMPENSATION.md.
 *
 * ======================================================================
 *  CONFIG EXAMPLE  (every { ... } is the place where YOU put your own entity)
 * ======================================================================
 *  type: custom:hestia-flow-card
 *  name: Boiler                      # { title of the card }
 *
 *  # --- Temperatures (sensor) ------------------------------------------
 *  outdoor_temp: sensor.xxx          # { your outdoor temperature sensor }
 *  supply_temp:  sensor.xxx          # { boiler SUPPLY / outlet water temperature sensor }
 *  return_temp:  sensor.xxx          # { boiler RETURN / inlet water temperature sensor }
 *  boiler_temp:  sensor.xxx          # { optional: boiler body temperature sensor }
 *
 *  # --- Heating request ------------------------------------------------
 *  climate_entity: climate.xxx       # { your room thermostat (climate) - gives the + / - buttons }
 *  demand_entity: binary_sensor.xxx  # { optional binary_sensor: ON when the room thermostat is calling for heat. Without it the card works it out from climate_entity }
 *  target_temp: sensor.xxx           # { optional: sensor with the water temperature your compensation asks from the boiler, in °C }
 *  burner_entity: sensor.xxx         # { optional: real burner / flue-gas sensor (on/off entity, or a temperature with burner_on_above). Without it, burning is only indicative, from the commands }
 *  burner_on_above: 100              # only if burner_entity gives a NUMBER (flue-gas temperature, power, current): it counts as burning above this value, in the unit of that sensor
 *
 *  # --- Relays (switch) ------------------------------------------------
 *  relay6: switch.xxx                # { switch that lets the boiler burn (in series with the room thermostat) }
 *  relay7: switch.xxx                # { switch for Turbo (wired in parallel, forces the boiler on) }
 *  turbo_entity: input_boolean.xxx   # { input_boolean (or switch) that the Turbo button toggles }
 *  confirm_turbo: true               # ask "are you sure?" before Turbo changes
 *
 *  # --- What do you have? (true / false) -------------------------------
 *  has_radiators: true               # radiators
 *  has_boiler: true                  # hot-water tank
 *  has_underfloor: false             # underfloor heating
 *  has_triodos: false                # draw 3-way valve 1 (radiators / hot-water tank)
 *  has_triodos_uf: false             # draw 3-way valve 2 (underfloor)
 *
 *  # --- Optional extras ------------------------------------------------
 *  underfloor_entity: input_boolean.xxx  # { optional: input_boolean/switch for the UNDERFLOOR button (on = underfloor, off = radiators). Without it the button remembers the choice in the browser }
 *  underfloor_max_temp: 40           # highest supply water (°C) allowed to go to the underfloor (default 40)
 *  triodos_entity: switch.xxx        # { optional: real sensor/switch of 3-way valve 1 (on = radiators, off = hot-water tank). Without it the valve is virtual }
 *  triodos_uf_entity: switch.xxx     # { optional: real sensor/switch of 3-way valve 2 (on = underfloor open). Without it the valve is virtual }
 *  circulator_entity: switch.xxx     # { optional: your circulator pump switch. Without it the pump is drawn spinning when supply >= 40 °C }
 *  weather_entity: weather.xxx       # { optional: weather entity. Without it the card uses the first weather.* entity of your Home Assistant, i.e. the weather of YOUR home location }
 *  show_weather: true                # false = never show the weather (nothing is drawn)
 *  show_compensation: true           # false = never show the compensation panel (it also needs the input_number helpers of examples/1-configuration.yaml)
 *  neon_text: My Name                # { your own name in neon letters; not set = "By Mouxritsa" }
 *  show_neon_text: true              # false = no neon name at all (nothing is written)
 *  circulator_on_temp: 40            # supply water (°C) at which YOUR circulator starts - same as the thermostat on your pump (drawing + start-up warning only)
 *  warn_minutes: 3                   # 1-5: warn "the boiler is not heating up" when it burns this many minutes and the supply is still below circulator_on_temp (0 = no warning)
 *  show_oil: true                    # false = never show the oil cost panel (it needs the helpers of examples/1-configuration.yaml)
 *  show_oil_litres: true             # false = hide the "litres in the tank" box
 *  show_schedule: true               # false = never show the time schedule panel (it needs the helpers and the automation of examples/)
 *  show_chart: true                  # false = never show the temperature chart (it uses the recorder history of the sensors above)
 *  chart_room_entity: sensor.xxx     # { optional: indoor temperature sensor for the chart. Without it the card takes the temperature from climate_entity }
 *  theme: glass                      # { optional: "glass" = dark orange glass look, popup for the thermostat, tooltip in the chart. Not set = classic look }
 *  room1_name: Living room           # { optional rooms (up to 8): room1_name, room1_temp, room1_humidity, room1_battery ... room8_* }
 *  room1_temp: sensor.xxx            # { temperature sensor of the room; humidity and battery sensors are optional }
 *  show_alerts: true                 # false = never show the alert banner (low oil, silent sensors)
 *  stale_minutes: 120                # { warn when a sensor sends nothing for N minutes; 0 = off }
 *  oil_low_liters: 100               # { warn when the tank is below N litres; 0 = off }
 *  away_entity: input_boolean.hestia_away  /  away_temp_entity: input_number.hestia_away_temp   # { "away" button in the thermostat window }
 *  preset_night: 18                  # { glass theme: 3 quick buttons in the thermostat window (default 18 / 21 / 22) }
 *  cycles_per_hour: 5                # { v1.2.0: warn when the burner starts more than N times in one hour; 0 = off }
 *  box_boiler / box_radiators / box_floor: sensor.xxx   # { v1.2.0: extra temperature boxes, shown only when set }
 *  flue_entity: sensor.xxx           # { v1.2.0: flue-gas temperature box (any temperature sensor) }
 *  burner_hours_entity: sensor.xxx   # { v1.2.0: optional total burner hours sensor (long-term statistics) for the season comparison }
 *  degree_day_base: 18               # { v1.2.0: base temperature for "litres per degree-day" in the Month window }
 *  oil_days_window: 14               # { v1.2.0: days used to estimate how long the oil lasts; 0 = old estimate from the month }
 *  burner_max_hours: 6               # { v1.2.0: warn when the burner runs non-stop for more than N hours; 0 = off }
 *  night_dim: auto                   # { v1.2.0: off | auto (after sunset) | on (always, to preview) }
 *  night_dim_level: 70               # { v1.2.0: brightness in percent while dimmed (40-95) }
 *  room1_trv: climate.xxx            # { v1.2.0: optional radiator valve (any climate entity) for room 1 ... room8_trv }
 *  fit_height: true                  # wide screens: fit the whole card in the window height (no side scrollbar). false = normal height, scroll
 * ======================================================================
 */

const LFC_TR = {
  el: {
    defaultName: "Λέβητας",
    outdoor: "ΕΞΩΤΕΡΙΚΗ ΘΕΡΜΟΚΡΑΣΙΑ",
    thermostat: "ΘΕΡΜΟΣΤΑΤΗΣ",
    room: "Δωμάτιο",
    supply: "ΕΞΑΓΩΓΗ",
    ret: "ΕΙΣΑΓΩΓΗ",
    requested: "ΖΗΤΑΜΕ ΑΠΟ ΤΟΝ ΛΕΒΗΤΑ",
    noRequest: "ΚΑΜΙΑ ΖΗΤΗΣΗ",
    bodyTemp: "Σώμα λέβητα",
    waiting40: "ΠΕΡΙΜΕΝΕΙ 40°C",
    dtSub: "εξαγωγή − εισαγωγή",
    warnTitle: "Ο ΛΕΒΗΤΑΣ ΔΕΝ ΖΕΣΤΑΙΝΕΤΑΙ",
    warnSub: "Καίει {min} λεπτά · εξαγωγή {now} °C (πρέπει {limit} °C)",
    trio: "ΤΡΙΟΔΟΣ",
    trio2: "ΤΡΙΟΔΟΣ 2",
    ufBlocked: "Νερό πάνω από το όριο",
    ufLimit: "Το νερό είναι πάνω από το όριο ({max} °C, τώρα {now} °C) — δεν μπορεί να πάει στην ενδοδάπεδια.",
    toRad: "→ Σώματα",
    toBoil: "→ Boiler",
    toBoth: "Σώματα + Boiler",
    toUf: "→ Ενδοδάπεδια",
    radiators: "ΣΩΜΑΤΑ",
    open: "ΤΡΙΟΔΟΣ ΑΝΟΙΧΤΗ",
    closed: "ΤΡΙΟΔΟΣ ΚΛΕΙΣΤΗ",
    boilerBox: "BOILER",
    underfloor: "ΕΝΔΟΔΑΠΕΔΙΑ",
    running: "ΔΟΥΛΕΥΕΙ",
    waitingHeat: "ΠΕΡΙΜΕΝΕΙ ΘΕΡΜΑΝΣΗ",
    residual: "ΚΥΚΛΟΦΟΡΕΙ · ζέστη λέβητα",
    off: "ΣΒΗΣΤΟ",
    limit: "όριο 70 °C",
    relayBoiler: "Λέβητας",
    relayTank: "Θερμοσίφωνας",
    active: "ΕΝΕΡΓΟΣ",
    inactive: "ΑΝΕΝΕΡΓΟΣ",
    notSet: "δεν ορίστηκε",
    demand: "Ζήτηση θέρμανσης",
    yes: "ΝΑΙ",
    no: "ΟΧΙ",
    target: "στόχος",
    turbo: "TURBO ΘΕΡΜΟΣΙΦΩΝΑΣ - BOILER",
    turboOn: "ΕΝΕΡΓΟ · πάτα για σβήσιμο",
    turboOff: "ΑΝΕΝΕΡΓΟ · πάτα για άναμμα",
    noTurbo: "Διάλεξε κουμπί Turbo στις ρυθμίσεις της κάρτας",
    oil: {"title":"Πετρέλαιο · κόστος (εκτίμηση)","today":"Σήμερα","month":"Αυτόν τον μήνα","avg":"Μέση τιμή","stock":"Στο ντεπόζιτο ≈","nozzle":"Μπεκ (GPH)","lph":"= {x} L/ώρα","buyL":"Νέα αγορά · λίτρα","buyP":"Τιμή αγοράς (€/L)","btn":"ΚΑΤΑΧΩΡΗΣΗ ΑΓΟΡΑΣ","ask":"Καταχώρηση αγοράς: {l} λίτρα στα {p} €/L;","est":"εκτίμηση"},
    sch: {"title":"Πρόγραμμα θερμοκρασίας","on":"ΕΝΕΡΓΟ","off":"ΚΛΕΙΣΤΟ","m7":"7 ΗΜΕΡΕΣ","m52":"5 + 2","zones":"Ζώνες","wd":"Δευτέρα–Παρασκευή","we":"Σαββατοκύριακο","now":"Τώρα ισχύει","from":"από","next":"Επόμενο"},
    chart: {"title":"Διάγραμμα αντιστάθμισης","h6":"6 ΩΡΕΣ","h24":"24 ΩΡΕΣ","d7":"7 ΗΜΕΡΕΣ","t":"Στόχος καμπύλης","s":"Θερμοκρασία παροχής","r":"Εσωτερική","o":"Εξωτερική","nodata":"Δεν υπάρχουν δεδομένα ιστορικού"},
    side: {"comp": "Αντιστάθμιση", "cr": "Σώματα", "cu": "Ενδοδάπεδια", "water": "Νερό τώρα", "noheat": "χωρίς θέρμανση", "base": "Βάση", "slope": "Κλίση", "shift": "Μετατόπιση", "min": "Ελάχιστο", "max": "Μέγιστο", "cut": "Αποκοπή", "hbase": "Θερμοκρασία νερού όταν έξω είναι 0 °C", "hslope": "°C νερού για κάθε 1 °C πιο κρύο έξω", "hshift": "°C νερού για κάθε 1 °C που ο θερμοστάτης είναι πάνω από 21 °C", "hmin": "Ποτέ λιγότερο από αυτό όταν θερμαίνει", "hmax": "Ποτέ περισσότερο από αυτό", "hcut": "Από αυτή την εξωτερική και πάνω δεν ζητά θέρμανση", "weather": "ΚΑΙΡΟΣ", "hum": "Υγρασία", "wind": "Άνεμος", "pres": "Πίεση", "outs": "Έξω", "off": "Περιθώριο επιστροφής", "stop": "Σβήνει όταν επιστροφή", "supn": "Εξαγωγή τώρα", "retn": "Επιστροφή τώρα", "hoff": "Ο λέβητας σβήνει όταν η επιστροφή φτάσει (στόχος μείον αυτό). 0 = σβήνει όταν η επιστροφή φτάσει τον στόχο"},
    askOff: "Να σβήσει το Turbo του θερμοσίφωνα;",
    askOn: "Να ανάψει το Turbo του θερμοσίφωνα;",
    cardName: "Κάρτα ροής λέβητα",
    cardDesc: "Λέβητας, boiler, σώματα, ενδοδάπεδα, τρίοδοι και Turbo με επιβεβαίωση",
    wx: {
      "sunny": "ΑΙΘΡΙΟΣ",
      "clear-night": "ΚΑΘΑΡΗ ΝΥΧΤΑ",
      "partlycloudy": "ΜΕΡΙΚΩΣ ΣΥΝΝΕΦΙΑ",
      "cloudy": "ΣΥΝΝΕΦΙΑ",
      "rainy": "ΒΡΟΧΗ",
      "pouring": "ΚΑΤΑΙΓΙΔΑ",
      "snowy": "ΧΙΟΝΙ",
      "snowy-rainy": "ΧΙΟΝΟΒΡΟΧΗ",
      "fog": "ΟΜΙΧΛΗ",
      "hail": "ΧΑΛΑΖΙ",
      "lightning": "ΚΕΡΑΥΝΟΙ",
      "lightning-rainy": "ΒΡΟΧΗ ΚΑΙ ΚΕΡΑΥΝΟΙ",
      "windy": "ΑΝΕΜΟΣ",
      "windy-variant": "ΑΝΕΜΟΣ ΚΑΙ ΣΥΝΝΕΦΑ",
      "exceptional": "ΕΚΤΑΚΤΟ",
    },
  },
  en: {
    defaultName: "Boiler",
    outdoor: "OUTDOOR TEMPERATURE",
    thermostat: "THERMOSTAT",
    room: "Room",
    supply: "SUPPLY",
    ret: "RETURN",
    requested: "REQUESTED FROM BOILER",
    noRequest: "NO REQUEST",
    bodyTemp: "Boiler body",
    waiting40: "WAITING 40°C",
    dtSub: "supply − return",
    warnTitle: "THE BOILER IS NOT HEATING UP",
    warnSub: "Burning {min} min · supply {now} °C (needs {limit} °C)",
    trio: "3-WAY VALVE",
    trio2: "3-WAY 2",
    ufBlocked: "Water above limit",
    ufLimit: "Water is above the limit ({max} °C, now {now} °C) — it cannot go to the underfloor heating.",
    toRad: "→ Radiators",
    toBoil: "→ Hot water",
    toBoth: "Radiators + Hot water",
    toUf: "→ Underfloor",
    radiators: "RADIATORS",
    open: "VALVE OPEN",
    closed: "VALVE CLOSED",
    boilerBox: "HOT WATER",
    underfloor: "UNDERFLOOR",
    running: "RUNNING",
    waitingHeat: "WAITING FOR HEAT",
    residual: "CIRCULATING · boiler heat",
    off: "OFF",
    limit: "limit 70 °C",
    relayBoiler: "Boiler",
    relayTank: "Hot water tank",
    active: "ACTIVE",
    inactive: "INACTIVE",
    notSet: "not set",
    demand: "Heating demand",
    yes: "YES",
    no: "NO",
    target: "target",
    turbo: "TURBO HOT WATER TANK",
    turboOn: "ACTIVE · tap to turn off",
    turboOff: "INACTIVE · tap to turn on",
    noTurbo: "Choose the Turbo button in the card settings",
    oil: {"title":"Oil · cost (estimate)","today":"Today","month":"This month","avg":"Average price","stock":"In the tank ≈","nozzle":"Nozzle (GPH)","lph":"= {x} L/hour","buyL":"New purchase · litres","buyP":"Purchase price (€/L)","btn":"RECORD PURCHASE","ask":"Record purchase: {l} litres at {p} €/L?","est":"estimate"},
    sch: {"title":"Temperature schedule","on":"ON","off":"OFF","m7":"7 DAYS","m52":"5 + 2","zones":"Slots","wd":"Monday–Friday","we":"Weekend","now":"Now","from":"since","next":"Next"},
    chart: {"title":"Compensation chart","h6":"6 HOURS","h24":"24 HOURS","d7":"7 DAYS","t":"Curve target","s":"Supply temperature","r":"Indoor","o":"Outdoor","nodata":"No history data"},
    side: {"comp": "Compensation", "cr": "Radiators", "cu": "Underfloor", "water": "Water now", "noheat": "no heating", "base": "Base", "slope": "Slope", "shift": "Shift", "min": "Minimum", "max": "Maximum", "cut": "Cut-off", "hbase": "Water temperature when it is 0 °C outside", "hslope": "°C of water for every 1 °C colder outside", "hshift": "°C of water for every 1 °C the thermostat is above 21 °C", "hmin": "Never less than this when heating", "hmax": "Never more than this", "hcut": "At or above this outdoor temperature no heating is requested", "weather": "WEATHER", "hum": "Humidity", "wind": "Wind", "pres": "Pressure", "outs": "Outside", "off": "Return margin", "stop": "Off when return", "supn": "Supply now", "retn": "Return now", "hoff": "Boiler switches off when the return water reaches (target minus this). 0 = when the return reaches the target"},
    askOff: "Turn the hot water Turbo off?",
    askOn: "Turn the hot water Turbo on?",
    cardName: "Boiler Flow Card",
    cardDesc: "Heating boiler, hot-water tank, radiators, underfloor, 3-way valves and Turbo with confirmation",
    wx: {
      "sunny": "SUNNY",
      "clear-night": "CLEAR NIGHT",
      "partlycloudy": "PARTLY CLOUDY",
      "cloudy": "CLOUDY",
      "rainy": "RAINY",
      "pouring": "HEAVY RAIN",
      "snowy": "SNOWY",
      "snowy-rainy": "SLEET",
      "fog": "FOG",
      "hail": "HAIL",
      "lightning": "THUNDERSTORM",
      "lightning-rainy": "STORM WITH RAIN",
      "windy": "WINDY",
      "windy-variant": "WINDY AND CLOUDY",
      "exceptional": "EXCEPTIONAL",
    },
  },
  de: {
    defaultName: "Heizkessel",
    outdoor: "AUSSENTEMPERATUR",
    thermostat: "THERMOSTAT",
    room: "Raum",
    supply: "VORLAUF",
    ret: "RÜCKLAUF",
    requested: "ANFORDERUNG AN KESSEL",
    noRequest: "KEINE ANFORDERUNG",
    bodyTemp: "Kesselkörper",
    waiting40: "WARTET AUF 40°C",
    dtSub: "Vorlauf − Rücklauf",
    warnTitle: "DER KESSEL WIRD NICHT WARM",
    warnSub: "Brennt {min} Min. · Vorlauf {now} °C (nötig {limit} °C)",
    trio: "3-WEGE-VENTIL",
    trio2: "VENTIL 2",
    ufBlocked: "Wasser über Grenzwert",
    ufLimit: "Das Wasser liegt über dem Grenzwert ({max} °C, jetzt {now} °C) — es darf nicht in die Fußbodenheizung.",
    toRad: "→ Heizkörper",
    toBoil: "→ Warmwasser",
    toBoth: "Heizkörper + Warmwasser",
    toUf: "→ Fußboden",
    radiators: "HEIZKÖRPER",
    open: "VENTIL OFFEN",
    closed: "VENTIL ZU",
    boilerBox: "WARMWASSER",
    underfloor: "FUSSBODENHEIZUNG",
    running: "LÄUFT",
    waitingHeat: "WARTET AUF WÄRME",
    residual: "ZIRKULIERT · Kesselwärme",
    off: "AUS",
    limit: "Limit 70 °C",
    relayBoiler: "Heizkessel",
    relayTank: "Warmwasserspeicher",
    active: "AKTIV",
    inactive: "INAKTIV",
    notSet: "nicht gesetzt",
    demand: "Heizanforderung",
    yes: "JA",
    no: "NEIN",
    target: "Ziel",
    turbo: "TURBO WARMWASSERSPEICHER",
    turboOn: "AKTIV · zum Ausschalten tippen",
    turboOff: "INAKTIV · zum Einschalten tippen",
    noTurbo: "Wähle die Turbo-Taste in den Karteneinstellungen",
    oil: {"title":"Öl · Kosten (Schätzung)","today":"Heute","month":"Dieser Monat","avg":"Durchschnittspreis","stock":"Im Tank ≈","nozzle":"Düse (GPH)","lph":"= {x} L/Stunde","buyL":"Neuer Kauf · Liter","buyP":"Kaufpreis (€/L)","btn":"KAUF BUCHEN","ask":"Kauf buchen: {l} Liter zu {p} €/L?","est":"Schätzung"},
    sch: {"title":"Temperaturprogramm","on":"AN","off":"AUS","m7":"7 TAGE","m52":"5 + 2","zones":"Zeitfenster","wd":"Montag–Freitag","we":"Wochenende","now":"Jetzt","from":"seit","next":"Nächste"},
    chart: {"title":"Kompensationsdiagramm","h6":"6 STD","h24":"24 STD","d7":"7 TAGE","t":"Kurvenziel","s":"Vorlauftemperatur","r":"Innen","o":"Außen","nodata":"Keine Verlaufsdaten"},
    side: {"comp": "Kompensation", "cr": "Heizkörper", "cu": "Fußbodenheizung", "water": "Wasser jetzt", "noheat": "keine Heizung", "base": "Basis", "slope": "Steilheit", "shift": "Verschiebung", "min": "Minimum", "max": "Maximum", "cut": "Abschaltung", "hbase": "Wassertemperatur bei 0 °C Außentemperatur", "hslope": "°C Wasser pro 1 °C kälter draußen", "hshift": "°C Wasser pro 1 °C, die der Thermostat über 21 °C liegt", "hmin": "Beim Heizen nie weniger als dies", "hmax": "Nie mehr als dies", "hcut": "Ab dieser Außentemperatur wird nicht geheizt", "weather": "WETTER", "hum": "Feuchte", "wind": "Wind", "pres": "Druck", "outs": "Außen", "off": "Rücklauf-Abstand", "stop": "Aus bei Rücklauf", "supn": "Vorlauf jetzt", "retn": "Rücklauf jetzt", "hoff": "Der Kessel schaltet ab, wenn der Rücklauf (Ziel minus dieser Wert) erreicht. 0 = wenn der Rücklauf das Ziel erreicht"},
    askOff: "Warmwasser-Turbo ausschalten?",
    askOn: "Warmwasser-Turbo einschalten?",
    cardName: "Heizkessel-Flusskarte",
    cardDesc: "Heizkessel, Warmwasserspeicher, Heizkörper, Fußbodenheizung, 3-Wege-Ventile und Turbo mit Bestätigung",
    wx: {
      "sunny": "SONNIG",
      "clear-night": "KLARE NACHT",
      "partlycloudy": "TEILS WOLKIG",
      "cloudy": "BEWÖLKT",
      "rainy": "REGEN",
      "pouring": "STARKREGEN",
      "snowy": "SCHNEE",
      "snowy-rainy": "SCHNEEREGEN",
      "fog": "NEBEL",
      "hail": "HAGEL",
      "lightning": "GEWITTER",
      "lightning-rainy": "GEWITTER MIT REGEN",
      "windy": "WINDIG",
      "windy-variant": "WINDIG UND BEWÖLKT",
      "exceptional": "AUSNAHME",
    },
  },
};

const LFC_LABELS = {
  el: {
    name: "Τίτλος",
    outdoor_temp: "Εξωτερική θερμοκρασία (sensor)",
    supply_temp: "Εξαγωγή λέβητα - παροχή (sensor)",
    return_temp: "Εισαγωγή λέβητα - επιστροφή (sensor)",
    boiler_temp: "Θερμοκρασία σώματος λέβητα (sensor, προαιρετικό)",
    climate_entity: "Θερμοστάτης δωματίου (climate) - για τα κουμπιά − / +",
    target_temp: "Στόχος αντιστάθμισης (sensor, προαιρετικό)",
    burner_entity: "Αισθητήρας καύσης / καπνοδόχου (προαιρετικό - αλλιώς η καύση είναι ενδεικτική, από τις εντολές)",
    burner_on_above: "Αν ο αισθητήρας δίνει αριθμό (θερμοκρασία, ισχύ): καίει πάνω από (στη μονάδα του αισθητήρα)",
    underfloor_entity: "Κουμπί ΕΝΔΟΔΑΠΕΔΙΑ - τρίοδος (input_boolean, προαιρετικό)",
    circulator_entity: "Κυκλοφορητής (switch, προαιρετικό)",
    demand_entity: "Ζήτηση θέρμανσης (binary_sensor)",
    relay6: "Ρελέ λέβητα (switch)",
    relay7: "Ρελέ Turbo θερμοσίφωνα (switch)",
    turbo_entity: "Κουμπί Turbo (input_boolean ή switch)",
    confirm_turbo: "Ερώτηση πριν αλλάξει το Turbo",
    has_radiators: "Έχω σώματα",
    has_boiler: "Έχω θερμοσίφωνα (boiler)",
    has_underfloor: "Έχω ενδοδάπεδια",
    has_triodos: "Εμφάνιση τριόδου 1 (σώματα / boiler)",
    has_triodos_uf: "Εμφάνιση τριόδου 2 (ενδοδάπεδια)",
    underfloor_max_temp: "Μέγιστη θερμοκρασία νερού για ενδοδάπεδια (°C)",
    show_oil: "Πάνελ πετρελαίου (κόστος)",
    show_schedule: "Πάνελ προγράμματος ωρών (θέλει τους βοηθούς)",
    show_chart: "Διάγραμμα θερμοκρασιών (24ωρο, 7 ημέρες)",
    chart_room_entity: "Εσωτερικός αισθητήρας για το διάγραμμα (προαιρετικό, αλλιώς από τον θερμοστάτη)",
    fit_height: "Μεγάλη οθόνη: να χωράει ολόκληρη στο ύψος (χωρίς μπάρα στο πλάι)",
    show_oil_litres: "Πετρέλαιο: να δείχνει τα λίτρα στο ντεπόζιτο (εκτίμηση)",
    circulator_on_temp: "Κυκλοφορητής: ανάβει από (°C) - όπως ο δικός σου (μόνο για το σχέδιο)",
    warn_minutes: "Προειδοποίηση εκκίνησης μετά από (λεπτά 1-5, 0 = κλειστή)",
    triodos_entity: "Τρίοδος 1 - αισθητήρας/διακόπτης (προαιρετικό: on = σώματα, off = boiler)",
    triodos_uf_entity: "Τρίοδος 2 - αισθητήρας/διακόπτης (προαιρετικό: on = ενδοδάπεδια)",
    neon_text: "Όνομα στο neon (για να μην φαίνεται, κλείσε τον διακόπτη παρακάτω)",
    weather_entity: "Καιρός (weather, προαιρετικό - αλλιώς αυτόματα ο καιρός της περιοχής σου)",
    show_weather: "Εμφάνιση καιρού",
    show_neon_text: "Εμφάνιση ονόματος (neon) - κλείστο για να μην γράφει τίποτα",
    show_compensation: "Πίνακας αντιστάθμισης (θέλει τους βοηθούς)",
  },
  en: {
    name: "Title",
    outdoor_temp: "Outdoor temperature (sensor)",
    supply_temp: "Boiler supply / outlet temperature (sensor)",
    return_temp: "Boiler return / inlet temperature (sensor)",
    boiler_temp: "Boiler body temperature (sensor, optional)",
    climate_entity: "Room thermostat (climate) - for the − / + buttons",
    target_temp: "Compensation target (sensor, optional)",
    burner_entity: "Burner / flue sensor (optional - otherwise burning is only indicative, from the commands)",
    burner_on_above: "If the sensor gives a number (temperature, power): burning above (in the unit of the sensor)",
    underfloor_entity: "UNDERFLOOR button - valve (input_boolean, optional)",
    circulator_entity: "Circulator pump (switch, optional)",
    demand_entity: "Heating demand (binary_sensor)",
    relay6: "Boiler relay (switch)",
    relay7: "Hot water Turbo relay (switch)",
    turbo_entity: "Turbo button (input_boolean or switch)",
    confirm_turbo: "Ask before changing Turbo",
    has_radiators: "I have radiators",
    has_boiler: "I have a hot water tank",
    has_underfloor: "I have underfloor heating",
    has_triodos: "Show 3-way valve 1 (radiators / hot water)",
    has_triodos_uf: "Show 3-way valve 2 (underfloor)",
    underfloor_max_temp: "Max water temperature for underfloor (°C)",
    show_oil: "Oil panel (cost)",
    show_schedule: "Time schedule panel (needs the helpers)",
    show_chart: "Temperature chart (6h / 24h / 7 days)",
    chart_room_entity: "Indoor sensor for the chart (optional, otherwise from the thermostat)",
    fit_height: "Wide screen: fit the whole card in the window height (no side scrollbar)",
    show_oil_litres: "Oil: also show the litres left",
    circulator_on_temp: "Circulator starts at (°C) - same as yours (drawing only)",
    warn_minutes: "Start-up warning after (minutes 1-5, 0 = off)",
    triodos_entity: "3-way valve 1 sensor/switch (optional: on = radiators, off = boiler)",
    triodos_uf_entity: "3-way valve 2 sensor/switch (optional: on = underfloor)",
    neon_text: "Neon text / your name (to hide it, turn off the switch below)",
    weather_entity: "Weather (weather entity, optional - otherwise automatic for your location)",
    show_weather: "Show the weather",
    show_neon_text: "Show the neon name (turn off to show nothing)",
    show_compensation: "Compensation panel (needs the helpers)",
  },
  de: {
    name: "Titel",
    outdoor_temp: "Außentemperatur (Sensor)",
    supply_temp: "Kessel Vorlauf (Sensor)",
    return_temp: "Kessel Rücklauf (Sensor)",
    boiler_temp: "Kesselkörper-Temperatur (Sensor, optional)",
    climate_entity: "Raumthermostat (climate) - für die Tasten − / +",
    target_temp: "Kompensations-Zielwert (Sensor, optional)",
    burner_entity: "Brenner-/Abgassensor (optional - sonst nur Anzeige anhand der Befehle)",
    burner_on_above: "Wenn der Sensor eine Zahl liefert (Temperatur, Leistung): Brenner läuft über (in der Einheit des Sensors)",
    underfloor_entity: "Taste FUSSBODENHEIZUNG - Ventil (input_boolean, optional)",
    circulator_entity: "Umwälzpumpe (switch, optional)",
    demand_entity: "Heizanforderung (binary_sensor)",
    relay6: "Kessel-Relais (switch)",
    relay7: "Warmwasser-Turbo-Relais (switch)",
    turbo_entity: "Turbo-Taste (input_boolean oder switch)",
    confirm_turbo: "Vor Änderung des Turbo nachfragen",
    has_radiators: "Ich habe Heizkörper",
    has_boiler: "Ich habe einen Warmwasserspeicher",
    has_underfloor: "Ich habe Fußbodenheizung",
    has_triodos: "3-Wege-Ventil 1 anzeigen (Heizkörper / Warmwasser)",
    has_triodos_uf: "3-Wege-Ventil 2 anzeigen (Fußbodenheizung)",
    underfloor_max_temp: "Max. Wassertemperatur für Fußbodenheizung (°C)",
    show_oil: "Ölpanel (Kosten)",
    show_schedule: "Zeitprogramm-Panel (benötigt die Helfer)",
    show_chart: "Temperaturdiagramm (6 Std / 24 Std / 7 Tage)",
    chart_room_entity: "Innensensor für das Diagramm (optional, sonst vom Thermostat)",
    fit_height: "Breiter Bildschirm: ganze Karte in die Fensterhöhe einpassen (ohne Scrollbalken)",
    show_oil_litres: "Öl: auch die Restmenge in Litern zeigen",
    circulator_on_temp: "Umwälzpumpe startet ab (°C) - wie bei dir (nur Zeichnung)",
    warn_minutes: "Startwarnung nach (Minuten 1-5, 0 = aus)",
    triodos_entity: "3-Wege-Ventil 1 Sensor/Schalter (optional: an = Heizkörper, aus = Speicher)",
    triodos_uf_entity: "3-Wege-Ventil 2 Sensor/Schalter (optional: an = Fußboden)",
    neon_text: "Neon-Text / dein Name (zum Ausblenden den Schalter darunter ausschalten)",
    weather_entity: "Wetter (weather-Entität, optional - sonst automatisch für deinen Standort)",
    show_weather: "Wetter anzeigen",
    show_neon_text: "Neon-Name anzeigen (aus = nichts anzeigen)",
    show_compensation: "Kompensations-Panel (benötigt die Helfer)",
  },
};

// Η γλώσσα ακολουθεί αυτόματα το Home Assistant (el / de / en, αλλιώς en)
function lfcLang(hass) {
  let h = hass;
  if (!h) {
    const ha = document.querySelector("home-assistant");
    h = ha && ha.hass;
  }
  const raw = (h && ((h.locale && h.locale.language) || h.language)) || document.documentElement.lang || navigator.language || "en";
  const l = String(raw).slice(0, 2).toLowerCase();
  return LFC_TR[l] ? l : "en";
}


// ---------- Καιρός: κινούμενο εικονίδιο (64x64) ----------
function lfcWxIcon(k, night) {
  const CL = "#c9d1da", CM = "#98a3af", CD = "#6e7883", ST = "#0b0d10";
  const cloud = (x, y, sc, fill, cls, delay) =>
    `<g transform="translate(${x} ${y}) scale(${sc})"><g${cls ? ` class="${cls}"` : ""}${delay ? ` style="animation-delay:${delay}s"` : ""}><path d="M10 30 A9 9 0 0 1 12 12 A13 13 0 0 1 37 8 A10 10 0 0 1 46 30 Z" fill="${fill}" stroke="${ST}" stroke-width="1.6" stroke-linejoin="round"/></g></g>`;
  const sun = (cx, cy, r) => {
    let rs = "";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      rs += `<line x1="${(cx + Math.cos(a) * (r + 3)).toFixed(1)}" y1="${(cy + Math.sin(a) * (r + 3)).toFixed(1)}" x2="${(cx + Math.cos(a) * (r + 7)).toFixed(1)}" y2="${(cy + Math.sin(a) * (r + 7)).toFixed(1)}" stroke="#ffc233" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="${r + 11}" fill="url(#gGlowY)" class="glow"/><g class="wx-spin">${rs}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gSun)"/>`;
  };
  const moon = (cx, cy, r) =>
    `<g class="wx-bob"><circle cx="${cx}" cy="${cy}" r="${r + 10}" fill="url(#gGlowM)" class="glow"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#f1e7b6"/><circle cx="${cx + r * 0.5}" cy="${cy - r * 0.35}" r="${r * 0.88}" fill="#14171b"/></g>`;
  const stars = [[8, 10], [54, 12], [48, 52], [9, 46], [30, 6], [57, 32]]
    .map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#fff" class="wx-tw" style="animation-delay:${(i * 0.37).toFixed(2)}s"/>`)
    .join("") + `<line x1="54" y1="6" x2="46" y2="11" stroke="#fff" stroke-width="2" stroke-linecap="round" class="wx-shoot"/>`;
  const drops = (xs, fast) =>
    xs.map((x, i) => `<line x1="${x}" y1="36" x2="${x - 1.5}" y2="42" stroke="#4fb3ff" stroke-width="2.4" stroke-linecap="round" class="wx-drop${fast ? " fast" : ""}" style="animation-delay:${(i * 0.17).toFixed(2)}s"/>`).join("");
  const snow = (xs) =>
    xs.map((x, i) => `<circle cx="${x}" cy="36" r="2.2" fill="#fff" class="wx-snow" style="animation-delay:${(i * 0.6).toFixed(2)}s"/>`).join("");
  const hail = (xs) =>
    xs.map((x, i) => `<circle cx="${x}" cy="36" r="2.4" fill="#cfe8ff" stroke="#7fb8e8" stroke-width=".8" class="wx-drop fast" style="animation-delay:${(i * 0.19).toFixed(2)}s"/>`).join("");
  const bolt = `<path class="wx-flash" d="M31 31 L22 47 L30 47 L26 61 L42 41 L33 41 L38 31 Z" fill="#ffd23a" stroke="#7a5a00" stroke-width="1" stroke-linejoin="round"/>`;
  const wind = (ds, y0) =>
    ds.map((d, i) => `<path d="${d}" fill="none" stroke="#9fb3c8" stroke-width="3.2" stroke-linecap="round" class="wx-wind" style="animation-delay:${(i * 0.5).toFixed(2)}s" transform="translate(0 ${y0})"/>`).join("");

  let g = "";
  switch (k) {
    case "sunny": g = night ? moon(30, 32, 15) + stars : sun(32, 32, 12); break;
    case "clear-night": g = moon(30, 32, 15) + stars; break;
    case "partlycloudy": g = (night ? moon(22, 22, 11) : sun(22, 22, 9)) + cloud(6, 24, 0.95, CL, "wx-drift"); break;
    case "cloudy": g = cloud(-2, 8, 0.8, CM, "wx-drift r", 0) + cloud(8, 22, 0.95, CL, "wx-drift"); break;
    case "rainy": g = cloud(7, 4, 0.95, CM) + drops([20, 30, 40], false); break;
    case "pouring": g = cloud(7, 4, 0.95, CD) + drops([14, 22, 30, 38, 46], true); break;
    case "snowy": g = cloud(7, 4, 0.95, CM) + snow([17, 27, 37, 46]); break;
    case "snowy-rainy": g = cloud(7, 4, 0.95, CM) + drops([18, 42], false) + snow([28, 36]); break;
    case "hail": g = cloud(7, 4, 0.95, CM) + hail([17, 27, 37, 46]); break;
    case "lightning": g = cloud(7, 2, 0.95, CD) + bolt; break;
    case "lightning-rainy": g = cloud(7, 2, 0.95, CD) + bolt + drops([16, 47], true); break;
    case "fog":
      g = cloud(7, 0, 0.9, CM) +
        [[8, 52, 38], [14, 38, 44], [6, 46, 50], [18, 40, 56]]
          .map((l, i) => `<line x1="${l[0]}" y1="${l[2] - 0}" x2="${l[1] + l[0]}" y2="${l[2]}" stroke="#b9c3cd" stroke-width="3" stroke-linecap="round" class="wx-fog" style="animation-delay:${(i * 0.7).toFixed(1)}s"/>`).join("");
      break;
    case "windy": g = wind(["M6 18 H40 a6 6 0 1 0 -6 -6", "M10 32 H50 a6 6 0 1 1 -6 6", "M6 46 H34 a5 5 0 1 1 -5 5"], 0); break;
    case "windy-variant": g = cloud(7, 0, 0.9, CD, "wx-drift") + wind(["M6 36 H40 a5 5 0 1 0 -5 -5", "M10 50 H50 a5 5 0 1 1 -5 5"], 0); break;
    case "exceptional":
      g = `<path d="M32 8 L58 54 L6 54 Z" fill="#ff8a5c" stroke="${ST}" stroke-width="2" stroke-linejoin="round" class="wx-tw"/><rect x="30" y="24" width="4" height="16" rx="2" fill="#1a0d06"/><circle cx="32" cy="46" r="2.4" fill="#1a0d06"/>`;
      break;
    default: g = "";
  }
  return g;
}

// Ασφάλεια: κάθε κείμενο που έρχεται από τις ρυθμίσεις περνά από εδώ πριν μπει στο σχέδιο
const lfcEsc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

// ---------- Στυλ «γυαλί» (theme: glass) και δωμάτια ----------
const LFC_PT = {
  el: { away: "🏖 ΛΕΙΠΩ", awayB: "🏖 ΛΕΙΠΩ", dAbbr: "ημ.", lowOil: "Λίγο πετρέλαιο: {x} L", sGone: "δεν βρέθηκε: {x}", sUnav: "μη διαθέσιμο: {x}", sStale: "{x} δεν στέλνει {m} λεπτά", copy: "Αντιγραφή από", tap: "πάτα για ρύθμιση", target: "ΣΤΟΧΟΣ", heating: "🔥 Θερμαίνει", idle: "Σε αδράνεια", roomNow: "Δωμάτιο τώρα", apply: "ΕΦΑΡΜΟΓΗ", cancel: "ΑΚΥΡΟ", rooms: "ΔΩΜΑΤΙΑ", night: "🌙 Βράδυ", comfort: "🏠 Άνεση", warm: "☀️ Ζέστη", next: "Επόμενο", room: "δωμάτιο", reset: "ΜΗΔΕΝΙΣΜΟΣ", resetAsk: "Να μηδενιστούν ΟΛΑ τα δεδομένα πετρελαίου (σήμερα, μήνας, μέση τιμή, λίτρα στο ντεπόζιτο);\n\nΟ μπεκ δεν αλλάζει. Μετά καταχωρείς ξανά την αγορά σου από την αρχή.", close: "ΚΛΕΙΣΙΜΟ", day: "ΩΡΑ", tmp: "ΘΕΡΜ.", zon: "Ζώνες", curve: "Καμπύλη με τις νέες τιμές", glass: "Γυαλί (σκούρο πορτοκαλί)" },
  en: { away: "🏖 AWAY", awayB: "🏖 AWAY", dAbbr: "d", lowOil: "Low heating oil: {x} L", sGone: "not found: {x}", sUnav: "unavailable: {x}", sStale: "{x} silent for {m} min", copy: "Copy from", tap: "tap to adjust", target: "TARGET", heating: "🔥 Heating", idle: "Idle", roomNow: "Room now", apply: "APPLY", cancel: "CANCEL", rooms: "ROOMS", night: "🌙 Night", comfort: "🏠 Comfort", warm: "☀️ Warm", next: "Next", room: "room", reset: "RESET", resetAsk: "Reset ALL oil data (today, month, average price, litres in the tank)?\n\nThe nozzle stays as it is. Then log your purchase again from the start.", close: "CLOSE", day: "TIME", tmp: "TEMP", zon: "Zones", curve: "Curve with the new values", classic: "Classic", glass: "Glass (dark orange)" },
  de: { away: "🏖 ABWESEND", awayB: "🏖 ABWESEND", dAbbr: "T", lowOil: "Wenig Heizöl: {x} L", sGone: "nicht gefunden: {x}", sUnav: "nicht verfügbar: {x}", sStale: "{x} sendet seit {m} Min. nichts", copy: "Kopieren von", tap: "zum Einstellen tippen", target: "ZIEL", heating: "🔥 Heizt", idle: "Bereit", roomNow: "Raum jetzt", apply: "ÜBERNEHMEN", cancel: "ABBRECHEN", rooms: "RÄUME", night: "🌙 Nacht", comfort: "🏠 Komfort", warm: "☀️ Warm", next: "Nächste", room: "Raum", reset: "ZURÜCKSETZEN", resetAsk: "ALLE Öl-Daten zurücksetzen (heute, Monat, Durchschnittspreis, Liter im Tank)?\n\nDie Düse bleibt. Danach den Kauf neu eintragen.", close: "SCHLIESSEN", day: "ZEIT", tmp: "TEMP", zon: "Zonen", curve: "Kurve mit den neuen Werten", classic: "Klassisch", glass: "Glas (dunkles Orange)" },
};
const LFC_ROOM_LBL = {
  el: { group: "Δωμάτιο", name: "Όνομα", temp: "Θερμοκρασία (sensor)", humidity: "Υγρασία (sensor, προαιρετικό)", battery: "Μπαταρία αισθητήρα (sensor, προαιρετικό)", trv: "Κεφαλή καλοριφέρ (climate, προαιρετικό)" },
  en: { group: "Room", name: "Name", temp: "Temperature (sensor)", humidity: "Humidity (sensor, optional)", battery: "Sensor battery (sensor, optional)", trv: "Radiator valve (climate, optional)" },
  de: { group: "Raum", name: "Name", temp: "Temperatur (Sensor)", humidity: "Feuchte (Sensor, optional)", battery: "Sensor-Batterie (Sensor, optional)", trv: "Heizkörperventil (climate, optional)" },
};
const lfcRoomCol = (t) => (t === null ? "#8b949e" : t < 19.5 ? "#38b6ff" : t < 22.5 ? "#ffb347" : "#ff5a3a");
// Αλλάζει τα χρώματα του κλασικού στυλ σε «γυαλί» σκούρο πορτοκαλί (μόνο ό,τι είναι γραφικά του πλαισίου)
function lfcGlass(str) {
  const R = [
    ['fill="#0e1114"', 'fill="rgba(255,255,255,.07)"'],
    ['fill="#171a1f"', 'fill="rgba(255,255,255,.06)"'],
    ['fill="#14181d"', 'fill="rgba(255,255,255,.07)"'],
    ['fill="#14171b"', 'fill="rgba(0,0,0,.28)"'],
    ['fill="#0d1013"', 'fill="rgba(0,0,0,.30)"'],
    ['stroke="#3a4048"', 'stroke="rgba(255,200,150,.30)"'],
    ['stroke="#2c323a"', 'stroke="rgba(255,200,150,.18)"'],
    ['fill="#13281d"', 'fill="rgba(255,122,26,.34)"'],
    ['stroke="#38d27a"', 'stroke="#ff9d42"'],
    ['fill="#38d27a"', 'fill="#ff9d42"'],
    ['fill="#23282e" stroke="#4a5059"', 'fill="rgba(255,255,255,.10)" stroke="rgba(255,170,100,.75)"'],
    ['fill="#e6edf3"', 'fill="#ffcf9f"'],
    ["fill:#7dffb0;font:700", "fill:#fff0de;font:700"],
    ["fill:#e6edf3", "fill:#ffe9d6"],
    ["fill:#9aa4af", "fill:#c9a68c"],
    ["fill:#aab4be", "fill:#e0c4ad"],
    ["fill:#7a8591", "fill:#b9917a"],
    ["fill:#c9d1d9", "fill:#e8c8ae"],
  ];
  let o = str;
  R.forEach((p) => { o = o.split(p[0]).join(p[1]); });
  return o;
}

// Αλλαγή τόνου χρώματος (accent) στο στυλ «γυαλί»: γυρίζει μόνο τα πορτοκαλί/ζεστά χρώματα του πλαισίου.
// Τα χρώματα με νόημα (φλόγα, καλοριφέρ, μπλε=κρύο, κόκκινο=ζεστό, πράσινο=εντάξει) μένουν ως έχουν.
const LFC_HUE = { orange: null, cyan: 190, purple: 275, gold: 46, green: 142, pink: 330 };
function lfcTone(str, accent) {
  const H = LFC_HUE[accent];
  if (H == null) return str;
  const d = H - 28;
  const rot = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let h = 0, sat = 0;
    if (mx !== mn) {
      const dd = mx - mn;
      sat = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
      h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
      h *= 60;
    }
    h = (h + d + 360) % 360;
    const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q;
    const f = (t) => { t = (t + 360) % 360 / 360; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
    const out = [f(h + 120), f(h), f(h - 120)].map((x) => Math.round(x * 255));
    return out;
  };
  const hex = ["ff9d42", "ffcf9f", "ffd2a6", "ff7a1a", "ffb36b", "fff0de", "ffe9d6", "fff1e0", "fff4e6", "fff3e4", "b9917a", "c9a68c", "e8c8ae", "e0c4ad", "7a5238", "ffc24d"];
  let o = str;
  hex.forEach((h) => {
    const rg = new RegExp("#" + h, "gi");
    const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    const n = rot(v[0], v[1], v[2]);
    o = o.replace(rg, "#" + n.map((x) => x.toString(16).padStart(2, "0")).join(""));
  });
  o = o.replace(/rgba\((255,\s?122,\s?26|255,\s?200,\s?150|255,\s?170,\s?100|194,\s?56,\s?10|60,\s?34,\s?22|22,\s?12,\s?8|20,\s?10,\s?6|5,\s?2,\s?2|7,\s?4,\s?10),/g, (m, c) => { const a = c.split(",").map((x) => parseInt(x, 10)); const n = rot(a[0], a[1], a[2]); return "rgba(" + n.join(",") + ","; });
  return o;
}

const LFC_POPCSS = `
        *{box-sizing:border-box}
        .ov{position:absolute;inset:0;background:rgba(5,2,2,.62);display:flex;align-items:center;justify-content:center;font-family:'Segoe UI',Roboto,sans-serif;color:#ffe9d6;overflow:auto;padding:12px}
        .win{position:relative;width:min(760px,96vw);border-radius:26px;padding:26px 28px;background:radial-gradient(500px 300px at 20% 0%,rgba(255,122,26,.28),transparent 70%),linear-gradient(135deg,rgba(60,34,22,.96),rgba(22,12,8,.97));border:1px solid rgba(255,170,100,.45);box-shadow:0 0 60px rgba(255,122,26,.32),0 30px 80px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.2)}
        .hd{display:flex;justify-content:space-between;align-items:center}
        .hd b{font-size:26px;font-weight:700;color:#ffd2a6;letter-spacing:.5px}
        .x{font-size:28px;color:#b9917a;cursor:pointer;padding:0 6px;line-height:1}
        .body{display:flex;gap:34px;margin-top:14px;align-items:center}
        .bar{position:relative;flex:none;width:150px;height:440px}
        .track{position:absolute;left:40px;top:0;bottom:0;width:62px;border-radius:31px;background:rgba(255,255,255,.07);border:2px solid rgba(255,200,150,.4);touch-action:none;cursor:pointer}
        .fill{position:absolute;left:5px;right:5px;bottom:5px;border-radius:26px;background:linear-gradient(0deg,#ff3b00,#ffc24d);box-shadow:0 0 22px rgba(255,122,26,.6)}
        .knob{position:absolute;left:50%;width:46px;height:46px;margin-left:-23px;margin-bottom:-23px;border-radius:50%;background:#fff4e6;border:6px solid #ff7a1a;box-shadow:0 0 18px rgba(255,122,26,.9)}
        .tk{position:absolute;left:112px;font-size:12px;color:#b9917a;transform:translateY(50%);display:flex;align-items:center;gap:5px}
        .tk i{display:block;width:12px;height:2px;background:#7a5238}
        .rmk{position:absolute;left:-8px;font-size:11px;color:#38b6ff;transform:translateY(50%);white-space:nowrap}
        .main{flex:1;text-align:center;min-width:0}
        .lbl{font-size:12px;letter-spacing:3px;color:#b9917a}
        .tv{font:700 96px 'DejaVu Sans Mono','Courier New',monospace;color:#fff3e4;text-shadow:0 0 36px rgba(255,122,26,.8);line-height:1.1}
        .st{font-size:18px;color:#ff9d42;min-height:24px}
        .rn{font-size:16px;color:#b9917a;margin-top:2px}.rn b{color:#ffcf9f}
        .pmr{display:flex;justify-content:center;gap:28px;margin:16px 0 4px}
        .pm{width:60px;height:60px;border-radius:50%;border:2px solid rgba(255,170,100,.75);background:rgba(255,255,255,.08);color:#ffcf9f;font-size:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 18px rgba(255,122,26,.35);user-select:none}
        .pm:active{background:rgba(255,122,26,.35)}
        .chips{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:14px}
        .chip{border-radius:12px;padding:9px 14px;font-size:15px;color:#e8c8ae;border:1px solid rgba(255,200,150,.25);background:rgba(255,255,255,.06);cursor:pointer}
        .chip.a{background:rgba(255,122,26,.38);border-color:rgba(255,170,100,.85);color:#fff}
        .nx{margin-top:14px;font-size:14px;color:#e8c8ae;border:1px solid rgba(255,200,150,.2);background:rgba(255,255,255,.05);border-radius:14px;padding:9px 12px}
        .rl{margin-top:14px;display:flex;flex-direction:column;gap:6px;text-align:left}
        .rr{display:flex;align-items:center;gap:10px;padding:7px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid color-mix(in srgb,var(--rc) 45%,transparent)}
        .rr .dt{width:11px;height:11px;border-radius:50%;background:var(--rc);box-shadow:0 0 9px var(--rc)}
        .rr .nm{flex:1;font-size:15px;color:#e8c8ae;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .rr .hu{font-size:12px;color:#b9917a}.rr .tt{font:700 19px 'Courier New',monospace;color:var(--rc);min-width:68px;text-align:right}
        .rr .bt{font-size:12px;color:#37e08a;min-width:58px;text-align:right}.rr .bt.low{color:#ff4d3a}
        .act{display:flex;justify-content:center;gap:14px;margin-top:18px}
        .bn{border-radius:14px;padding:13px 28px;font-size:16px;font-weight:700;letter-spacing:1px;cursor:pointer}
        .cn{background:rgba(255,255,255,.08);border:1px solid rgba(255,200,150,.3);color:#e8c8ae}
        .ok{background:linear-gradient(135deg,#ff9d42,#ff6a00);color:#1a0a02;box-shadow:0 0 24px rgba(255,122,26,.6)}
        @media (max-width:640px){.body{flex-direction:column}.bar{height:300px}.tv{font-size:72px}}
      
        .fh{font-size:13px;color:#b9917a;margin:6px 0 0}
        .fr{display:flex;align-items:center;gap:12px;padding:9px 14px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,200,150,.2);margin-top:8px}
        .fr .fl{flex:1;font-size:16px;color:#e8c8ae;min-width:0}
        .fr .fl small{display:block;font-size:11px;color:#b9917a;margin-top:2px}
        .fr .fv{font:700 24px 'DejaVu Sans Mono','Courier New',monospace;color:#fff3e4;width:118px;min-width:118px;flex:none;text-align:center;white-space:nowrap}
        .fr .fv.ch{color:#ffc24d}
        .fr .pm{width:48px;height:48px;font-size:28px;flex:none}
        .fr.dis{opacity:.35;pointer-events:none}
        .tabs{display:flex;gap:10px;margin-top:12px}.tabs .chip{flex:1;text-align:center}
        .zr{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,200,150,.2);margin-top:8px}
        .zr .zn{width:22px;font-size:15px;color:#b9917a;text-align:center}
        .zr .zg{flex:1;display:flex;align-items:center;justify-content:center;gap:8px}
        .zr .pm{width:44px;height:44px;font-size:26px;flex:none}
        .zr .fv{font:700 22px 'DejaVu Sans Mono','Courier New',monospace;color:#fff3e4;min-width:70px;text-align:center}
        .zr .fv.ch{color:#ffc24d}
        .zr.dis{opacity:.35;pointer-events:none}
        .fsv{display:block;width:100%;margin-top:12px}
        @media (max-width:640px){.ov{padding:6px}.win{padding:16px 12px!important}.zr{flex-wrap:nowrap;gap:4px;padding:6px 6px}.zr .zn{width:14px;font-size:13px}.zr .zg{flex:1 1 0;min-width:0;gap:3px}.zr .pm{width:34px;height:34px;font-size:22px}.zr .fv{font-size:17px;min-width:0;flex:1}.fr .pm{width:40px;height:40px;font-size:24px}.fr .fv{width:96px;min-width:96px;font-size:19px}.fr{gap:6px}.fr .fl{font-size:15px}}
`;

// ---------- v1.2.0: νέα κείμενα (el / en / de) ----------
const LFC_V12 = {
  el: {
    lab: {
      cycles_per_hour: "Ειδοποίηση: πάνω από N αναμμένα την ώρα (0 = όχι)",
      box_boiler: "Κουτί θερμοκρασίας: λέβητας (αισθητήρας)",
      box_radiators: "Κουτί θερμοκρασίας: σώματα (αισθητήρας)",
      box_floor: "Κουτί θερμοκρασίας: ενδοδάπεδα (αισθητήρας)",
      flue_entity: "Κουτί καυσαερίων (αισθητήρας θερμοκρασίας)",
      burner_hours_entity: "Αισθητήρας ωρών καυστήρα (για τη σύγκριση σεζόν)",
      degree_day_base: "Βαθμοημέρες: βάση °C (προεπιλογή 18)",
      christmas: "Χριστουγεννιάτικο θέμα (φαίνεται μόνο 1 Δεκ - 6 Ιαν)",
      weather_effects: "Εφέ καιρού στην κάρτα (βροχή, χιόνι, συννεφιά…)",
      weather_effects_test: "Δοκιμή καιρού (μόνο για να τα δεις)",
      oil_days_window: "Πετρέλαιο: ημέρες για τον μέσο όρο χρήσης (0 = από τον μήνα)",
      burner_max_hours: "Ειδοποίηση: καυστήρας συνεχώς αναμμένος πάνω από N ώρες (0 = όχι)",
      night_dim: "Νυχτερινό θέμα (η κάρτα σκουραίνει το βράδυ)",
      night_dim_level: "Νυχτερινό θέμα: φωτεινότητα % (40 έως 95)",
    },
    help: {
      has_radiators: "Αν έχεις σώματα: φαίνονται τα σώματα και το κουμπί τους. Θέλουν: θερμοστάτη (climate) και αισθητήρες εξαγωγής/εισαγωγής.",
      has_boiler: "Αν έχεις μπόιλερ (ζεστό νερό): φαίνεται το μπόιλερ και το Turbo. Θέλει ρελέ για το Turbo.",
      has_underfloor: "Αν έχεις ενδοδάπεδα: φαίνονται τα ενδοδάπεδα. ΠΡΟΣΟΧΗ: θέλουν τρίοδη βάνα ανάμιξης.",
      show_compensation: "Πάνελ αντιστάθμισης (καμπύλη νερού ανάλογα με τον καιρό). Θέλει ρελέ 6 και τα βοηθητικά του examples.",
      show_oil: "Πάνελ κόστους πετρελαίου. Θέλει τα βοηθητικά hestia_oil_* (examples/6-oil-cost.yaml).",
      show_schedule: "Πάνελ προγράμματος ωρών. Θέλει τα βοηθητικά και την αυτοματοποίηση του examples/7.",
      show_chart: "Γράφημα θερμοκρασιών και κουμπί «📊 Μήνας». Χρησιμοποιεί το ιστορικό του HA.",
      cycles_per_hour: "Αν ο καυστήρας ανάψει πάνω από N φορές μέσα σε μία ώρα, βγαίνει κόκκινο μήνυμα. 0 = κλειστό. Προεπιλογή 5.",
      flue_entity: "Βάλε εδώ τον αισθητήρα καυσαερίων (π.χ. MAX31855). Χωρίς αισθητήρα, το κουτί δεν φαίνεται.",
      burner_hours_entity: "Προαιρετικό. Αισθητήρας που μετράει συνολικές ώρες καυστήρα (sensor.hestia_burner_hours). Έτσι το «📈 Σύγκριση» κρατά στοιχεία χρόνια. Χωρίς αυτόν δείχνει μόνο τις τελευταίες ~35 ημέρες.",
      christmas: "Αν το ανοίξεις: φωτάκια και χιόνι που πέφτει, ΜΟΝΟ από 1 Δεκεμβρίου ως 6 Ιανουαρίου. Έξω από αυτές τις ημερομηνίες δεν φαίνεται τίποτα.",
      weather_effects: "Αν το ανοίξεις, η κάρτα αλλάζει με τον πραγματικό καιρό: σταγόνες όταν βρέχει, νιφάδες όταν χιονίζει, ελαφρύ σκούρο όταν έχει συννεφιά, ομίχλη, αστραπές. Με ήλιο μένει όπως είναι. Είναι διακριτικό και δεν κρύβει τα νούμερα. Παίρνει τον καιρό από το «Καιρός» (ομάδα 1) ή από τον καιρό της περιοχής σου.",
      oil_days_window: "Η κάρτα υπολογίζει πόσες ημέρες φτάνει το πετρέλαιο από την πραγματική χρήση των τελευταίων N ημερών (προεπιλογή 14) και δείχνει και πότε περίπου τελειώνει. 0 = παλιά εκτίμηση από τον μήνα. Θέλει ιστορικό καυστήρα και λίτρα στο ντεπόζιτο.",
      burner_max_hours: "Αν ο καυστήρας δουλεύει συνεχώς πάνω από N ώρες, βγαίνει κόκκινο μήνυμα στην κάρτα. 0 = κλειστό. Προεπιλογή 6. Για μήνυμα στο κινητό δες το αρχείο ειδοποιήσεων.",
      night_dim: "«Μετά τη δύση» = η κάρτα σκουραίνει όταν ο ήλιος (sun.sun) είναι κάτω από τον ορίζοντα, για να μη θαμπώνει το βράδυ. «Πάντα» είναι για δοκιμή.",
      night_dim_level: "Πόσο φωτεινή μένει η κάρτα όταν σκουραίνει. 70 = ελαφριά μείωση, 50 = πολύ σκοτεινή. Προεπιλογή 70.",
      weather_effects_test: "Διάλεξε έναν καιρό για να δεις πώς φαίνεται. «Αυτόματα» = ο πραγματικός καιρός. Μετά την δοκιμή γύρισέ το σε «Αυτόματα».",
    },
    title0: "🧭 0 · Τι έχεις στο σπίτι σου; (ξεκίνα από εδώ)",
    title6: "📊 6 · Επιπλέον κουτιά, καυσαέρια, μήνας",
    title7: "🎨 7 · Εμφάνιση και εφέ (στυλ, χρώμα, νέον, καιρός, Χριστούγεννα, νύχτα)",
    nightopt: {"off": "Κλειστό", "auto": "Μετά τη δύση του ήλιου", "on": "Πάντα (για δοκιμή)"},
    wxopt: {"auto": "Αυτόματα (πραγματικός καιρός)", "sunny": "Ήλιος", "cloudy": "Συννεφιά", "rainy": "Βροχή", "pouring": "Δυνατή βροχή", "snowy": "Χιόνι", "fog": "Ομίχλη", "lightning": "Καταιγίδα"},
    t: {
      month: "📊 Μήνας", cmp: "📈 Σύγκριση", cmpTitle: "Σύγκριση σεζόν",
      cmpThis: "ΑΥΤΗ Η ΣΕΖΟΝ", cmpPrev: "ΠΕΡΣΙΝΗ (ίδια περίοδος)", cmpDiff: "ΔΙΑΦΟΡΑ", cmpInThis: "ΕΣΩΤΕΡΙΚΗ μ.ο. ΑΥΤΗ", cmpInPrev: "ΕΣΩΤΕΡΙΚΗ μ.ο. ΠΕΡΣΙΝΗ",
      uL: "Λίτρα ανά βαθμοημέρα (μικρότερο = καλύτερο)", uH: "Ώρες καυστήρα ανά βαθμοημέρα (μικρότερο = καλύτερο)", monthsT: "Ανά μήνα (σεζόν Σεπτέμβριος – Αύγουστος)",
      scT: "Εξωτερική θερμοκρασία → κατανάλωση (κάθε τελεία = μία ημέρα)", scNote: "Οι ευθείες δείχνουν τη τάση. Όσο πιο χαμηλά η ευθεία, τόσο λιγότερο καίει ο λέβητας για την ίδια θερμοκρασία.",
      sThis: "Αυτή η σεζόν", sPrev: "Περσινή σεζόν", inL: "Εσωτερική",
      cmpNone: "Δεν υπάρχουν ακόμα στοιχεία καυστήρα.", cmpNoOut: "Χωρίς αισθητήρα εξωτερικής θερμοκρασίας δεν γίνεται σύγκριση.",
      cmpNoStat: "Τώρα φαίνονται μόνο οι τελευταίες ~35 ημέρες. Για να μένουν τα στοιχεία χρόνια, φτιάξε τον αισθητήρα ωρών καυστήρα (δες οδηγίες) και βάλ' τον στο «Αισθητήρας ωρών καυστήρα».",
      buys: "📜 Αγορές",
      cyc: "Ο καυστήρας άναψε {n} φορές την τελευταία ώρα (όριο {m}). Έλεγξε τον λέβητα.",
      boiler: "ΛΕΒΗΤΑΣ", rads: "ΣΩΜΑΤΑ", floor: "ΕΝΔΟΔΑΠΕΔΑ", flue: "ΚΑΥΣΑΕΡΙΑ",
      moTitle: "Ο μήνας", tabCur: "Αυτός ο μήνας", tabPrev: "Προηγούμενος", tabLast: "Πέρυσι",
      hours: "ΩΡΕΣ ΚΑΥΣΤΗΡΑ", ign: "ΑΝΑΜΜΕΝΑ", litres: "ΛΙΤΡΑ (εκτίμηση)", lpdd: "ΛΙΤΡΑ / ΒΑΘΜΟΗΜΕΡΑ", cost: "ΚΟΣΤΟΣ (εκτίμηση)", fAvg: "ΚΑΥΣΑΕΡΙΑ μ.ο.",
      chartL: "Λίτρα ανά ημέρα", chartH: "Ώρες καυστήρα ανά ημέρα", outL: "Εξωτερική °C", ddL: "Βαθμοημέρες", flueL: "Καυσαέρια °C (μ.ο. ημέρας)",
      loading: "Φόρτωση…", nodata: "Δεν υπάρχουν δεδομένα για αυτή την περίοδο.",
      partial: "Δεδομένα μόνο για {n} από {m} ημέρες. Το HA κρατά το ιστορικό λίγες μέρες (δες README: purge_keep_days).",
      noSrc: "Δεν βρέθηκε πηγή για τον καυστήρα (ρελέ 6 / ρελέ 7 / ζήτηση ή burner_entity).",
      close: "Κλείσιμο", buyTitle: "Ιστορικό αγορών πετρελαίου", date: "ΗΜ/ΝΙΑ", lit: "ΛΙΤΡΑ", price: "€/ΛΙΤΡΟ", sum: "ΣΥΝΟΛΟ €",
      season: "Αυτή η σεζόν", empty: "Καμία αγορά καταγραμμένη ακόμα. Θα φαίνονται όσες καταχωρίσεις γίνουν από τώρα με το πράσινο κουμπί.",
      buyNote: "Κρατιούνται οι τελευταίες ~15 αγορές.",
      daysLeft: "το πετρέλαιο φτάνει έως {d}",
      contRun: "Ο καυστήρας δουλεύει συνεχώς {h} ώρες (όριο {m} ώρες). Έλεγξε τον λέβητα.",
      priceT: "Τιμή ανά λίτρο στις αγορές", priceAvg: "μέση τιμή",
      trvTitle: "Κεφαλή καλοριφέρ", trvNow: "ΚΕΦΑΛΗ", trvRoom: "ΔΩΜΑΤΙΟ", trvOpen: "ΟΡΙΟ ΑΝΟΙΓΜΑΤΟΣ", trvClose: "ΟΡΙΟ ΚΛΕΙΣΙΜΑΤΟΣ", trvWin: "ΠΑΡΑΘΥΡΟ", trvWinOn: "Ανοιχτό", trvWinOff: "Κλειστό", trvAct: "ΚΑΤΑΣΤΑΣΗ", trvBat: "ΜΠΑΤΑΡΙΑ", trvTarget: "ΣΤΟΧΟΣ", trvModeL: "Λειτουργία", trvNone: "Δεν βρέθηκε η κεφαλή. Έλεγξε το όνομά της στις ρυθμίσεις.",
      trvModes: {"heat": "Θέρμανση", "off": "Κλειστή", "auto": "Αυτόματο", "cool": "Δροσισμός", "heat_cool": "Θέρμ./Δρόσ.", "dry": "Αφύγρανση", "fan_only": "Ανεμιστήρας"},
      trvActs: {"heating": "Ζεσταίνει", "idle": "Αδράνεια", "off": "Σβηστή", "cooling": "Δροσίζει"},
    },
  },
  en: {
    lab: {
      cycles_per_hour: "Alert: more than N ignitions per hour (0 = off)",
      box_boiler: "Temperature box: boiler (sensor)",
      box_radiators: "Temperature box: radiators (sensor)",
      box_floor: "Temperature box: underfloor (sensor)",
      flue_entity: "Flue-gas box (temperature sensor)",
      burner_hours_entity: "Burner hours sensor (for the season comparison)",
      degree_day_base: "Degree days: base °C (default 18)",
      christmas: "Christmas theme (shown only 1 Dec - 6 Jan)",
      weather_effects: "Weather effects on the card (rain, snow, clouds…)",
      weather_effects_test: "Weather test (only to preview)",
      oil_days_window: "Oil: days used for the average use (0 = from the month)",
      burner_max_hours: "Alert: burner running non-stop for more than N hours (0 = off)",
      night_dim: "Night theme (the card dims in the evening)",
      night_dim_level: "Night theme: brightness % (40 to 95)",
    },
    help: {
      has_radiators: "If you have radiators: they and their button are shown. Needs: thermostat (climate) and supply/return sensors.",
      has_boiler: "If you have a hot-water tank: the tank and Turbo are shown. Turbo needs a relay.",
      has_underfloor: "If you have underfloor heating: it is shown. CAUTION: it needs a 3-way mixing valve.",
      show_compensation: "Compensation panel (water curve by weather). Needs relay 6 and the helpers from the examples.",
      show_oil: "Oil cost panel. Needs the hestia_oil_* helpers (examples/6-oil-cost.yaml).",
      show_schedule: "Time schedule panel. Needs the helpers and the automation of examples/7.",
      show_chart: "Temperature chart and the \"📊 Month\" button. Uses the HA history.",
      cycles_per_hour: "If the burner starts more than N times within one hour, a red message appears. 0 = off. Default 5.",
      flue_entity: "Put your flue-gas sensor here (e.g. MAX31855). Without a sensor the box is not shown.",
      burner_hours_entity: "Optional. A sensor that counts total burner hours (sensor.hestia_burner_hours). With it \"📈 Compare\" keeps data for years. Without it only the last ~35 days are shown.",
      christmas: "If on: lights and falling snow, ONLY from 1 December to 6 January. Outside these dates nothing is shown.",
      weather_effects: "If on, the card follows the real weather: drops when it rains, flakes when it snows, a light darkening when it is cloudy, fog, lightning. With sun nothing changes. It is subtle and never hides the numbers. It uses the weather entity of group 1 or the weather of your location.",
      oil_days_window: "The card works out how many days the oil lasts from the real use of the last N days (default 14) and shows roughly when it runs out. 0 = old estimate from the month. Needs the burner history and litres in the tank.",
      burner_max_hours: "If the burner runs non-stop for more than N hours, a red message appears on the card. 0 = off. Default 6. For a phone message see the notifications file.",
      night_dim: "\"After sunset\" = the card dims while the sun (sun.sun) is below the horizon, so it does not dazzle at night. \"Always\" is for testing.",
      night_dim_level: "How bright the card stays while dimmed. 70 = light dimming, 50 = very dark. Default 70.",
      weather_effects_test: "Pick a weather to preview how it looks. \"Automatic\" = the real weather. After testing set it back to \"Automatic\".",
    },
    title0: "🧭 0 · What do you have at home? (start here)",
    title6: "📊 6 · Extra boxes, flue gas, month",
    title7: "🎨 7 · Look and effects (style, colour, neon, weather, Christmas, night)",
    nightopt: {"off": "Off", "auto": "After sunset", "on": "Always (to preview)"},
    wxopt: {"auto": "Automatic (real weather)", "sunny": "Sunny", "cloudy": "Cloudy", "rainy": "Rain", "pouring": "Heavy rain", "snowy": "Snow", "fog": "Fog", "lightning": "Thunderstorm"},
    t: {
      month: "📊 Month", cmp: "📈 Compare", cmpTitle: "Season comparison",
      cmpThis: "THIS SEASON", cmpPrev: "LAST SEASON (same period)", cmpDiff: "DIFFERENCE", cmpInThis: "INDOOR avg THIS", cmpInPrev: "INDOOR avg LAST",
      uL: "Litres per degree-day (lower = better)", uH: "Burner hours per degree-day (lower = better)", monthsT: "Per month (season September – August)",
      scT: "Outdoor temperature → consumption (each dot = one day)", scNote: "The lines show the trend. The lower the line, the less the boiler burns for the same outdoor temperature.",
      sThis: "This season", sPrev: "Last season", inL: "Indoor",
      cmpNone: "No burner data yet.", cmpNoOut: "No comparison without an outdoor temperature sensor.",
      cmpNoStat: "Only the last ~35 days are shown now. To keep the data for years, create the burner-hours sensor (see instructions) and set it in \"Burner hours sensor\".",
      buys: "📜 Purchases",
      cyc: "The burner started {n} times in the last hour (limit {m}). Check the boiler.",
      boiler: "BOILER", rads: "RADIATORS", floor: "UNDERFLOOR", flue: "FLUE GAS",
      moTitle: "The month", tabCur: "This month", tabPrev: "Previous", tabLast: "Last year",
      hours: "BURNER HOURS", ign: "IGNITIONS", litres: "LITRES (estimate)", lpdd: "LITRES / DEGREE-DAY", cost: "COST (estimate)", fAvg: "FLUE GAS avg",
      chartL: "Litres per day", chartH: "Burner hours per day", outL: "Outdoor °C", ddL: "Degree-days", flueL: "Flue gas °C (daily average)",
      loading: "Loading…", nodata: "No data for this period.",
      partial: "Data for only {n} of {m} days. HA keeps only a few days of history (see README: purge_keep_days).",
      noSrc: "No source for the burner found (relay 6 / relay 7 / demand or burner_entity).",
      close: "Close", buyTitle: "Oil purchase history", date: "DATE", lit: "LITRES", price: "€/LITRE", sum: "TOTAL €",
      season: "This season", empty: "No purchase recorded yet. Purchases made from now on with the green button will appear here.",
      buyNote: "The last ~15 purchases are kept.",
      daysLeft: "the oil lasts until {d}",
      contRun: "The burner has been running non-stop for {h} hours (limit {m} hours). Check the boiler.",
      priceT: "Price per litre of each purchase", priceAvg: "average price",
      trvTitle: "Radiator valve", trvNow: "VALVE", trvRoom: "ROOM", trvOpen: "OPEN LIMIT", trvClose: "CLOSE LIMIT", trvWin: "WINDOW", trvWinOn: "Open", trvWinOff: "Closed", trvAct: "STATUS", trvBat: "BATTERY", trvTarget: "TARGET", trvModeL: "Mode", trvNone: "The valve was not found. Check its name in the settings.",
      trvModes: {"heat": "Heat", "off": "Off", "auto": "Auto", "cool": "Cool", "heat_cool": "Heat/Cool", "dry": "Dry", "fan_only": "Fan"},
      trvActs: {"heating": "Heating", "idle": "Idle", "off": "Off", "cooling": "Cooling"},
    },
  },
  de: {
    lab: {
      cycles_per_hour: "Warnung: mehr als N Brennerstarts pro Stunde (0 = aus)",
      box_boiler: "Temperaturfeld: Kessel (Sensor)",
      box_radiators: "Temperaturfeld: Heizkörper (Sensor)",
      box_floor: "Temperaturfeld: Fußboden (Sensor)",
      flue_entity: "Abgasfeld (Temperatursensor)",
      burner_hours_entity: "Brennerstunden-Sensor (für den Saisonvergleich)",
      degree_day_base: "Gradtage: Basis °C (Standard 18)",
      christmas: "Weihnachtsthema (nur 1. Dez - 6. Jan sichtbar)",
      weather_effects: "Wettereffekte auf der Karte (Regen, Schnee, Wolken…)",
      weather_effects_test: "Wettertest (nur zur Vorschau)",
      oil_days_window: "Öl: Tage für den Durchschnittsverbrauch (0 = vom Monat)",
      burner_max_hours: "Warnung: Brenner läuft ohne Pause länger als N Stunden (0 = aus)",
      night_dim: "Nachtmodus (Karte wird abends dunkler)",
      night_dim_level: "Nachtmodus: Helligkeit % (40 bis 95)",
    },
    help: {
      has_radiators: "Mit Heizkörpern: sie und ihr Knopf werden gezeigt. Brauchen Thermostat (climate) und Vor-/Rücklaufsensoren.",
      has_boiler: "Mit Warmwasserspeicher: Speicher und Turbo werden gezeigt. Turbo braucht ein Relais.",
      has_underfloor: "Mit Fußbodenheizung: wird gezeigt. ACHTUNG: braucht ein 3-Wege-Mischventil.",
      show_compensation: "Kompensations-Panel (Wasserkurve nach Wetter). Braucht Relais 6 und die Helfer aus den Beispielen.",
      show_oil: "Ölkosten-Panel. Braucht die hestia_oil_*-Helfer (examples/6-oil-cost.yaml).",
      show_schedule: "Zeitplan-Panel. Braucht die Helfer und die Automation aus examples/7.",
      show_chart: "Temperaturdiagramm und der Knopf \"📊 Monat\". Nutzt den HA-Verlauf.",
      cycles_per_hour: "Startet der Brenner mehr als N-mal pro Stunde, erscheint eine rote Meldung. 0 = aus. Standard 5.",
      flue_entity: "Hier den Abgassensor eintragen (z. B. MAX31855). Ohne Sensor wird das Feld nicht gezeigt.",
      burner_hours_entity: "Optional. Sensor, der die gesamten Brennerstunden zählt (sensor.hestia_burner_hours). Damit speichert \"📈 Vergleich\" Daten über Jahre. Ohne ihn nur die letzten ~35 Tage.",
      christmas: "Wenn an: Lichter und fallender Schnee, NUR vom 1. Dezember bis 6. Januar. Außerhalb dieser Zeit wird nichts angezeigt.",
      weather_effects: "Wenn an, folgt die Karte dem echten Wetter: Tropfen bei Regen, Flocken bei Schnee, leichte Abdunkelung bei Bewölkung, Nebel, Blitze. Bei Sonne bleibt alles wie es ist. Dezent, verdeckt keine Zahlen. Nutzt die Wetter-Entität aus Gruppe 1 oder das Wetter deines Standorts.",
      oil_days_window: "Die Karte rechnet aus dem echten Verbrauch der letzten N Tage (Standard 14) aus, wie viele Tage das Öl reicht, und zeigt ungefähr wann es leer ist. 0 = alte Schätzung vom Monat. Braucht den Brennerverlauf und Liter im Tank.",
      burner_max_hours: "Läuft der Brenner länger als N Stunden ohne Pause, erscheint eine rote Meldung auf der Karte. 0 = aus. Standard 6. Für eine Handy-Meldung siehe die Benachrichtigungs-Datei.",
      night_dim: "\"Nach Sonnenuntergang\" = die Karte wird dunkler, solange die Sonne (sun.sun) unter dem Horizont ist. \"Immer\" ist zum Testen.",
      night_dim_level: "Wie hell die Karte bleibt, wenn sie gedimmt ist. 70 = leicht, 50 = sehr dunkel. Standard 70.",
      weather_effects_test: "Wähle ein Wetter, um die Vorschau zu sehen. \"Automatisch\" = echtes Wetter. Nach dem Test wieder auf \"Automatisch\" stellen.",
    },
    title0: "🧭 0 · Was haben Sie zu Hause? (hier beginnen)",
    title6: "📊 6 · Zusatzfelder, Abgas, Monat",
    title7: "🎨 7 · Aussehen und Effekte (Stil, Farbe, Neon, Wetter, Weihnachten, Nacht)",
    nightopt: {"off": "Aus", "auto": "Nach Sonnenuntergang", "on": "Immer (zur Vorschau)"},
    wxopt: {"auto": "Automatisch (echtes Wetter)", "sunny": "Sonne", "cloudy": "Bewölkt", "rainy": "Regen", "pouring": "Starker Regen", "snowy": "Schnee", "fog": "Nebel", "lightning": "Gewitter"},
    t: {
      month: "📊 Monat", cmp: "📈 Vergleich", cmpTitle: "Saisonvergleich",
      cmpThis: "DIESE SAISON", cmpPrev: "LETZTE SAISON (gleicher Zeitraum)", cmpDiff: "UNTERSCHIED", cmpInThis: "INNEN Ø DIESE", cmpInPrev: "INNEN Ø LETZTE",
      uL: "Liter pro Gradtag (kleiner = besser)", uH: "Brennerstunden pro Gradtag (kleiner = besser)", monthsT: "Pro Monat (Saison September – August)",
      scT: "Außentemperatur → Verbrauch (jeder Punkt = ein Tag)", scNote: "Die Linien zeigen den Trend. Je tiefer die Linie, desto weniger verbrennt der Kessel bei gleicher Außentemperatur.",
      sThis: "Diese Saison", sPrev: "Letzte Saison", inL: "Innen",
      cmpNone: "Noch keine Brennerdaten.", cmpNoOut: "Ohne Außentemperatursensor kein Vergleich.",
      cmpNoStat: "Aktuell nur die letzten ~35 Tage. Damit die Daten jahrelang bleiben, den Brennerstunden-Sensor anlegen (siehe Anleitung) und unter \"Brennerstunden-Sensor\" eintragen.",
      buys: "📜 Käufe",
      cyc: "Der Brenner ist in der letzten Stunde {n}-mal gestartet (Grenze {m}). Kessel prüfen.",
      boiler: "KESSEL", rads: "HEIZKÖRPER", floor: "FUSSBODEN", flue: "ABGAS",
      moTitle: "Der Monat", tabCur: "Dieser Monat", tabPrev: "Vormonat", tabLast: "Letztes Jahr",
      hours: "BRENNERSTUNDEN", ign: "STARTS", litres: "LITER (Schätzung)", lpdd: "LITER / GRADTAG", cost: "KOSTEN (Schätzung)", fAvg: "ABGAS Ø",
      chartL: "Liter pro Tag", chartH: "Brennerstunden pro Tag", outL: "Außen °C", ddL: "Gradtage", flueL: "Abgas °C (Tagesmittel)",
      loading: "Lädt…", nodata: "Keine Daten für diesen Zeitraum.",
      partial: "Daten nur für {n} von {m} Tagen. HA behält nur wenige Tage Verlauf (siehe README: purge_keep_days).",
      noSrc: "Keine Quelle für den Brenner gefunden (Relais 6 / Relais 7 / Anforderung oder burner_entity).",
      close: "Schließen", buyTitle: "Ölkäufe", date: "DATUM", lit: "LITER", price: "€/LITER", sum: "SUMME €",
      season: "Diese Saison", empty: "Noch kein Kauf erfasst. Käufe, die ab jetzt mit dem grünen Knopf gebucht werden, erscheinen hier.",
      buyNote: "Die letzten ~15 Käufe werden gespeichert.",
      daysLeft: "das Öl reicht bis {d}",
      contRun: "Der Brenner läuft seit {h} Stunden ohne Pause (Grenze {m} Stunden). Kessel prüfen.",
      priceT: "Preis pro Liter der Käufe", priceAvg: "Durchschnittspreis",
      trvTitle: "Heizkörperventil", trvNow: "VENTIL", trvRoom: "RAUM", trvOpen: "ÖFFNUNGSGRENZE", trvClose: "SCHLIESSGRENZE", trvWin: "FENSTER", trvWinOn: "Offen", trvWinOff: "Zu", trvAct: "STATUS", trvBat: "BATTERIE", trvTarget: "ZIEL", trvModeL: "Modus", trvNone: "Das Ventil wurde nicht gefunden. Namen in den Einstellungen prüfen.",
      trvModes: {"heat": "Heizen", "off": "Aus", "auto": "Auto", "cool": "Kühlen", "heat_cool": "Heizen/Kühlen", "dry": "Trocknen", "fan_only": "Lüfter"},
      trvActs: {"heating": "Heizt", "idle": "Bereit", "off": "Aus", "cooling": "Kühlt"},
    },
  },
};
function lfcV(hass) { return LFC_V12[lfcLang(hass)] || LFC_V12.en; }
const LFC_V12CSS = `
        .tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:12px}
        .tile{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,200,150,.2);text-align:center}
        .tile small{display:block;font-size:11px;color:#b9917a;letter-spacing:.5px}
        .tile b{display:block;font:700 24px 'DejaVu Sans Mono','Courier New',monospace;color:#fff3e4;margin-top:4px}
        .mvg{width:100%;height:auto;display:block;margin-top:12px;touch-action:pan-y}
        .mw{position:relative}
        .mtip{position:absolute;display:none;z-index:5;pointer-events:none;padding:8px 12px;border-radius:12px;background:rgba(20,10,6,.92);border:1px solid rgba(255,170,100,.55);box-shadow:0 8px 24px rgba(0,0,0,.55);color:#ffe9d6;font:600 13px sans-serif;white-space:nowrap}
        .mtip .d{color:#b9917a;font-size:12px;margin-bottom:4px;padding-bottom:4px;border-bottom:1px solid rgba(255,200,150,.18)}
        .mtip .r{display:flex;gap:14px;padding:1px 0}
        .mtip .r b{margin-left:auto;font-family:"Courier New",monospace;color:#ffd2a6}
        .lg{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;color:#b9917a;margin-top:6px}
        .lg i{display:inline-block;width:14px;height:5px;border-radius:2px;margin-right:6px;vertical-align:middle}
        .tbl{width:100%;border-collapse:collapse;margin-top:12px;font-size:15px}
        .tbl th{font-size:11px;color:#b9917a;font-weight:600;text-align:right;padding:6px 8px;letter-spacing:.5px}
        .tbl th:first-child,.tbl td:first-child{text-align:left}
        .tbl td{padding:8px;text-align:right;border-top:1px solid rgba(255,200,150,.15);color:#e8c8ae;font-family:'DejaVu Sans Mono','Courier New',monospace}
        .tbl tr.sum td{color:#ffc24d;font-weight:700}
        .note{margin-top:12px;font-size:13px;color:#ffc24d;border:1px solid rgba(255,194,77,.35);border-radius:12px;padding:8px 12px;background:rgba(255,194,77,.08)}
`;

class HestiaFlowCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("hestia-flow-card-editor");
  }
  static getConfigForm() {
    const ent = (domain, extra) => ({ entity: Object.assign({ domain: domain }, extra || {}) });
    const ents = (d) => ({ entity: { domain: d } });
    const bool = { boolean: {} };
    const TT = {
      el: ["🟢 1 · Μόνο ένδειξη (θερμοστάτης + 3 αισθητήρες)", "🔵 2 · Αντιστάθμιση (χρειάζεται ρελέ)", "🟠 3 · Turbo και boiler (ρελέ, τρίοδες)", "🔴 4 · Ενδοδάπεδα ⚠ χρειάζεται τρίοδη βάνα ανάμιξης", "🌡 5 · Δωμάτια (έως 8 αισθητήρες χώρου)"],
      en: ["🟢 1 · Only look (thermostat + 3 sensors)", "🔵 2 · Compensation (needs a relay)", "🟠 3 · Turbo and tank (relay, 3-way valves)", "🔴 4 · Underfloor ⚠ needs a 3-way mixing valve", "🌡 5 · Rooms (up to 8 room sensors)"],
      de: ["🟢 1 · Nur Anzeige (Thermostat + 3 Sensoren)", "🔵 2 · Kompensation (braucht ein Relais)", "🟠 3 · Turbo und Speicher (Relais, 3-Wege-Ventile)", "🔴 4 · Fußbodenheizung ⚠ braucht ein 3-Wege-Mischventil", "🌡 5 · Räume (bis zu 8 Raumsensoren)"],
    };
    const T = TT[lfcLang()] || TT.en;
    const V12 = lfcV();
    const grp = (n, title, schema, expanded) => ({ type: "expandable", name: "lfc_level" + n, title: title, flatten: true, expanded: !!expanded, schema: schema });
    return {
      schema: [
        grp(0, V12.title0, [
          { name: "has_radiators", selector: bool },
          { name: "has_boiler", selector: bool },
          { name: "has_underfloor", selector: bool },
          { name: "show_compensation", selector: bool },
          { name: "show_oil", selector: bool },
          { name: "show_schedule", selector: bool },
          { name: "show_chart", selector: bool },
        ], true),
        grp(1, T[0], [
          { name: "name", selector: { text: {} } },
          { name: "outdoor_temp", selector: ent("sensor") },
          { name: "supply_temp", selector: ent("sensor") },
          { name: "return_temp", selector: ent("sensor") },
          { name: "boiler_temp", selector: ent("sensor") },
          { name: "climate_entity", selector: ent("climate") },
          { name: "demand_entity", selector: { entity: {} } },
          { name: "circulator_on_temp", selector: { number: { min: 20, max: 70, step: 1, mode: "box", unit_of_measurement: "°C" } } },
          { name: "warn_minutes", selector: { number: { min: 0, max: 5, step: 1, mode: "box" } } },
          { name: "preset_night", selector: { number: { min: 10, max: 30, step: 0.5, mode: "box", unit_of_measurement: "°C" } } },
          { name: "preset_comfort", selector: { number: { min: 10, max: 30, step: 0.5, mode: "box", unit_of_measurement: "°C" } } },
          { name: "preset_warm", selector: { number: { min: 10, max: 30, step: 0.5, mode: "box", unit_of_measurement: "°C" } } },
          { name: "stale_minutes", selector: { number: { min: 0, max: 1440, step: 5, mode: "box", unit_of_measurement: "min" } } },
          { name: "away_entity", selector: ent("input_boolean") },
          { name: "away_temp_entity", selector: ent("input_number") },
        ], true),
        grp(2, T[1], [
          { name: "relay6", selector: ent("switch") },
          { name: "target_temp", selector: ent("sensor") },
          { name: "burner_entity", selector: { entity: {} } },
          { name: "burner_on_above", selector: { number: { min: 30, max: 400, step: 5, mode: "box", unit_of_measurement: "°C" } } },
          { name: "chart_room_entity", selector: ent("sensor") },
          { name: "fit_height", selector: bool },
          { name: "show_oil_litres", selector: bool },
          { name: "oil_low_liters", selector: { number: { min: 0, max: 5000, step: 10, mode: "box", unit_of_measurement: "L" } } },
          { name: "oil_days_window", selector: { number: { min: 0, max: 60, step: 1, mode: "box", unit_of_measurement: "d" } } },
        ]),
        grp(3, T[2], [
          { name: "relay7", selector: ent("switch") },
          { name: "turbo_entity", selector: ents(["input_boolean", "switch"]) },
          { name: "confirm_turbo", selector: bool },
          { name: "has_triodos", selector: bool },
          { name: "triodos_entity", selector: ents(["binary_sensor", "switch", "input_boolean", "sensor"]) },
          { name: "circulator_entity", selector: ents(["switch", "input_boolean", "binary_sensor"]) },
        ]),
        grp(4, T[3], [
          { name: "underfloor_entity", selector: ents(["input_boolean", "switch"]) },
          { name: "has_triodos_uf", selector: bool },
          { name: "triodos_uf_entity", selector: ents(["binary_sensor", "switch", "input_boolean", "sensor"]) },
          { name: "underfloor_max_temp", selector: { number: { min: 25, max: 60, step: 1, mode: "box", unit_of_measurement: "°C" } } },
        ]),
        grp(5, T[4], [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ type: "expandable", name: "lfc_room" + i, title: "🌡 " + (LFC_ROOM_LBL[lfcLang()] || LFC_ROOM_LBL.en).group + " " + i, flatten: true, expanded: false, schema: [
          { name: "room" + i + "_name", selector: { text: {} } },
          { name: "room" + i + "_temp", selector: ent("sensor") },
          { name: "room" + i + "_humidity", selector: ent("sensor") },
          { name: "room" + i + "_battery", selector: ent("sensor") },
          { name: "room" + i + "_trv", selector: ent("climate") },
        ] })), false),
        grp(6, V12.title6, [
          { name: "cycles_per_hour", selector: { number: { min: 0, max: 30, step: 1, mode: "box" } } },
          { name: "burner_max_hours", selector: { number: { min: 0, max: 48, step: 1, mode: "box", unit_of_measurement: "h" } } },
          { name: "box_boiler", selector: ent("sensor") },
          { name: "box_radiators", selector: ent("sensor") },
          { name: "box_floor", selector: ent("sensor") },
          { name: "flue_entity", selector: ent("sensor") },
          { name: "burner_hours_entity", selector: ent("sensor") },
          { name: "degree_day_base", selector: { number: { min: 10, max: 25, step: 1, mode: "box", unit_of_measurement: "°C" } } },
        ], false),
        grp(7, V12.title7, [
          { name: "theme", selector: { select: { mode: "dropdown", options: [{ value: "classic", label: (LFC_PT[lfcLang()] || LFC_PT.en).classic }, { value: "glass", label: (LFC_PT[lfcLang()] || LFC_PT.en).glass }] } } },
          { name: "accent", selector: { select: { mode: "dropdown", options: [{ value: "orange", label: "🟠 Orange" }, { value: "cyan", label: "🔵 Cyan" }, { value: "purple", label: "🟣 Purple" }, { value: "gold", label: "🟡 Gold" }, { value: "green", label: "🟢 Green" }, { value: "pink", label: "🌸 Pink" }] } } },
          { name: "show_neon_text", selector: bool },
          { name: "neon_text", selector: { text: {} } },
          { name: "show_weather", selector: bool },
          { name: "weather_entity", selector: ent("weather") },
          { name: "christmas", selector: bool },
          { name: "weather_effects", selector: bool },
          { name: "weather_effects_test", selector: { select: { mode: "dropdown", options: ["auto", "sunny", "cloudy", "rainy", "pouring", "snowy", "fog", "lightning"].map((v) => ({ value: v, label: V12.wxopt[v] })) } } },
          { name: "night_dim", selector: { select: { mode: "dropdown", options: ["off", "auto", "on"].map((v) => ({ value: v, label: V12.nightopt[v] })) } } },
          { name: "night_dim_level", selector: { number: { min: 40, max: 95, step: 5, mode: "box", unit_of_measurement: "%" } } },
        ], false),
      ],
      computeLabel: (schema) => {
        const lg = lfcLang();
        const m = /^room(\d)_(name|temp|humidity|battery|trv)$/.exec(schema.name);
        if (m) return ((LFC_ROOM_LBL[lg] || LFC_ROOM_LBL.en)[m[2]]) + " (" + m[1] + ")";
        const PL = { stale_minutes: { el: "Σιωπηλός αισθητήρας μετά από (λεπτά, 0 = όχι)", en: "Silent sensor after (minutes, 0 = off)", de: "Sensor still nach (Minuten, 0 = aus)" }, away_entity: { el: "Διακόπτης «λείπω» (input_boolean)", en: "Away switch (input_boolean)", de: "Abwesenheits-Schalter (input_boolean)" }, away_temp_entity: { el: "Θερμοκρασία «λείπω» (input_number)", en: "Away temperature (input_number)", de: "Abwesenheits-Temperatur (input_number)" }, oil_low_liters: { el: "Ειδοποίηση λίγου πετρελαίου (L, 0 = όχι)", en: "Low oil warning (L, 0 = off)", de: "Warnung wenig Öl (L, 0 = aus)" }, accent: { el: "Χρώμα (στυλ γυαλί)", en: "Colour (glass style)", de: "Farbe (Glas-Stil)" }, theme: { el: "Στυλ κάρτας", en: "Card style", de: "Kartenstil" }, preset_night: { el: "Γρήγορο κουμπί «Βράδυ» (°C)", en: "Quick button Night (°C)", de: "Schnelltaste Nacht (°C)" }, preset_comfort: { el: "Γρήγορο κουμπί «Άνεση» (°C)", en: "Quick button Comfort (°C)", de: "Schnelltaste Komfort (°C)" }, preset_warm: { el: "Γρήγορο κουμπί «Ζέστη» (°C)", en: "Quick button Warm (°C)", de: "Schnelltaste Warm (°C)" } };
        if (PL[schema.name]) return PL[schema.name][lg] || PL[schema.name].en;
        const VL = lfcV(); if (VL.lab[schema.name]) return VL.lab[schema.name];
        return (LFC_LABELS[lg] || LFC_LABELS.en)[schema.name] || schema.name;
      },
      computeHelper: (schema) => lfcV().help[schema.name] || undefined,
    };
  }

  static getStubConfig() {
    return {
      has_radiators: true,
      has_boiler: true,
      has_underfloor: false,
      has_triodos: false,
      has_triodos_uf: false,
      confirm_turbo: true,
      show_weather: true,
      show_neon_text: true,
      show_compensation: true,
      show_oil: true,
      show_oil_litres: true,
      show_schedule: true,
      show_chart: true,
      fit_height: true,
    };
  }

  setConfig(config) {
    this._config = Object.assign(
      { has_radiators: true, has_boiler: true, has_underfloor: false, has_triodos: false, has_triodos_uf: false, underfloor_max_temp: 40, circulator_on_temp: 40, warn_minutes: 3, fit_height: true, show_chart: true, confirm_turbo: true, show_weather: true, show_neon_text: true },
      config || {}
    );
    this._sig = null;
    this._wxAuto = null;
    this._wxScan = 0;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._render();
    this._nightApply();
  }

  // ---------- v1.3.0: νυχτερινό θέμα (η κάρτα σκουραίνει μετά τη δύση) ----------
  _nightApply() {
    const c = this._config || {};
    let m = c.night_dim;
    if (m === true) m = "auto";
    let on = false;
    if (m === "on") on = true;
    else if (m === "auto" && this._hass) {
      const sun = this._hass.states[c.night_dim_entity || "sun.sun"];
      if (sun) on = sun.state === "below_horizon";
      else { const w = this._wx(true); on = !!(w && w.night); }
    }
    const lv = parseFloat(c.night_dim_level), p = Math.max(40, Math.min(95, isNaN(lv) ? 70 : lv));
    const f = on ? "brightness(" + (p / 100).toFixed(2) + ") saturate(.92)" : "";
    if (this._nf === f) return;
    this._nf = f;
    this.style.transition = "filter 2s";
    this.style.filter = f;
  }

  connectedCallback() {
    if (this.shadowRoot && this._config) { this._xl = 0; this._xmasApply(); this._wxApply(); this._nightApply(); }
  }

  disconnectedCallback() {
    this._popClose();
    clearTimeout(this._warnT);
    clearTimeout(this._wfT); this._wfT = 0;
    clearTimeout(this._cpt);
    clearTimeout(this._pt);
  }

  // Διάγραμμα: ιστορικό από το recorder του HA (websocket). Ανανέωση κάθε 5 λεπτά.
  _chIds() {
    const c = this._config || {};
    const ids = { t: c.target_temp, s: c.supply_temp, r: c.chart_room_entity || null, o: c.outdoor_temp };
    return ids;
  }
  _chLoad(force) {
    const c = this._config || {};
    if (c.show_chart === false || !this._hass || !this._hass.callWS) return;
    const rng = this._chRange || "24h";
    const now = Date.now();
    if (!force && this._chBusy) return;
    if (!force && this._chKey === rng && now - (this._chAt || 0) < 300000) return;
    this._chBusy = true;
    const req = (this._chReq = (this._chReq || 0) + 1);
    this._chKey = rng;
    this._chAt = now;
    const hrs = rng === "6h" ? 6 : rng === "7d" ? 168 : 24;
    const start = new Date(now - hrs * 3600000);
    const ids = this._chIds();
    const S = this._hass.states;
    const q = (list, attrs) => list.length ? this._hass.callWS({ type: "history/history_during_period", start_time: start.toISOString(), end_time: new Date(now).toISOString(), entity_ids: list, minimal_response: !attrs, no_attributes: !attrs, significant_changes_only: !attrs && rng === "7d" }).catch(() => ({})) : Promise.resolve({});
    const plain = [], attr = [];
    for (const k of ["t", "s", "r", "o"]) {
      let id = ids[k];
      if (k === "r" && !id && c.climate_entity) id = c.climate_entity;
      if (!id || !S[id]) continue;
      (id.indexOf("climate.") === 0 ? attr : plain).push(id);
    }
    Promise.all([q(plain, false), q(attr, true)]).then((res) => {
      if (req !== this._chReq) return; // a newer request (another range) is running: ignore this old answer
      const raw = Object.assign({}, res[0], res[1]);
      const data = {};
      for (const k of ["t", "s", "r", "o"]) {
        let id = ids[k];
        if (k === "r" && !id && c.climate_entity) id = c.climate_entity;
        const arr = id && raw[id];
        if (!arr) continue;
        const pts = [];
        arr.forEach((e) => {
          const ts = e.lu != null ? e.lu * 1000 : e.lc != null ? e.lc * 1000 : Date.parse(e.last_updated || e.last_changed);
          let v = id.indexOf("climate.") === 0 ? (e.a || e.attributes || {}).current_temperature : e.s != null ? e.s : e.state;
          v = parseFloat(v);
          if (!isFinite(ts)) return;
          if (!isFinite(v) || (k === "t" && v <= 0)) v = null;
          pts.push([ts, v]);
        });
        pts.sort((a, b) => a[0] - b[0]);
        if (pts.length) data[k] = pts;
      }
      this._chData = data;
      this._chStart = start.getTime();
      this._chEnd = now;
      this._chBusy = false;
      this._sig = null;
      this._render();
    }).catch(() => { if (req === this._chReq) this._chBusy = false; });
  }


  set hass(hass) {
    this._hass = hass;
    this._render();
    this._wxApply();
    this._nightApply();
    this._popPaint();
  }

  // Βοηθοί αντιστάθμισης (input_number): input_number.hestia_rad_* / hestia_uf_* / hestia_cutoff
  _compIds(uf) {
    const p = "input_number.hestia_" + (uf ? "uf" : "rad") + "_";
    return { base: p + "base", slope: p + "slope", shift: p + "shift", min: p + "min", max: p + "max", cut: "input_number.hestia_cutoff", off: "input_number.hestia_off_margin" };
  }
  _compNum(id, def) {
    if (this._cpend && this._cpend[id] != null) return this._cpend[id];
    const v = parseFloat(this._st(id));
    return isNaN(v) ? def : v;
  }
  _compStep(id, d) {
    const S = this._hass.states[id];
    if (!S) return;
    const a = S.attributes || {};
    const stp = parseFloat(a.step) || 1;
    const lo = a.min != null ? parseFloat(a.min) : -Infinity;
    const hi = a.max != null ? parseFloat(a.max) : Infinity;
    const cur = this._compNum(id, parseFloat(S.state) || 0);
    const dec = (String(stp).split(".")[1] || "").length;
    let v = Math.min(hi, Math.max(lo, Math.round((cur + d * stp) / stp) * stp));
    v = parseFloat(v.toFixed(dec));
    this._cpend = this._cpend || {};
    this._cpend[id] = v;
    this._sig = null;
    this._render();
    this._hass.callService("input_number", "set_value", { entity_id: id, value: v });
    clearTimeout(this._cpt);
    this._cpt = setTimeout(() => { this._cpend = {}; this._sig = null; this._render(); }, 4000);
  }
  // τιμές του πίνακα αντιστάθμισης (null = δεν υπάρχουν οι βοηθοί -> ο πίνακας δεν φαίνεται)
  _compVals(uf) {
    const c = this._config || {};
    if (c.show_compensation === false || !this._hass) return null;
    const S = this._hass.states;
    const ids = this._compIds(uf);
    if (!S[ids.base] && !S[ids.slope]) return null;
    const dflt = uf ? { base: 40, slope: 0.8, shift: 1, min: 30, max: 40 } : { base: 75, slope: 2, shift: 3, min: 55, max: 70 };
    const v = { ids: ids, uf: uf };
    ["base", "slope", "shift", "min", "max"].forEach((k) => (v[k] = this._compNum(ids[k], dflt[k])));
    v.cut = this._compNum(ids.cut, 22);
    v.off = this._compNum(ids.off, 8);
    return v;
  }

  // Πρόγραμμα ωρών: βοηθοί hestia_sch_* (null = δεν υπάρχουν -> το πάνελ δεν φαίνεται)
  _schVals() {
    const c = this._config || {};
    if (c.show_schedule === false || !this._hass) return null;
    const S = this._hass.states;
    // 3 ανεξάρτητα προγράμματα: d7 = 7 ημέρες, mf = Δευτέρα–Παρασκευή (5+2), ss = Σαββατοκύριακο (5+2).
    // Το καθένα έχει δικό του αριθμό ζωνών (hestia_sch_n_<k>) και δικές του ώρες/θερμοκρασίες (hestia_sch_<k>_<i>_time/_temp).
    if (!S["input_number.hestia_sch_n_d7"]) return null;
    const mode = this._st("input_select.hestia_sch_mode") === "5+2" ? "5+2" : "7";
    const nOf = (k) => Math.max(1, Math.min(8, Math.round(this._compNum("input_number.hestia_sch_n_" + k, 4))));
    const slots = (k, n) => { const a = []; for (let i = 1; i <= n; i++) { const idT = "input_number.hestia_sch_" + k + "_" + i + "_time", idP = "input_number.hestia_sch_" + k + "_" + i + "_temp"; a.push({ i: i, idT: idT, idP: idP, t: this._compNum(idT, 360 + 60 * i), p: this._compNum(idP, 20) }); } return a; };
    const day = new Date().getDay(); // 0=Κυρ, 6=Σαβ
    const todayK = mode === "5+2" ? (day === 0 || day === 6 ? "ss" : "mf") : "d7";
    const tab = mode === "5+2" ? (this._schTab === "mf" || this._schTab === "ss" ? this._schTab : todayK) : "d7";
    const ns = { d7: nOf("d7"), mf: nOf("mf"), ss: nOf("ss") };
    return { ids: { on: "input_boolean.hestia_sch_on", mode: "input_select.hestia_sch_mode", n: "input_number.hestia_sch_n_" + tab }, on: this._st("input_boolean.hestia_sch_on") === "on", mode: mode, n: ns[tab], tab: tab, todayK: todayK, prog: { d7: slots("d7", ns.d7), mf: slots("mf", ns.mf), ss: slots("ss", ns.ss) } };
  }

  // Βοηθός «λείπω»: input_boolean + input_number (μόνο αν υπάρχει ο διακόπτης)
  _awT() {
    return this._popAwayT != null ? this._popAwayT : this._awayInfo().temp;
  }
  _awayInfo() {
    const c = this._config || {}, S = this._hass ? this._hass.states : {};
    const id = c.away_entity || "input_boolean.hestia_away", tid = c.away_temp_entity || "input_number.hestia_away_temp";
    const tv = parseFloat((S[tid] || {}).state);
    return { id: id, tid: tid, exists: !!S[id], on: !!S[id] && S[id].state === "on", temp: isNaN(tv) ? 15 : tv };
  }

  // Ειδοποιήσεις στην κάρτα: λίγο πετρέλαιο, αισθητήρες που λείπουν / δεν στέλνουν
  _alerts(PT, L, oil) {
    const c = this._config || {}, S = this._hass ? this._hass.states : {}, out = [];
    const sm = parseFloat(c.stale_minutes), stale = isNaN(sm) ? 120 : sm;
    const nm = (id, lbl) => lbl || (S[id] && S[id].attributes && S[id].attributes.friendly_name) || id;
    const chk = (id, lbl, noStale) => {
      if (!id) return;
      const e = S[id], n = nm(id, lbl);
      if (!e) { out.push(PT.sGone.replace("{x}", id)); return; }
      if (e.state === "unavailable" || e.state === "unknown") { out.push(PT.sUnav.replace("{x}", n)); return; }
      if (noStale || stale <= 0) return;
      const d = Date.parse(e.last_reported || e.last_updated || e.last_changed);
      if (isNaN(d)) return;
      const m = Math.floor((Date.now() - d) / 60000);
      if (m >= stale) out.push(PT.sStale.replace("{x}", n).replace("{m}", String(m)));
    };
    const ol = parseFloat(c.oil_low_liters), low = isNaN(ol) ? 100 : ol;
    if (oil && oil.stock !== null && low > 0 && oil.stock > 0 && oil.stock < low) out.push(PT.lowOil.replace("{x}", oil.stock.toFixed(0)));
    { const cl = parseFloat(c.cycles_per_hour), cm = isNaN(cl) ? 5 : cl; if (cm > 0 && this._cyc && this._cyc.n > cm) out.push(lfcV(this._hass).t.cyc.replace("{n}", String(this._cyc.n)).replace("{m}", String(cm))); }
    { const hm = this._hMax(); if (hm > 0 && this._burning && this._cyc && this._cyc.hrs > hm) out.push(lfcV(this._hass).t.contRun.replace("{h}", this._cyc.hrs.toFixed(1)).replace("{m}", String(hm))); }
    chk(c.outdoor_temp, L.outdoor); chk(c.supply_temp); chk(c.return_temp); chk(c.boiler_temp);
    chk(c.climate_entity, null, true);
    for (let i = 1; i <= 8; i++) if (c["room" + i + "_temp"]) chk(c["room" + i + "_temp"], String(c["room" + i + "_name"] || ""));
    return out;
  }

  // Πάνελ πετρελαίου: βοηθοί input_number.hestia_oil_* (null = δεν υπάρχουν -> το πάνελ δεν φαίνεται)
  _oilVals() {
    const c = this._config || {};
    if (c.show_oil === false || !this._hass) return null;
    const S = this._hass.states;
    const p = "input_number.hestia_oil_";
    const ids = { gph: p + "gph", today: p + "cost_today", month: p + "cost_month", avg: p + "avg_price", stock: p + "stock", buyL: p + "buy_litres", buyP: p + "buy_price", script: "script.hestia_oil_purchase" };
    if (!S[ids.today] && !S[ids.avg]) return null;
    const n = (id) => { const v = parseFloat(this._st(id)); return isNaN(v) ? null : v; };
    return { ids: ids, gph: this._compNum(ids.gph, 0.75), today: n(ids.today), month: n(ids.month), avg: n(ids.avg), stock: n(ids.stock), buyL: this._compNum(ids.buyL, 0), buyP: this._compNum(ids.buyP, 0), litres: c.show_oil_litres !== false && !!S[ids.stock] };
  }

  // ---------- Δωμάτια (έως 8): room<i>_name / _temp / _humidity / _battery ----------
  // άλλες οντότητες της ίδιας συσκευής (π.χ. μπαταρία και άνοιγμα της κεφαλής από το Zigbee2MQTT)
  _sib(id) {
    const h = this._hass;
    if (!h || !h.entities || !h.entities[id] || !h.entities[id].device_id) return null;
    const dev = h.entities[id].device_id, n = Object.keys(h.entities).length, k = this._sibC && this._sibC[id];
    if (k && k.n === n) return k.v;
    const S = h.states, v = { bat: null, open: null, close: null, win: null };
    Object.keys(h.entities).forEach((e) => {
      if (e === id || h.entities[e].device_id !== dev || !S[e]) return;
      const a = S[e].attributes || {}, dc = a.device_class, dom = e.split(".")[0];
      if (dom === "sensor" && (dc === "battery" || /battery/.test(e))) v.bat = e;
      else if (/valve_opening_degree/.test(e)) v.open = e;
      else if (/valve_closing_degree/.test(e)) v.close = e;
      else if ((dom === "binary_sensor" || dom === "switch") && (/open_window|window_open|window_detection/.test(e) || dc === "window")) v.win = e;
    });
    this._sibC = this._sibC || {};
    this._sibC[id] = { n: n, v: v };
    return v;
  }
  _rooms() {
    const c = this._config || {}, S = this._hass ? this._hass.states : {}, out = [];
    const num = (id) => { const e = id && S[id]; const v = e ? parseFloat(e.state) : NaN; return isNaN(v) ? null : v; };
    for (let i = 1; i <= 8; i++) {
      const id = c["room" + i + "_temp"], tvId = c["room" + i + "_trv"];
      if (!id && !tvId) continue;
      const ts = tvId && S[tvId] ? S[tvId] : null, ta = ts ? ts.attributes || {} : {};
      const fn = (S[id] && S[id].attributes && S[id].attributes.friendly_name) || ta.friendly_name;
      let t = num(id), b = num(c["room" + i + "_battery"]);
      if (t === null && ts) { const v = parseFloat(ta.current_temperature); if (!isNaN(v)) t = v; }
      const sb = tvId ? this._sib(tvId) : null;
      if (b === null && sb && sb.bat && S[sb.bat]) { const v = parseFloat(S[sb.bat].state); if (!isNaN(v)) b = v; }
      if (b === null && ts) { const v = parseFloat(ta.battery != null ? ta.battery : ta.battery_level); if (!isNaN(v)) b = v; }
      const o = { i: i, name: String(c["room" + i + "_name"] || fn || "#" + i), t: t, h: num(c["room" + i + "_humidity"]), b: b, rs: !!id && num(id) !== null };
      if (tvId) {
        const sp = ts ? parseFloat(ta.temperature) : NaN;
        o.tv = ts ? { id: tvId, sp: isNaN(sp) ? null : sp, mode: ts.state, act: ta.hvac_action || null, ok: ts.state !== "unavailable" && ts.state !== "unknown", win: !!(sb && sb.win && S[sb.win] && S[sb.win].state === "on") } : { id: tvId, gone: true, ok: false, sp: null, mode: "", act: null };
      }
      out.push(o);
    }
    return out;
  }
  _roomTile(r) {
    const col = lfcRoomCol(r.t);
    const low = r.b !== null && r.b < 20;
    const tv = r.tv;
    const chip = tv ? `<div class="rv ${!tv.ok ? "off" : tv.act === "heating" ? "on" : ""}">🎯 ${!tv.ok ? "?" : tv.mode === "off" ? "OFF" : tv.sp !== null ? tv.sp.toFixed(1) + "°" : "--"}${tv.win ? " 🪟" : ""}</div>` : "";
    return `<div class="rm${tv ? " tv" : ""}" style="--rc:${col}"${tv ? ` data-trv="${r.i}"` : ""}><div class="rn">${lfcEsc(r.name)}</div><div class="rt">${r.t === null ? "--" : r.t.toFixed(1)}°</div><div class="rx">${r.h !== null ? `<span>💧${Math.round(r.h)}%</span>` : ""}${r.b !== null ? `<span class="${low ? "low" : ""}">🔋${Math.round(r.b)}%${low ? " ⚠" : ""}</span>` : ""}</div>${chip}</div>`;
  }

  // ---------- Παράθυρο θερμοστάτη (theme: glass) ----------
  _popOpen() {
    const c = this._config || {};
    const st = c.climate_entity && this._hass && this._hass.states[c.climate_entity];
    if (!st) return;
    const sp = parseFloat((st.attributes || {}).temperature);
    this._popV = isNaN(sp) ? 21 : sp;
    this._popAway = this._awayInfo().on;
    this._popPrevV = null;
    this._popAwayT = null;
    this._popClose();
    const h = document.createElement("div");
    h.style.cssText = "position:fixed;inset:0;z-index:2147483000";
    h.attachShadow({ mode: "open" });
    document.body.appendChild(h);
    this._popHost = h;
    this._popKey = (e) => { if (e.key === "Escape") this._popClose(); };
    window.addEventListener("keydown", this._popKey);
    this._popDraw();
    this._popPaint();
  }
  _popAcc() {
    const c = this._config || {};
    return c.theme === "glass" ? c.accent : "green";
  }
  _popClose() {
    if (this._popHost) { this._popHost.remove(); this._popHost = null; }
    if (this._popKey) { window.removeEventListener("keydown", this._popKey); this._popKey = null; }
  }
  _popLim() {
    const c = this._config || {};
    const a = (c.climate_entity && this._hass && this._hass.states[c.climate_entity] ? this._hass.states[c.climate_entity].attributes : null) || {};
    let lo = parseFloat(a.min_temp), hi = parseFloat(a.max_temp);
    if (isNaN(lo)) lo = 10;
    if (isNaN(hi) || hi <= lo) hi = 30;
    return [Math.max(5, lo), Math.min(35, hi)];
  }
  _popDraw() {
    const sr = this._popHost && this._popHost.shadowRoot;
    if (!sr) return;
    const c = this._config, P = LFC_PT[lfcLang(this._hass)] || LFC_PT.en;
    const lim = this._popLim(), lo = lim[0], hi = lim[1];
    const aw = this._awayInfo();
    const pr = (k, d) => { const v = parseFloat(c[k]); return isNaN(v) ? d : v; };
    const presets = [[P.night, pr("preset_night", 18)], [P.comfort, pr("preset_comfort", 21)], [P.warm, pr("preset_warm", 22)]];
    let ticks = "";
    for (let v = Math.ceil(lo / 2) * 2; v <= hi; v += 2) ticks += `<div class="tk" style="bottom:${((v - lo) / (hi - lo)) * 100}%"><i></i>${v}</div>`;
    sr.innerHTML = lfcTone(`
      <style>${LFC_POPCSS}</style>
      <div class="ov"><div class="win">
        <div class="hd"><b>${lfcEsc(((LFC_TR[lfcLang(this._hass)] || LFC_TR.en).thermostat) || "")}</b><span class="x" id="x">✕</span></div>
        <div class="body">
          <div class="bar"><div class="track" id="trk"><div class="fill" id="fill"></div><div class="knob" id="knob"></div></div>${ticks}<div class="rmk" id="rmk"></div></div>
          <div class="main">
            <div class="lbl">${P.target}</div><div class="tv" id="tv"></div>
            <div class="st" id="st"></div><div class="rn" id="rn"></div>
            <div class="pmr"><div class="pm" id="pm">−</div><div class="pm" id="pp">+</div></div>
            <div class="chips">${presets.map((p, i) => `<span class="chip" data-v="${p[1]}">${p[0]} ${p[1]}°</span>`).join("")}</div>
            ${aw.exists ? `<div class="chips awr"><span class="chip" id="awb">${P.away} ${aw.temp.toFixed(1)}°</span><span class="chip" id="awm">−</span><span class="chip" id="awp">+</span></div>` : ""}
            <div class="nx" id="nx" style="display:none"></div>
            <div class="rl" id="rl"></div>
            <div class="act"><div class="bn cn" id="cn">${P.cancel}</div><div class="bn ok" id="ok">${P.apply}</div></div>
          </div>
        </div>
      </div></div>`, this._popAcc());
    const $ = (id) => sr.getElementById ? sr.getElementById(id) : sr.querySelector("#" + id);
    const clamp = (v) => Math.min(hi, Math.max(lo, Math.round(v * 2) / 2));
    const setV = (v) => { this._popAway = false; this._popV = clamp(v); this._popPaint(); };
    const awb = sr.querySelector("#awb");
    if (awb) awb.addEventListener("click", () => {
      if (this._popAway) {
        this._popAway = false;
        let back = this._schCur != null ? this._schCur : this._popPrevV;
        if (back == null) { try { const q = parseFloat(localStorage.getItem("hestia_pre_away")); if (!isNaN(q)) back = q; } catch (e) {} }
        if (back != null) this._popV = clamp(back);
      }
      else { this._popAway = true; this._popPrevV = this._popV; this._popV = this._awT(); }
      this._popPaint();
    });
    const awStep = (d) => {
      const a = (this._hass.states[aw.tid] || {}).attributes || {};
      const lo2 = a.min != null ? parseFloat(a.min) : 5, hi2 = a.max != null ? parseFloat(a.max) : 25;
      this._popAwayT = Math.min(hi2, Math.max(lo2, Math.round((this._awT() + d * 0.5) * 2) / 2));
      if (this._popAway) this._popV = this._popAwayT;
      this._popPaint();
    };
    const awm = sr.querySelector("#awm"), awp = sr.querySelector("#awp");
    if (awm) awm.addEventListener("click", () => awStep(-1));
    if (awp) awp.addEventListener("click", () => awStep(1));
    $("x").addEventListener("click", () => this._popClose());
    $("cn").addEventListener("click", () => this._popClose());
    sr.querySelector(".ov").addEventListener("pointerdown", (e) => { if (e.target.classList.contains("ov")) this._popClose(); });
    $("pm").addEventListener("click", () => setV(this._popV - 0.5));
    $("pp").addEventListener("click", () => setV(this._popV + 0.5));
    sr.querySelectorAll(".chips:not(.awr) .chip").forEach((el) => el.addEventListener("click", () => setV(parseFloat(el.getAttribute("data-v")))));
    const trk = $("trk");
    const fromY = (e) => { const r = trk.getBoundingClientRect(); setV(lo + (1 - (e.clientY - r.top) / r.height) * (hi - lo)); };
    trk.addEventListener("pointerdown", (e) => { trk.setPointerCapture(e.pointerId); this._popDrag = true; fromY(e); });
    trk.addEventListener("pointermove", (e) => { if (this._popDrag) fromY(e); });
    trk.addEventListener("pointerup", () => { this._popDrag = false; });
    trk.addEventListener("pointercancel", () => { this._popDrag = false; });
    $("ok").addEventListener("click", () => {
      const c2 = this._config, aw2 = this._awayInfo();
      if (aw2.exists && !!this._popAway !== aw2.on) this._hass.callService("input_boolean", this._popAway ? "turn_on" : "turn_off", { entity_id: aw2.id });
      const awTv = this._awT();
      if (aw2.exists && this._popAway && !aw2.on && this._popPrevV != null) { try { localStorage.setItem("hestia_pre_away", String(this._popPrevV)); } catch (e) {} }
      if (aw2.exists && this._popAwayT != null && Math.abs(this._popAwayT - aw2.temp) > 1e-9 && this._hass.states[aw2.tid]) this._hass.callService("input_number", "set_value", { entity_id: aw2.tid, value: this._popAwayT });
      const v = this._popAway ? awTv : this._popV;
      this._pending = v; this._sig = null; this._render();
      this._hass.callService("climate", "set_temperature", { entity_id: c2.climate_entity, temperature: v });
      clearTimeout(this._pt);
      this._pt = setTimeout(() => { this._pending = null; this._sig = null; this._render(); }, 4000);
      this._popClose();
    });
  }
  _popPaint() {
    const sr = this._popHost && this._popHost.shadowRoot;
    if (!sr || !sr.querySelector("#tv")) return;
    const c = this._config, P = LFC_PT[lfcLang(this._hass)] || LFC_PT.en;
    const lim = this._popLim(), lo = lim[0], hi = lim[1];
    const q = (id) => sr.querySelector("#" + id);
    const v = this._popV, pct = ((v - lo) / (hi - lo)) * 100;
    q("tv").textContent = v.toFixed(1) + "°";
    q("fill").style.height = "calc(" + pct + "% - 5px)";
    q("knob").style.bottom = "calc(" + pct + "% * 0.88 + 5px)";
    const st = this._hass.states[c.climate_entity], a = (st && st.attributes) || {};
    const rm = parseFloat(a.current_temperature);
    q("st").textContent = this._heating ? P.heating : P.idle;
    q("rn").innerHTML = isNaN(rm) ? "" : P.roomNow + " <b>" + rm.toFixed(1) + " °C</b>";
    const mk = q("rmk");
    if (!isNaN(rm)) { mk.style.display = ""; mk.style.bottom = Math.max(0, Math.min(100, ((rm - lo) / (hi - lo)) * 100)) + "%"; mk.textContent = "▶ " + rm.toFixed(1) + "°"; } else mk.style.display = "none";
    const abx = sr.querySelector("#awb"); if (abx) abx.classList.toggle("a", !!this._popAway); if (abx) abx.textContent = P.away + " " + this._awT().toFixed(1) + "°";
    sr.querySelectorAll(".chips:not(.awr) .chip").forEach((el) => el.classList.toggle("a", Math.abs(parseFloat(el.getAttribute("data-v")) - v) < 0.01));
    const nx = q("nx");
    if (this._schInfo) { nx.style.display = ""; nx.textContent = "⏱ " + this._schInfo; } else nx.style.display = "none";
    const rooms = this._rooms();
    q("rl").innerHTML = rooms.map((r) => { const col = lfcRoomCol(r.t), low = r.b !== null && r.b < 20; return `<div class="rr" style="--rc:${col}"><span class="dt"></span><span class="nm">${lfcEsc(r.name)}</span><span class="hu">${r.h !== null ? "💧" + Math.round(r.h) + "%" : ""}</span><span class="tt">${r.t === null ? "--" : r.t.toFixed(1)}°</span><span class="bt ${low ? "low" : ""}">${r.b !== null ? "🔋" + Math.round(r.b) + "%" + (low ? " ⚠" : "") : ""}</span></div>`; }).join("");
  }

  // ---------- Παράθυρα Αντιστάθμισης / Προγράμματος (θέλουν πάτημα στον τίτλο) ----------
  _fpOpen(kind) {
    if (!this._hass) return;
    this._popClose();
    this._fp = { kind: kind, pend: {}, tab: null };
    if (kind === "sch") { const sv = this._schVals(); this._fp.tab = sv ? sv.tab : "d7"; this._fp.mode = sv ? sv.mode : "7"; }
    if (kind === "comp") this._fp.uf = !!(this._pv && this._pv.uf);
    const h = document.createElement("div");
    h.style.cssText = "position:fixed;inset:0;z-index:2147483000";
    h.attachShadow({ mode: "open" });
    document.body.appendChild(h);
    this._popHost = h;
    this._popKey = (e) => { if (e.key === "Escape") this._popClose(); };
    window.addEventListener("keydown", this._popKey);
    this._fpDraw();
  }
  _fpVal(id, def) {
    const p = this._fp.pend;
    return p[id] != null ? p[id] : this._compNum(id, def);
  }
  _fpStep(id, d) {
    const S = this._hass.states[id];
    if (!S) return;
    const a = S.attributes || {};
    const stp = parseFloat(a.step) || 1;
    const lo = a.min != null ? parseFloat(a.min) : -Infinity;
    const hi = a.max != null ? parseFloat(a.max) : Infinity;
    const cur = this._fpVal(id, parseFloat(S.state) || 0);
    const dec = (String(stp).split(".")[1] || "").length;
    let v = Math.min(hi, Math.max(lo, Math.round((cur + d * stp) / stp) * stp));
    this._fp.pend[id] = parseFloat(v.toFixed(dec));
    this._fpDraw();
  }
  _fpDraw() {
    const sr = this._popHost && this._popHost.shadowRoot;
    if (!sr || !this._fp) return;
    const c = this._config, fp = this._fp, S = this._hass.states;
    const P = LFC_PT[lfcLang(this._hass)] || LFC_PT.en;
    const L = (this._pv && this._pv.L) || LFC_TR[lfcLang(this._hass)] || LFC_TR.en;
    const old = sr.querySelector(".ov");
    const keep = old ? old.scrollTop : 0;
    const dec = (id) => { const stp = parseFloat(((S[id] || {}).attributes || {}).step) || 1; return (String(stp).split(".")[1] || "").length; };
    const hm = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
    const btn = (id, d) => `<div class="pm" data-id="${id}" data-d="${d}">${d < 0 ? "−" : "+"}</div>`;
    let title = "", inner = "";
    if (fp.kind === "comp") {
      const T = L.side, ids = this._compIds(fp.uf);
      title = T.comp + " · " + (fp.uf ? T.cu : T.cr);
      const dflt = fp.uf ? { base: 40, slope: 0.8, shift: 1, min: 30, max: 40 } : { base: 75, slope: 2, shift: 3, min: 55, max: 70 };
      const g = (k, d) => this._fpVal(ids[k], d);
      const v = { base: g("base", dflt.base), slope: g("slope", dflt.slope), shift: g("shift", dflt.shift), min: g("min", dflt.min), max: g("max", dflt.max), cut: g("cut", 22), off: g("off", 8) };
      const pv = this._pv || {}, spv = pv.sp != null ? pv.sp : 21;
      const f = (o) => Math.min(v.max, Math.max(v.min, v.base - o * v.slope + (spv - 21) * v.shift));
      const x0 = -10, x1 = Math.max(v.cut, x0 + 5), ylo = Math.min(v.min, v.max) - 6, yhi = Math.max(v.min, v.max) + 6;
      const W = 600, H = 190, a0 = 46, a1 = W - 12, b0 = 14, b1 = H - 26;
      const X = (o) => a0 + ((o - x0) / (x1 - x0)) * (a1 - a0), Y = (w) => b1 - ((w - ylo) / (yhi - ylo)) * (b1 - b0);
      const pts = []; for (let o = x0; o <= x1 + 0.001; o += 1) pts.push(X(o).toFixed(1) + "," + Y(f(o)).toFixed(1));
      const ox = pv.tOut != null ? Math.max(x0, Math.min(x1, pv.tOut)) : null;
      const dot = ox !== null ? `<circle cx="${X(ox).toFixed(1)}" cy="${Y(f(ox)).toFixed(1)}" r="7" fill="#ff7a45" stroke="#fff" stroke-width="2.5"/>` : "";
      const svg = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;margin-top:8px"><rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="rgba(255,255,255,.05)" stroke="rgba(255,200,150,.2)"/>
        <line x1="${a0}" y1="${b1}" x2="${a1}" y2="${b1}" stroke="#7a5238" stroke-width="2"/><line x1="${a0}" y1="${b0}" x2="${a0}" y2="${b1}" stroke="#7a5238" stroke-width="2"/>
        <line x1="${X(v.cut).toFixed(1)}" y1="${b0}" x2="${X(v.cut).toFixed(1)}" y2="${b1}" stroke="#b9917a" stroke-width="1.5" stroke-dasharray="5 5"/>
        <polyline points="${pts.join(" ")}" fill="none" stroke="#ff7a45" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>${dot}
        <text x="${a0}" y="${H - 8}" fill="#b9917a" font-size="12">${x0}°</text><text x="${a1}" y="${H - 8}" text-anchor="end" fill="#b9917a" font-size="12">${Math.round(x1)}°</text>
        <text x="${a0 - 6}" y="${b0 + 8}" text-anchor="end" fill="#b9917a" font-size="12">${Math.round(yhi)}</text><text x="${a0 - 6}" y="${b1}" text-anchor="end" fill="#b9917a" font-size="12">${Math.round(ylo)}</text></svg>`;
      const unit = { base: " °C", slope: "", shift: "", min: " °C", max: " °C", cut: " °C", off: " °C" };
      const keys = ["base", "slope", "shift", "min", "max", "cut"].concat(S[ids.off] ? ["off"] : []);
      inner = `<div class="fh">${P.curve}</div>${svg}` + keys.map((k) => {
        const id = ids[k], ok = !!S[id], ch = fp.pend[id] != null && Math.abs(fp.pend[id] - this._compNum(id, 0)) > 1e-9;
        return `<div class="fr ${ok ? "" : "dis"}"><div class="fl">${T[k]}<small>${T["h" + k] || ""}</small></div>${btn(id, -1)}<div class="fv ${ch ? "ch" : ""}">${ok ? v[k].toFixed(dec(id)) + unit[k] : "--"}</div>${btn(id, 1)}</div>`;
      }).join("");
    } else {
      const G = L.sch, k = fp.tab, ids = { n: "input_number.hestia_sch_n_" + k };
      title = G.title;
      const n = Math.max(1, Math.min(8, Math.round(this._fpVal(ids.n, 4))));
      const chk = (id) => fp.pend[id] != null && Math.abs(fp.pend[id] - this._compNum(id, 0)) > 1e-9;
      if (fp.mode === "5+2") inner += `<div class="tabs"><span class="chip ${k === "mf" ? "a" : ""}" data-tab="mf">${G.wd}</span><span class="chip ${k === "ss" ? "a" : ""}" data-tab="ss">${G.we}</span></div>`;
      inner += `<div class="fr ${S[ids.n] ? "" : "dis"}"><div class="fl">${P.zon}</div>${btn(ids.n, -1)}<div class="fv ${chk(ids.n) ? "ch" : ""}">${n}</div>${btn(ids.n, 1)}</div>`;
      for (let i = 1; i <= n; i++) {
        const idT = "input_number.hestia_sch_" + k + "_" + i + "_time", idP = "input_number.hestia_sch_" + k + "_" + i + "_temp";
        const t = this._fpVal(idT, 360 + 60 * i), p = this._fpVal(idP, 20);
        inner += `<div class="zr ${S[idT] ? "" : "dis"}"><span class="zn">${i}</span><div class="zg">${btn(idT, -1)}<span class="fv ${chk(idT) ? "ch" : ""}">${hm(t)}</span>${btn(idT, 1)}</div><div class="zg">${btn(idP, -1)}<span class="fv ${chk(idP) ? "ch" : ""}">${p.toFixed(1)}°</span>${btn(idP, 1)}</div></div>`;
      }
    }
    sr.innerHTML = lfcTone(`<style>${LFC_POPCSS}</style>
      <div class="ov"><div class="win" style="width:min(680px,96vw)">
        <div class="hd"><b>${lfcEsc(title)}</b><span class="x" id="x">✕</span></div>
        ${inner}
        <div class="act"><div class="bn cn" id="cn">${P.cancel}</div><div class="bn ok" id="ok">${P.apply}</div></div>
      </div></div>`, this._popAcc());
    const ov = sr.querySelector(".ov"); ov.scrollTop = keep;
    sr.querySelector("#x").addEventListener("click", () => this._popClose());
    sr.querySelector("#cn").addEventListener("click", () => this._popClose());
    ov.addEventListener("pointerdown", (e) => { if (e.target.classList.contains("ov")) this._popClose(); });
    sr.querySelectorAll("[data-id]").forEach((el) => el.addEventListener("click", () => this._fpStep(el.getAttribute("data-id"), parseFloat(el.getAttribute("data-d")))));
    sr.querySelectorAll("[data-tab]").forEach((el) => el.addEventListener("click", () => { this._fp.tab = el.getAttribute("data-tab"); this._fpDraw(); }));
    sr.querySelector("#ok").addEventListener("click", () => {
      const pend = this._fp.pend;
      this._cpend = this._cpend || {};
      Object.keys(pend).forEach((id) => {
        const cur = parseFloat(this._st(id));
        if (!isNaN(cur) && Math.abs(cur - pend[id]) < 1e-9) return;
        this._cpend[id] = pend[id];
        this._hass.callService("input_number", "set_value", { entity_id: id, value: pend[id] });
      });
      this._sig = null; this._render();
      clearTimeout(this._cpt);
      this._cpt = setTimeout(() => { this._cpend = {}; this._sig = null; this._render(); }, 4000);
      this._popClose();
    });
  }

  // ======================= v1.2.0 =======================
  _hq(ids, start, end, attrs, sig) {
    if (!ids.length || !this._hass || !this._hass.callWS) return Promise.resolve({});
    return this._hass.callWS({ type: "history/history_during_period", start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(), entity_ids: ids, minimal_response: !attrs, no_attributes: !attrs, significant_changes_only: !!sig }).catch(() => ({}));
  }
  _evs(arr) {
    const out = [];
    (arr || []).forEach((e) => {
      const ts = e.lu != null ? e.lu * 1000 : e.lc != null ? e.lc * 1000 : Date.parse(e.last_updated || e.last_changed);
      if (!isFinite(ts)) return;
      out.push([ts, e.s != null ? e.s : e.state, e.a || e.attributes || {}]);
    });
    out.sort((a, b) => a[0] - b[0]);
    return out;
  }
  // από πού ξέρουμε ότι «καίει» (ίδιος κανόνας με την κάρτα)
  _burnSrc() {
    const c = this._config || {}, S = this._hass ? this._hass.states : {};
    if (c.burner_entity && S[c.burner_entity]) {
      const st = S[c.burner_entity].state;
      if (st !== "unavailable" && st !== "unknown") return { real: true, b: c.burner_entity };
    }
    const o = { real: false };
    if (c.relay6) o.r6 = c.relay6;
    if (c.relay7) o.r7 = c.relay7;
    if (c.demand_entity) o.dem = c.demand_entity;
    else if (c.climate_entity && S[c.climate_entity]) o.cl = c.climate_entity;
    if (!o.dem && !o.cl && !o.r7) return null;
    return o;
  }
  // χρονολόγιο [[ώρα, καίει(true/false)], ...] — null αν δεν υπάρχει πηγή
  _burnTimeline(a, b) {
    const src = this._burnSrc(), c = this._config || {};
    if (!src) return Promise.resolve(null);
    const keys = ["b", "r6", "r7", "dem", "cl"].filter((k) => src[k]);
    const plain = keys.filter((k) => k !== "cl").map((k) => src[k]);
    const attr = src.cl ? [src.cl] : [];
    return Promise.all([this._hq(plain, a, b, false, false), this._hq(attr, a, b, true, false)]).then((res) => {
      const raw = Object.assign({}, res[0], res[1]);
      const th = parseFloat(c.burner_on_above), thr = isNaN(th) ? 100 : th;
      const ev = [];
      let first = null;
      keys.forEach((k) => {
        this._evs(raw[src[k]]).forEach((e) => {
          let v;
          const s = e[1];
          if (k === "b") { const n = parseFloat(s); v = !isNaN(n) ? n > thr : ["on", "heat", "heating", "true", "burning"].indexOf(String(s).toLowerCase()) >= 0; }
          else if (k === "cl") {
            const at = e[2] || {};
            if (s === "off" || s === "unavailable" || s === "unknown") v = false;
            else if (at.hvac_action === "heating") v = true;
            else if (at.hvac_action === "idle" || at.hvac_action === "off") v = false;
            else v = at.current_temperature != null && at.temperature != null && Number(at.current_temperature) < Number(at.temperature);
          } else v = s === "on";
          ev.push([e[0], k, v]);
          if (first === null || e[0] < first) first = e[0];
        });
      });
      ev.sort((x, y) => x[0] - y[0]);
      const cur = {}, tl = [];
      ev.forEach((e) => {
        cur[e[1]] = e[2];
        const on = src.real ? !!cur.b : ((!!cur.dem || !!cur.cl) && (src.r6 ? !!cur.r6 : true)) || !!cur.r7;
        if (!tl.length || tl[tl.length - 1][1] !== on) tl.push([e[0], on]);
      });
      return { tl: tl, first: first };
    }).catch(() => null);
  }
  // ώρες / ανάμματα ανά ημέρα για [a,b]
  _tlStats(tl, a, b) {
    const days = [];
    const d0 = new Date(a);
    let t = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()).getTime();
    while (t < b) {
      const d = new Date(t);
      const nx = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
      days.push({ t0: t, t1: nx, h: 0, ign: 0 });
      t = nx;
    }
    for (let i = 0; i < tl.length; i++) {
      const ts = tl[i][0], on = tl[i][1], nxt = i + 1 < tl.length ? tl[i + 1][0] : b;
      if (on) {
        const s = Math.max(ts, a), e = Math.min(nxt, b);
        if (e > s) days.forEach((d) => { const x0 = Math.max(s, d.t0), x1 = Math.min(e, d.t1); if (x1 > x0) d.h += (x1 - x0) / 3600000; });
        if (i > 0 && !tl[i - 1][1] && ts >= a && ts < b) days.forEach((d) => { if (ts >= d.t0 && ts < d.t1) d.ign++; });
      }
    }
    return days;
  }
  _hMax() {
    const v = parseFloat((this._config || {}).burner_max_hours);
    return isNaN(v) ? 6 : Math.max(0, Math.min(48, v));
  }
  // πόσες φορές άναψε την τελευταία ώρα + πόσες ώρες δουλεύει συνεχώς (ανανέωση κάθε 5 λεπτά)
  _cycLoad() {
    const c = this._config || {};
    const lim = parseFloat(c.cycles_per_hour), m = isNaN(lim) ? 5 : lim, hm = this._hMax();
    if ((!(m > 0) && !(hm > 0)) || !this._hass || !this._hass.callWS || this._cycBusy) return;
    const now = Date.now();
    if (now - (this._cycAt || 0) < 300000) return;
    if (!this._burnSrc()) return;
    this._cycBusy = true;
    this._cycAt = now;
    const span = Math.min(48, Math.max(1, hm > 0 ? hm + 1 : 1)) * 3600000;
    this._burnTimeline(now - span, now).then((r) => {
      this._cycBusy = false;
      if (!r) return;
      const n = this._tlStats(r.tl, now - 3600000, now).reduce((s, d) => s + d.ign, 0);
      const last = r.tl.length ? r.tl[r.tl.length - 1] : null;
      const hrs = last && last[1] ? (now - last[0]) / 3600000 : 0;
      const was = !!this._cyc && ((m > 0 && this._cyc.n > m) || (hm > 0 && this._cyc.hrs > hm));
      this._cyc = { n: n, hrs: hrs, at: now };
      const is = (m > 0 && n > m) || (hm > 0 && hrs > hm);
      if (is !== was) { this._sig = null; this._render(); }
    }).catch(() => { this._cycBusy = false; });
  }
  // ημέρες που φτάνει το πετρέλαιο: από την πραγματική χρήση των τελευταίων N ημερών (ανανέωση κάθε 30 λεπτά)
  _odW() {
    const n = parseFloat((this._config || {}).oil_days_window);
    return isNaN(n) ? 14 : Math.max(0, Math.min(60, Math.round(n)));
  }
  _oilDaysLoad(oil) {
    const w = this._odW();
    if (!(w > 0) || !oil || !(oil.gph > 0) || !this._hass || !this._hass.callWS || this._odBusy) return;
    const now = Date.now();
    if (now - (this._odAt || 0) < 1800000) return;
    if (!this._burnSrc()) return;
    this._odBusy = true;
    this._odAt = now;
    const a = now - w * 86400000;
    this._burnTimeline(a, now).then((r) => {
      this._odBusy = false;
      if (!r || r.first === null) return;
      const from = Math.max(a, r.first), days = (now - from) / 86400000;
      if (days < 1) return;
      const hrs = this._tlStats(r.tl, from, now).reduce((s, d) => s + d.h, 0);
      this._od = { hpd: hrs / days, days: days, at: now };
      this._sig = null; this._render();
    }).catch(() => { this._odBusy = false; });
  }
  _xtra(V) {
    const c = this._config || {}, S = this._hass ? this._hass.states : {}, out = [];
    const add = (id, l, col) => { if (!id || !S[id]) return; const v = parseFloat(S[id].state); out.push({ l: l, v: isFinite(v) ? v : null, col: col }); };
    add(c.box_boiler, V.boiler, "#ffb347");
    add(c.box_radiators, V.rads, "#ffb347");
    add(c.box_floor, V.floor, "#ffb347");
    add(c.flue_entity, V.flue, "#ff7a45");
    return out;
  }
  _dayMeans(id, a, b) {
    if (!id || !this._hass || !this._hass.callWS || !this._hass.states[id]) return Promise.resolve(null);
    const dk = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
    const fromHist = () => this._hq([id], a, b, false, true).then((raw) => {
      const sum = {}, cnt = {};
      this._evs(raw[id]).forEach((e) => { const v = parseFloat(e[1]); if (!isFinite(v)) return; const k = dk(e[0]); sum[k] = (sum[k] || 0) + v; cnt[k] = (cnt[k] || 0) + 1; });
      const o = {};
      Object.keys(sum).forEach((k) => (o[k] = sum[k] / cnt[k]));
      return o;
    });
    return this._hass.callWS({ type: "recorder/statistics_during_period", start_time: new Date(a).toISOString(), end_time: new Date(b).toISOString(), statistic_ids: [id], period: "day", types: ["mean"] }).then((res) => {
      const arr = res && res[id], o = {};
      let n = 0;
      (arr || []).forEach((e) => {
        const v = parseFloat(e.mean), t = typeof e.start === "number" ? e.start : Date.parse(e.start);
        if (!isFinite(v) || !isFinite(t)) return;
        o[dk(t + 3600000)] = v; n++;
      });
      return n ? o : fromHist();
    }).catch(() => fromHist()).catch(() => null);
  }
  _winOpen(kind, extra) {
    if (!this._hass) return;
    this._popClose();
    this._mw = { kind: kind, tab: "cur", trv: extra };
    const h = document.createElement("div");
    h.style.cssText = "position:fixed;inset:0;z-index:2147483000";
    h.attachShadow({ mode: "open" });
    document.body.appendChild(h);
    this._popHost = h;
    this._mwHost = h;
    this._popKey = (e) => { if (e.key === "Escape") this._popClose(); };
    window.addEventListener("keydown", this._popKey);
    if (kind === "month") this._moLoad("cur");
    if (kind === "cmp") this._cmpLoad();
    this._winDraw();
  }
  _moLoad(tab) {
    const c = this._config || {}, now = new Date(), y = now.getFullYear(), m = now.getMonth();
    let a, b;
    if (tab === "prev") { a = new Date(y, m - 1, 1); b = new Date(y, m, 1); }
    else if (tab === "last") { a = new Date(y - 1, m, 1); b = new Date(y - 1, m + 1, 1); }
    else { a = new Date(y, m, 1); b = now; }
    this._mo = this._mo || {};
    const old = this._mo[tab];
    if (old && (old.busy || Date.now() - old.at < 600000)) return;
    const rec = { busy: true, at: Date.now(), a: a.getTime(), b: b.getTime() };
    this._mo[tab] = rec;
    const host = this._mwHost;
    Promise.all([this._burnTimeline(rec.a, rec.b), this._dayMeans(c.outdoor_temp, rec.a, rec.b), this._dayMeans(c.flue_entity, rec.a, rec.b)]).then((r) => {
      rec.tl = r[0]; rec.out = r[1]; rec.flue = r[2]; rec.busy = false; rec.at = Date.now();
      if (this._mwHost === host) this._winDraw();
    }).catch(() => {
      rec.busy = false; rec.err = true; rec.at = 0;
      if (this._mwHost === host) this._winDraw();
    });
  }
  _winDraw() {
    const sr = this._popHost && this._popHost === this._mwHost && this._popHost.shadowRoot;
    if (!sr || !this._mw) return;
    const c = this._config || {}, S = this._hass.states, V = lfcV(this._hass).t;
    const old = sr.querySelector(".ov"), keep = old ? old.scrollTop : 0;
    let title = "", inner = "", acts = "";
    const f1 = (v, d) => (v === null || v === undefined || !isFinite(v) ? "--" : v.toFixed(d));
    if (this._mw.kind === "month") {
      title = V.moTitle;
      const tab = this._mw.tab, rec = (this._mo || {})[tab];
      inner = `<div class="tabs">${[["cur", V.tabCur], ["prev", V.tabPrev], ["last", V.tabLast]].map((x) => `<span class="chip ${x[0] === tab ? "a" : ""}" data-tab="${x[0]}">${x[1]}</span>`).join("")}</div>`;
      if (!rec || rec.busy) inner += `<div class="fh" style="margin-top:16px">${V.loading}</div>`;
      else if (rec.err) inner += `<div class="note">${V.nodata}</div>`;
      else if (!rec.tl) inner += `<div class="note">${V.noSrc}</div>`;
      else {
        const now = Date.now(), end = Math.min(rec.b, now), first = rec.tl.first;
        const days = this._tlStats(rec.tl.tl, rec.a, end);
        const gphId = "input_number.hestia_oil_gph";
        const gph = S[gphId] ? this._compNum(gphId, 0) : 0;
        const avgP = parseFloat(this._st("input_number.hestia_oil_avg_price"));
        const bs = parseFloat(c.degree_day_base), base = isNaN(bs) ? 18 : bs;
        days.forEach((d) => {
          d.has = first !== null && d.t1 > first;
          d.L = gph > 0 ? d.h * gph * 3.785 : null;
          const o = rec.out ? rec.out[d.t0] : null;
          d.o = o === undefined || o === null ? null : o;
          d.dd = d.o === null ? null : Math.max(0, base - d.o);
          const fl = rec.flue ? rec.flue[d.t0] : null;
          d.f = fl === undefined || fl === null ? null : fl;
        });
        const hv = days.filter((d) => d.has);
        if (!hv.length) inner += `<div class="note">${V.nodata}</div>`;
        else {
          const H = hv.reduce((s, d) => s + d.h, 0), I = hv.reduce((s, d) => s + d.ign, 0);
          const L = gph > 0 ? hv.reduce((s, d) => s + d.L, 0) : null;
          const dd = hv.filter((d) => d.dd !== null);
          const sumDD = dd.reduce((s, d) => s + d.dd, 0), sumLd = dd.reduce((s, d) => s + (d.L || 0), 0);
          const fv = days.filter((d) => d.f !== null);
          const tiles = [[V.hours, f1(H, 1) + " h"], [V.ign, String(I)]];
          if (L !== null) tiles.push([V.litres, f1(L, 0) + " L"]);
          if (L !== null && sumDD > 0) tiles.push([V.lpdd, f1(sumLd / sumDD, 2)]);
          if (L !== null && isFinite(avgP) && avgP > 0) tiles.push([V.cost, f1(L * avgP, 2) + " €"]);
          if (fv.length) tiles.push([V.fAvg, f1(fv.reduce((s, d) => s + d.f, 0) / fv.length, 0) + " °C"]);
          inner += `<div class="tl">${tiles.map((t) => `<div class="tile"><small>${t[0]}</small><b>${t[1]}</b></div>`).join("")}</div>`;
          // γράφημα
          const W = 640, HH = 220, a0 = 46, a1 = W - 44, b0 = 18, b1 = HH - 30, n = days.length, bw = (a1 - a0) / n;
          const val = (d) => (gph > 0 ? d.L : d.h);
          let mx = Math.max.apply(null, hv.map(val).concat([0.0001]));
          mx = mx * 1.1;
          const Y = (v) => b1 - (v / mx) * (b1 - b0);
          const od = days.filter((d) => d.o !== null);
          let omin = 0, omax = 1;
          if (od.length) { omin = Math.floor(Math.min.apply(null, od.map((d) => d.o))); omax = Math.ceil(Math.max.apply(null, od.map((d) => d.o))); if (omax - omin < 4) omax = omin + 4; }
          const YO = (v) => b1 - ((v - omin) / (omax - omin)) * (b1 - b0);
          let sv = `<rect x="0" y="0" width="${W}" height="${HH}" rx="14" fill="rgba(255,255,255,.05)" stroke="rgba(255,200,150,.2)"/><line x1="${a0}" y1="${b1}" x2="${a1}" y2="${b1}" stroke="#7a5238" stroke-width="2"/>`;
          days.forEach((d, i) => {
            if (!d.has) return;
            const v = val(d), y = Y(v);
            sv += `<rect x="${(a0 + i * bw + bw * 0.15).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${Math.max(0, b1 - y).toFixed(1)}" rx="2" fill="#ff7a45" fill-opacity=".85"/>`;
          });
          if (od.length) {
            const pts = []; days.forEach((d, i) => { if (d.o !== null) pts.push((a0 + i * bw + bw / 2).toFixed(1) + "," + YO(d.o).toFixed(1)); });
            sv += `<polyline points="${pts.join(" ")}" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
            sv += `<text x="${a1 + 6}" y="${b0 + 6}" fill="#38b6ff" font-size="12">${omax}°</text><text x="${a1 + 6}" y="${b1}" fill="#38b6ff" font-size="12">${omin}°</text>`;
          }
          sv += `<text x="${a0 - 6}" y="${b0 + 6}" text-anchor="end" fill="#b9917a" font-size="12">${f1(mx / 1.1, mx > 20 ? 0 : 1)}</text><text x="${a0 - 6}" y="${b1}" text-anchor="end" fill="#b9917a" font-size="12">0</text>`;
          [0, Math.round((n - 1) / 2), n - 1].forEach((i, k) => {
            if (!days[i]) return;
            const dt = new Date(days[i].t0);
            sv += `<text x="${(a0 + i * bw + bw / 2).toFixed(1)}" y="${HH - 8}" text-anchor="${k === 0 ? "start" : k === 2 ? "end" : "middle"}" fill="#b9917a" font-size="12">${dt.getDate()}/${dt.getMonth() + 1}</text>`;
          });
          this._mwD = days; this._mwG = { a0: a0, bw: bw, W: W, gph: gph };
          inner += `<div class="mw"><svg class="mvg" viewBox="0 0 ${W} ${HH}">${sv}<line class="mcur" x1="0" x2="0" y1="${b0}" y2="${b1}" stroke="#ffd2a6" stroke-width="1.5" stroke-dasharray="4 3" style="display:none"/><rect class="mhit" x="${a0}" y="0" width="${a1 - a0}" height="${HH}" fill="transparent"/></svg><div class="mtip"></div></div><div class="lg"><span><i style="background:#ff7a45"></i>${gph > 0 ? V.chartL : V.chartH}</span>${od.length ? `<span><i style="background:#38b6ff"></i>${V.outL}</span>` : ""}</div>`;
          if (fv.length >= 2) {
            const H2 = 120, fmin = Math.floor(Math.min.apply(null, fv.map((d) => d.f))), fmax0 = Math.ceil(Math.max.apply(null, fv.map((d) => d.f))), fmax = fmax0 - fmin < 10 ? fmin + 10 : fmax0;
            const YF = (v) => H2 - 24 - ((v - fmin) / (fmax - fmin)) * (H2 - 24 - 14);
            const pf = []; days.forEach((d, i) => { if (d.f !== null) pf.push((a0 + i * bw + bw / 2).toFixed(1) + "," + YF(d.f).toFixed(1)); });
            inner += `<div class="fh" style="margin-top:12px">${V.flueL}</div><div class="mw"><svg class="mvg" style="margin-top:6px" viewBox="0 0 ${W} ${H2}"><rect x="0" y="0" width="${W}" height="${H2}" rx="14" fill="rgba(255,255,255,.05)" stroke="rgba(255,200,150,.2)"/><polyline points="${pf.join(" ")}" fill="none" stroke="#ff7a45" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><text x="${a0 - 6}" y="20" text-anchor="end" fill="#b9917a" font-size="12">${fmax}</text><text x="${a0 - 6}" y="${H2 - 24}" text-anchor="end" fill="#b9917a" font-size="12">${fmin}</text><line class="mcur" x1="0" x2="0" y1="14" y2="${H2 - 24}" stroke="#ffd2a6" stroke-width="1.5" stroke-dasharray="4 3" style="display:none"/><rect class="mhit" x="${a0}" y="0" width="${a1 - a0}" height="${H2}" fill="transparent"/></svg><div class="mtip"></div></div>`;
          }
          const tot = days.filter((d) => d.t0 < now).length;
          if (hv.length < tot) inner += `<div class="note">${V.partial.replace("{n}", String(hv.length)).replace("{m}", String(tot))}</div>`;
        }
      }
    } else if (this._mw.kind === "cmp") {
      title = V.cmpTitle;
      inner += this._cmpInner(V, f1);
    } else if (this._mw.kind === "trv") {
      const P = LFC_PT[lfcLang(this._hass)] || LFC_PT.en, mw = this._mw;
      const r = this._rooms().filter((x) => x.i === mw.trv)[0], tid = r && r.tv ? r.tv.id : null, st = tid ? S[tid] : null;
      title = V.trvTitle + (r ? " · " + r.name : "");
      if (!st) inner = `<div class="note">${V.trvNone}</div>`;
      else {
        const a = st.attributes || {};
        const stp = parseFloat(a.target_temp_step) || parseFloat(a.target_temperature_step) || 0.5;
        const lo = isFinite(parseFloat(a.min_temp)) ? parseFloat(a.min_temp) : 5, hi = isFinite(parseFloat(a.max_temp)) ? parseFloat(a.max_temp) : 35;
        const cur = parseFloat(a.temperature), now = parseFloat(a.current_temperature), bat = parseFloat(a.battery != null ? a.battery : a.battery_level);
        if (mw.pend === undefined) mw.pend = isNaN(cur) ? null : cur;
        if (mw.pm === undefined) mw.pm = st.state;
        mw.stp = stp; mw.lo = lo; mw.hi = hi; mw.tid = tid; mw.cur = isNaN(cur) ? null : cur;
        const dec = (String(stp).split(".")[1] || "").length;
        const modes = (Array.isArray(a.hvac_modes) ? a.hvac_modes : []).filter((m) => m !== "unavailable");
        const changed = mw.pend !== null && mw.cur !== null && Math.abs(mw.pend - mw.cur) > 1e-9;
        const sb = this._sib(tid), gv = (e) => (e && S[e] && isFinite(parseFloat(S[e].state)) ? parseFloat(S[e].state) : null);
        const tiles = [];
        if (r && r.rs) tiles.push([V.trvRoom, f1(r.t, 1) + " °C"]);
        tiles.push([V.trvNow, isNaN(now) ? "--" : f1(now, 1) + " °C"], [V.trvAct, a.hvac_action ? (V.trvActs[a.hvac_action] || a.hvac_action) : "--"]);
        const bv = gv(sb && sb.bat) !== null ? gv(sb.bat) : bat;
        if (bv !== null && !isNaN(bv)) tiles.push([V.trvBat, Math.round(bv) + " %"]);
        if (gv(sb && sb.open) !== null) tiles.push([V.trvOpen, Math.round(gv(sb.open)) + " %"]);
        if (gv(sb && sb.close) !== null) tiles.push([V.trvClose, Math.round(gv(sb.close)) + " %"]);
        if (sb && sb.win && S[sb.win]) tiles.push([V.trvWin, S[sb.win].state === "on" ? V.trvWinOn : V.trvWinOff]);
        inner = `<div class="tl">${tiles.map((t) => `<div class="tile"><small>${t[0]}</small><b>${t[1]}</b></div>`).join("")}</div>`;
        inner += `<div class="fr" style="margin-top:14px"><div class="fl">${V.trvTarget}</div><div class="pm" data-tv="-1">−</div><div class="fv ${changed ? "ch" : ""}">${mw.pend === null ? "--" : mw.pend.toFixed(dec) + " °C"}</div><div class="pm" data-tv="1">+</div></div>`;
        if (modes.length) inner += `<div class="fh" style="margin-top:14px">${V.trvModeL}</div><div class="tabs">${modes.map((m) => `<span class="chip ${m === mw.pm ? "a" : ""}" data-tm="${lfcEsc(m)}">${V.trvModes[m] || lfcEsc(m)}</span>`).join("")}</div>`;
        acts = `<div class="bn cn" id="cn">${P.cancel}</div><div class="bn ok" id="tvok">${P.apply}</div>`;
      }
    } else {
      title = V.buyTitle;
      const st = S["input_text.hestia_oil_history"], raw = st && st.state !== "unavailable" && st.state !== "unknown" ? String(st.state) : "";
      const rows = raw.split(";").map((s) => {
        const p = s.split("|"), d = p[0] || "";
        if (!/^\d{6}$/.test(d)) return null;
        return { t: new Date(2000 + parseInt(d.slice(0, 2), 10), parseInt(d.slice(2, 4), 10) - 1, parseInt(d.slice(4, 6), 10)).getTime(), L: parseFloat(p[1]), P: parseFloat(p[2]) };
      }).filter((x) => x && isFinite(x.L) && isFinite(x.P));
      if (!rows.length) inner += `<div class="note">${V.empty}</div>`;
      else {
        const now = new Date(), sy = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1, ss = new Date(sy, 6, 1).getTime();
        const se = rows.filter((r) => r.t >= ss), sL = se.reduce((s, r) => s + r.L, 0), sE = se.reduce((s, r) => s + r.L * r.P, 0);
        const dstr = (t) => { const d = new Date(t); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + String(d.getFullYear()).slice(2); };
        inner += `<table class="tbl"><tr><th>${V.date}</th><th>${V.lit}</th><th>${V.price}</th><th>${V.sum}</th></tr>${rows.map((r) => `<tr><td>${dstr(r.t)}</td><td>${f1(r.L, 0)}</td><td>${f1(r.P, 3)}</td><td>${f1(r.L * r.P, 2)}</td></tr>`).join("")}<tr class="sum"><td>${V.season}</td><td>${f1(sL, 0)}</td><td>${sL > 0 ? f1(sE / sL, 3) : "--"}</td><td>${f1(sE, 2)}</td></tr></table><div class="fh" style="margin-top:10px">${V.buyNote}</div>`;
        if (rows.length >= 2) {
          const rs = rows.slice().sort((a, b) => a.t - b.t), W = 640, HH = 200, a0 = 58, a1 = W - 24, b0 = 30, b1 = HH - 32;
          const tL = rs.reduce((q, r) => q + r.L, 0), tE = rs.reduce((q, r) => q + r.L * r.P, 0), av = tL > 0 ? tE / tL : null;
          let pmin = Math.min.apply(null, rs.map((r) => r.P)), pmax = Math.max.apply(null, rs.map((r) => r.P));
          if (av !== null) { pmin = Math.min(pmin, av); pmax = Math.max(pmax, av); }
          const pad = Math.max((pmax - pmin) * 0.15, 0.01); pmin -= pad; pmax += pad;
          const t0 = rs[0].t, t1 = rs[rs.length - 1].t, X = (t) => (t1 > t0 ? a0 + ((t - t0) / (t1 - t0)) * (a1 - a0) : (a0 + a1) / 2), Y = (v) => b1 - ((v - pmin) / (pmax - pmin)) * (b1 - b0);
          const iMin = rs.reduce((k, r, i) => (r.P < rs[k].P ? i : k), 0), iMax = rs.reduce((k, r, i) => (r.P > rs[k].P ? i : k), 0);
          let pv = `<rect x="0" y="0" width="${W}" height="${HH}" rx="14" fill="rgba(255,255,255,.05)" stroke="rgba(255,200,150,.2)"/><line x1="${a0}" y1="${b1}" x2="${a1}" y2="${b1}" stroke="#7a5238" stroke-width="2"/>`;
          if (av !== null) pv += `<line x1="${a0}" y1="${Y(av).toFixed(1)}" x2="${a1}" y2="${Y(av).toFixed(1)}" stroke="#38b6ff" stroke-width="2" stroke-dasharray="6 5"/><text x="${a1}" y="${(Y(av) - 5).toFixed(1)}" text-anchor="end" fill="#38b6ff" font-size="12">${V.priceAvg} ${f1(av, 3)}</text>`;
          pv += `<polyline points="${rs.map((r) => X(r.t).toFixed(1) + "," + Y(r.P).toFixed(1)).join(" ")}" fill="none" stroke="#ff7a45" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
          rs.forEach((r, i) => {
            const show = rs.length <= 8 || i === 0 || i === rs.length - 1 || i === iMin || i === iMax;
            pv += `<circle cx="${X(r.t).toFixed(1)}" cy="${Y(r.P).toFixed(1)}" r="5" fill="#ffb347" stroke="#fff" stroke-width="1.5"/>`;
            if (show) pv += `<text x="${X(r.t).toFixed(1)}" y="${(Y(r.P) - 10).toFixed(1)}" text-anchor="${i === 0 && rs.length > 1 ? "start" : i === rs.length - 1 ? "end" : "middle"}" fill="#ffd2a6" font-size="12" font-weight="700">${f1(r.P, 3)}</text>`;
          });
          pv += `<text x="${a0 - 6}" y="${b0 + 4}" text-anchor="end" fill="#b9917a" font-size="12">${f1(pmax, 2)}</text><text x="${a0 - 6}" y="${b1}" text-anchor="end" fill="#b9917a" font-size="12">${f1(pmin, 2)}</text>`;
          pv += `<text x="${a0}" y="${HH - 8}" fill="#b9917a" font-size="12">${dstr(t0)}</text><text x="${a1}" y="${HH - 8}" text-anchor="end" fill="#b9917a" font-size="12">${dstr(t1)}</text>`;
          inner += `<div class="fh" style="margin-top:16px">${V.priceT}</div><svg class="mvg" viewBox="0 0 ${W} ${HH}" style="margin-top:6px">${pv}</svg>`;
        }
      }
    }
    sr.innerHTML = lfcTone(`<style>${LFC_POPCSS}${LFC_V12CSS}</style>
      <div class="ov"><div class="win" style="width:min(720px,96vw)">
        <div class="hd"><b>${lfcEsc(title)}</b><span class="x" id="x">✕</span></div>
        ${inner}
        <div class="act">${acts || `<div class="bn cn" id="cn">${V.close}</div>`}</div>
      </div></div>`, this._popAcc());
    const ov = sr.querySelector(".ov"); ov.scrollTop = keep;
    sr.querySelector("#x").addEventListener("click", () => this._popClose());
    sr.querySelector("#cn").addEventListener("click", () => this._popClose());
    ov.addEventListener("pointerdown", (e) => { if (e.target.classList.contains("ov")) this._popClose(); });
    if (this._mw.kind === "trv") this._trvWire(sr);
    sr.querySelectorAll("[data-tab]").forEach((el) => el.addEventListener("click", () => { this._mw.tab = el.getAttribute("data-tab"); this._moLoad(this._mw.tab); this._winDraw(); }));
    if (this._mw.kind === "cmp") this._cmpWire(sr, V);
    if (this._mw.kind === "month" && this._mwD) {
      const G = this._mwG, D = this._mwD, T = V;
      const ff = (v, d) => (v === null || v === undefined || !isFinite(v) ? "--" : v.toFixed(d));
      sr.querySelectorAll(".mw").forEach((w) => {
        const svg = w.querySelector("svg"), hit = w.querySelector(".mhit"), cur = w.querySelector(".mcur"), tip = w.querySelector(".mtip");
        const hide = () => { cur.style.display = "none"; tip.style.display = "none"; };
        const move = (e) => {
          const r = svg.getBoundingClientRect(); if (!r.width) return;
          const sc = r.width / G.W, xv = (e.clientX - r.left) / sc;
          const i = Math.floor((xv - G.a0) / G.bw), d = D[i];
          if (!d || !d.has) { hide(); return; }
          const dt = new Date(d.t0), row = (k, v) => `<div class="r"><span>${k}</span><b>${v}</b></div>`;
          let h = `<div class="d">${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}/${dt.getFullYear()}</div>`;
          h += row(T.hours, ff(d.h, 1) + " h") + row(T.ign, String(d.ign));
          if (d.L !== null) h += row(T.litres, ff(d.L, 1) + " L");
          if (d.o !== null) h += row(T.outL, ff(d.o, 1) + " °C") + row(T.ddL, ff(d.dd, 1));
          if (d.f !== null) h += row(T.flueL, ff(d.f, 0) + " °C");
          tip.innerHTML = h; tip.style.display = "block";
          const cx = (G.a0 + i * G.bw + G.bw / 2) * sc;
          cur.setAttribute("x1", String(G.a0 + i * G.bw + G.bw / 2)); cur.setAttribute("x2", String(G.a0 + i * G.bw + G.bw / 2)); cur.style.display = "";
          let left = cx + 14; if (left + tip.offsetWidth > r.width) left = cx - 14 - tip.offsetWidth;
          tip.style.left = Math.max(0, left) + "px"; tip.style.top = "8px";
        };
        hit.addEventListener("pointermove", move); hit.addEventListener("pointerdown", move);
        hit.addEventListener("pointerleave", hide); hit.addEventListener("pointercancel", hide);
      });
    }
  }

  // ---------- v1.3.0: κεφαλή καλοριφέρ (climate) ----------
  _trvWire(sr) {
    const mw = this._mw;
    sr.querySelectorAll("[data-tv]").forEach((el) => el.addEventListener("click", () => {
      if (mw.pend === null || mw.pend === undefined) return;
      const d = parseFloat(el.getAttribute("data-tv")), dec = (String(mw.stp).split(".")[1] || "").length;
      mw.pend = parseFloat(Math.min(mw.hi, Math.max(mw.lo, Math.round((mw.pend + d * mw.stp) / mw.stp) * mw.stp)).toFixed(dec));
      this._winDraw();
    }));
    sr.querySelectorAll("[data-tm]").forEach((el) => el.addEventListener("click", () => { mw.pm = el.getAttribute("data-tm"); this._winDraw(); }));
    const ok = sr.querySelector("#tvok");
    if (ok) ok.addEventListener("click", () => {
      const st = this._hass.states[mw.tid];
      if (!st) { this._popClose(); return; }
      const id = mw.tid, modeChanged = mw.pm !== st.state;
      if (modeChanged) this._hass.callService("climate", "set_hvac_mode", { entity_id: id, hvac_mode: mw.pm });
      const needT = mw.pm !== "off" && mw.pend !== null && mw.cur !== null && Math.abs(mw.pend - mw.cur) > 1e-9;
      const setT = () => this._hass.callService("climate", "set_temperature", { entity_id: id, temperature: mw.pend });
      if (needT) { if (modeChanged) setTimeout(setT, 800); else setT(); }
      this._popClose();
    });
  }

  // ---------- v1.2.0: σύγκριση σεζόν (κουμπί 📈) ----------
  _climMeans(a, b) {
    const id = (this._config || {}).climate_entity;
    if (!id || !this._hass || !this._hass.states[id]) return Promise.resolve(null);
    const dk = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
    return this._hq([id], a, b, true, false).then((raw) => {
      const sum = {}, cnt = {};
      this._evs(raw[id]).forEach((e) => { const v = parseFloat((e[2] || {}).current_temperature); if (!isFinite(v)) return; const k = dk(e[0]); sum[k] = (sum[k] || 0) + v; cnt[k] = (cnt[k] || 0) + 1; });
      const o = {};
      Object.keys(sum).forEach((k) => (o[k] = sum[k] / cnt[k]));
      return o;
    }).catch(() => null);
  }
  _cmpLoad() {
    const c = this._config || {}, now = new Date(), sy = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
    const a = new Date(sy - 1, 8, 1).getTime(), b = Date.now();
    const old = this._cm;
    if (old && (old.busy || b - old.at < 600000)) return;
    const rec = (this._cm = { busy: true, at: b, a: a, sy: sy });
    const host = this._mwHost, id = c.burner_hours_entity, S = this._hass.states;
    const dk = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
    const stat = id && S[id] && this._hass.callWS
      ? this._hass.callWS({ type: "recorder/statistics_during_period", start_time: new Date(a).toISOString(), end_time: new Date(b).toISOString(), statistic_ids: [id], period: "day", types: ["change"] }).then((res) => {
        const o = {};
        let n = 0;
        ((res && res[id]) || []).forEach((e) => {
          const v = parseFloat(e.change), t = typeof e.start === "number" ? e.start : Date.parse(e.start);
          if (isFinite(v) && v >= 0 && v <= 24.5 && isFinite(t)) { o[dk(t + 3600000)] = v; n++; }
        });
        return n ? o : null;
      }).catch(() => null)
      : Promise.resolve(null);
    const t35 = Math.max(a, b - 35 * 86400000);
    const room = c.chart_room_entity ? this._dayMeans(c.chart_room_entity, a, b) : this._climMeans(t35, b);
    Promise.all([stat, this._burnTimeline(t35, b), this._dayMeans(c.outdoor_temp, a, b), room]).then((r) => {
      const days = {}, tl = r[1];
      if (tl) this._tlStats(tl.tl, t35, b).forEach((d) => { if (tl.first !== null && d.t1 > tl.first) days[d.t0] = d.h; });
      if (r[0]) Object.keys(r[0]).forEach((k) => { days[k] = r[0][k]; });
      rec.days = Object.keys(days).map((k) => ({ t0: Number(k), h: days[k], o: r[2] && r[2][k] != null ? r[2][k] : null, r: r[3] && r[3][k] != null ? r[3][k] : null }));
      rec.stat = !!r[0]; rec.hasOut = !!(r[2] && Object.keys(r[2]).length);
      rec.busy = false; rec.at = Date.now();
      if (this._mwHost === host) this._winDraw();
    }).catch(() => {
      rec.busy = false; rec.err = true; rec.at = 0;
      if (this._mwHost === host) this._winDraw();
    });
  }
  _cmpInner(V, f1) {
    const c = this._config || {}, rec = this._cm;
    if (!rec || rec.busy) return `<div class="fh" style="margin-top:16px">${V.loading}</div>`;
    if (rec.err || !rec.days || !rec.days.length) return `<div class="note">${V.cmpNone}</div>`;
    const gph = this._hass.states["input_number.hestia_oil_gph"] ? this._compNum("input_number.hestia_oil_gph", 0) : 0;
    const bs = parseFloat(c.degree_day_base), base = isNaN(bs) ? 18 : bs, useL = gph > 0;
    const k = useL ? gph * 3.785 : 1, sy = rec.sy, nw = new Date(), lang = this._hass.language || "el";
    const today = new Date(nw.getFullYear(), nw.getMonth(), nw.getDate()).getTime();
    const cutPrev = new Date(nw.getFullYear() - 1, nw.getMonth(), nw.getDate()).getTime();
    const seasonOf = (t) => { const d = new Date(t); return d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; };
    const D = rec.days.filter((d) => d.t0 < today).map((d) => ({ t0: d.t0, h: d.h, v: d.h * k, o: d.o, r: d.r, s: seasonOf(d.t0), dd: d.o === null ? null : Math.max(0, base - d.o) }));
    let inner = "";
    if (!rec.hasOut) return `<div class="note">${V.cmpNoOut}</div>`;
    const agg = (arr) => {
      const p = arr.filter((d) => d.dd !== null), sdd = p.reduce((s, d) => s + d.dd, 0), sv = p.reduce((s, d) => s + d.v, 0), sh = p.reduce((s, d) => s + d.h, 0);
      const rr = arr.filter((d) => d.r !== null);
      return { m: sdd >= 1 ? sv / sdd : null, sdd: sdd, sv: sv, sh: sh, r: rr.length ? rr.reduce((s, d) => s + d.r, 0) / rr.length : null, n: p.length };
    };
    const cur = agg(D.filter((d) => d.s === sy)), prv = agg(D.filter((d) => d.s === sy - 1 && d.t0 < cutPrev));
    const un = useL ? V.uL : V.uH;
    const tiles = [[V.cmpThis, cur.m === null ? "--" : f1(cur.m, 2)], [V.cmpPrev, prv.m === null ? "--" : f1(prv.m, 2)]];
    if (cur.m !== null && prv.m !== null && prv.m > 0) { const pc = (cur.m / prv.m - 1) * 100; tiles.push([V.cmpDiff, (pc > 0 ? "+" : "") + f1(pc, 0) + " %"]); }
    if (cur.r !== null) tiles.push([V.cmpInThis, f1(cur.r, 1) + " °C"]);
    if (prv.r !== null) tiles.push([V.cmpInPrev, f1(prv.r, 1) + " °C"]);
    inner += `<div class="fh" style="margin-top:10px">${un}</div><div class="tl">${tiles.map((t) => `<div class="tile"><small>${t[0]}</small><b>${t[1]}</b></div>`).join("")}</div>`;
    // ---- ανά μήνα (σεζόν Σεπ–Αύγ) ----
    const order = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7], items = [];
    order.forEach((m) => {
      const yy = m >= 8 ? sy : sy + 1, py = yy - 1;
      const pick = (y) => agg(D.filter((d) => { const dt = new Date(d.t0); return dt.getMonth() === m && dt.getFullYear() === y; }));
      const A = pick(yy), B = pick(py);
      if (A.sdd < 10) A.m = null;
      if (B.sdd < 10) B.m = null;
      if (A.m !== null || B.m !== null) items.push({ m: m, A: A, B: B, lab: new Date(2000, m, 1).toLocaleDateString(lang, { month: "short" }) });
    });
    this._cmG = { bars: null, sc: null };
    if (items.length) {
      const W = 640, HH = 240, a0 = 46, a1 = W - 40, b0 = 22, b1 = HH - 32, n = items.length, gw = (a1 - a0) / n, bw = Math.min(30, gw * 0.34);
      const mx = Math.max.apply(null, items.map((i) => Math.max(i.A.m || 0, i.B.m || 0)).concat([0.0001])) * 1.15;
      const Y = (v) => b1 - (v / mx) * (b1 - b0);
      let sv = `<rect x="0" y="0" width="${W}" height="${HH}" rx="14" fill="rgba(255,255,255,.05)" stroke="rgba(255,200,150,.2)"/><line x1="${a0}" y1="${b1}" x2="${a1}" y2="${b1}" stroke="#7a5238" stroke-width="2"/>`;
      items.forEach((it, i) => {
        const cx = a0 + i * gw + gw / 2;
        if (it.B.m !== null) sv += `<rect x="${(cx - bw - 1).toFixed(1)}" y="${Y(it.B.m).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0, b1 - Y(it.B.m)).toFixed(1)}" rx="3" fill="#38b6ff" fill-opacity=".8"/>`;
        if (it.A.m !== null) sv += `<rect x="${(cx + 1).toFixed(1)}" y="${Y(it.A.m).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0, b1 - Y(it.A.m)).toFixed(1)}" rx="3" fill="#ff7a45" fill-opacity=".9"/>`;
        sv += `<text x="${cx.toFixed(1)}" y="${HH - 10}" text-anchor="middle" fill="#b9917a" font-size="12">${it.lab}</text>`;
      });
      const rv = items.map((i) => i.A.r).filter((v) => v !== null);
      if (rv.length) {
        const rmin = Math.floor(Math.min.apply(null, rv) - 1), rmax = Math.max(rmin + 4, Math.ceil(Math.max.apply(null, rv) + 1)), YR = (v) => b1 - ((v - rmin) / (rmax - rmin)) * (b1 - b0);
        const pts = []; items.forEach((it, i) => { if (it.A.r !== null) pts.push((a0 + i * gw + gw / 2).toFixed(1) + "," + YR(it.A.r).toFixed(1)); });
        sv += `<polyline points="${pts.join(" ")}" fill="none" stroke="#5cff9a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` + pts.map((p) => `<circle cx="${p.split(",")[0]}" cy="${p.split(",")[1]}" r="4" fill="#5cff9a"/>`).join("");
        sv += `<text x="${a1 + 6}" y="${b0 + 6}" fill="#5cff9a" font-size="12">${rmax}°</text><text x="${a1 + 6}" y="${b1}" fill="#5cff9a" font-size="12">${rmin}°</text>`;
      }
      sv += `<text x="${a0 - 6}" y="${b0 + 6}" text-anchor="end" fill="#b9917a" font-size="12">${f1(mx / 1.15, 1)}</text><text x="${a0 - 6}" y="${b1}" text-anchor="end" fill="#b9917a" font-size="12">0</text>`;
      this._cmG.bars = { a0: a0, gw: gw, W: W, items: items };
      inner += `<div class="fh" style="margin-top:14px">${V.monthsT}</div><div class="mw" data-k="bars"><svg class="mvg" viewBox="0 0 ${W} ${HH}">${sv}<line class="mcur" x1="0" x2="0" y1="${b0}" y2="${b1}" stroke="#ffd2a6" stroke-width="1.5" stroke-dasharray="4 3" style="display:none"/><rect class="mhit" x="${a0}" y="0" width="${a1 - a0}" height="${HH}" fill="transparent"/></svg><div class="mtip"></div></div>`;
      inner += `<div class="lg"><span><i style="background:#ff7a45"></i>${V.sThis}</span><span><i style="background:#38b6ff"></i>${V.sPrev}</span>${rv.length ? `<span><i style="background:#5cff9a"></i>${V.inL}</span>` : ""}</div>`;
    }
    // ---- διασπορά: έξω θερμοκρασία → κατανάλωση ----
    const P = D.filter((d) => d.o !== null && d.s >= sy - 1);
    if (P.length >= 3) {
      const W = 640, HH = 270, a0 = 46, a1 = W - 16, b0 = 16, b1 = HH - 34;
      let xmin = Math.floor(Math.min.apply(null, P.map((d) => d.o))), xmax = Math.ceil(Math.max.apply(null, P.map((d) => d.o)));
      if (xmax - xmin < 8) { xmax = xmin + 8; }
      const ymx = Math.max.apply(null, P.map((d) => d.v).concat([0.0001])) * 1.1;
      const X = (v) => a0 + ((v - xmin) / (xmax - xmin)) * (a1 - a0), Y = (v) => b1 - (v / ymx) * (b1 - b0);
      let sv = `<defs><clipPath id="cpl"><rect x="${a0}" y="${b0}" width="${a1 - a0}" height="${b1 - b0}"/></clipPath></defs><rect x="0" y="0" width="${W}" height="${HH}" rx="14" fill="rgba(255,255,255,.05)" stroke="rgba(255,200,150,.2)"/><line x1="${a0}" y1="${b1}" x2="${a1}" y2="${b1}" stroke="#7a5238" stroke-width="2"/><line x1="${a0}" y1="${b0}" x2="${a0}" y2="${b1}" stroke="#7a5238" stroke-width="2"/>`;
      for (let t = Math.ceil(xmin / 5) * 5; t <= xmax; t += 5) sv += `<line x1="${X(t).toFixed(1)}" y1="${b0}" x2="${X(t).toFixed(1)}" y2="${b1}" stroke="rgba(255,200,150,.1)"/><text x="${X(t).toFixed(1)}" y="${HH - 12}" text-anchor="middle" fill="#b9917a" font-size="12">${t}°</text>`;
      sv += `<text x="${a0 - 6}" y="${b0 + 6}" text-anchor="end" fill="#b9917a" font-size="12">${f1(ymx / 1.1, ymx > 20 ? 0 : 1)}</text><text x="${a0 - 6}" y="${b1}" text-anchor="end" fill="#b9917a" font-size="12">0</text>`;
      const reg = (arr, col) => {
        if (arr.length < 6) return "";
        const mxx = arr.reduce((s, d) => s + d.o, 0) / arr.length, myy = arr.reduce((s, d) => s + d.v, 0) / arr.length;
        const sxx = arr.reduce((s, d) => s + (d.o - mxx) * (d.o - mxx), 0), sxy = arr.reduce((s, d) => s + (d.o - mxx) * (d.v - myy), 0);
        if (sxx < 10) return "";
        const bb = sxy / sxx, aa = myy - bb * mxx, lo = Math.min.apply(null, arr.map((d) => d.o)), hi = Math.max.apply(null, arr.map((d) => d.o));
        return `<line clip-path="url(#cpl)" x1="${X(lo).toFixed(1)}" y1="${Y(aa + bb * lo).toFixed(1)}" x2="${X(hi).toFixed(1)}" y2="${Y(aa + bb * hi).toFixed(1)}" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-opacity=".95"/>`;
      };
      const pts = [];
      [[sy - 1, "#38b6ff", 0.55], [sy, "#ff7a45", 0.85]].forEach((q) => {
        P.filter((d) => d.s === q[0]).forEach((d) => { sv += `<circle cx="${X(d.o).toFixed(1)}" cy="${Y(d.v).toFixed(1)}" r="4.5" fill="${q[1]}" fill-opacity="${q[2]}"/>`; pts.push({ x: X(d.o), y: Y(d.v), d: d, s: q[0] }); });
      });
      sv += reg(P.filter((d) => d.s === sy - 1), "#7fd0ff") + reg(P.filter((d) => d.s === sy), "#ffb083");
      this._cmG.sc = { W: W, pts: pts, sy: sy };
      inner += `<div class="fh" style="margin-top:14px">${V.scT}</div><div class="mw" data-k="sc"><svg class="mvg" viewBox="0 0 ${W} ${HH}">${sv}<g class="mdot" style="display:none"><circle r="8" fill="none" stroke="#ffe9d6" stroke-width="2.5"/></g><rect class="mhit" x="${a0}" y="0" width="${a1 - a0}" height="${HH}" fill="transparent"/></svg><div class="mtip"></div></div>`;
      inner += `<div class="lg"><span><i style="background:#ff7a45"></i>${V.sThis}</span><span><i style="background:#38b6ff"></i>${V.sPrev}</span></div><div class="fh">${V.scNote}</div>`;
    }
    if (!rec.stat) inner += `<div class="note">${V.cmpNoStat}</div>`;
    return inner;
  }
  _cmpWire(sr, V) {
    const G = this._cmG || {}, ff = (v, d) => (v === null || v === undefined || !isFinite(v) ? "--" : v.toFixed(d));
    const gph = this._hass.states["input_number.hestia_oil_gph"] ? this._compNum("input_number.hestia_oil_gph", 0) : 0;
    const lang = this._hass.language || "el";
    sr.querySelectorAll(".mw").forEach((w) => {
      const kind = w.getAttribute("data-k"), svg = w.querySelector("svg"), hit = w.querySelector(".mhit"), cur = w.querySelector(".mcur"), dot = w.querySelector(".mdot"), tip = w.querySelector(".mtip");
      const hide = () => { if (cur) cur.style.display = "none"; if (dot) dot.style.display = "none"; tip.style.display = "none"; };
      const place = (cx) => { const r = svg.getBoundingClientRect(); let left = cx + 14; if (left + tip.offsetWidth > r.width) left = cx - 14 - tip.offsetWidth; tip.style.left = Math.max(0, left) + "px"; tip.style.top = "8px"; };
      const row = (k, v) => `<div class="r"><span>${k}</span><b>${v}</b></div>`;
      const move = (e) => {
        const r = svg.getBoundingClientRect(); if (!r.width) return;
        const sc = r.width / (kind === "bars" ? G.bars.W : G.sc.W), xv = (e.clientX - r.left) / sc, yv = (e.clientY - r.top) / sc;
        if (kind === "bars" && G.bars) {
          const B = G.bars, i = Math.floor((xv - B.a0) / B.gw), it = B.items[i];
          if (!it) { hide(); return; }
          const sy = this._cm.sy, one = (x) => (x.m === null ? "--" : ff(x.m, 2));
          let h = `<div class="d">${new Date(2000, it.m, 1).toLocaleDateString(lang, { month: "long" })}</div>`;
          h += row(`<i style="background:#ff7a45;display:inline-block;width:9px;height:9px;border-radius:5px;margin-right:6px"></i>${sy}/${String(sy + 1).slice(2)}`, one(it.A));
          if (it.A.m !== null) h += row(V.hours, ff(it.A.sh, 0) + " h") + row(V.ddL, ff(it.A.sdd, 0)) + (it.A.r !== null ? row(V.inL, ff(it.A.r, 1) + " °C") : "");
          h += row(`<i style="background:#38b6ff;display:inline-block;width:9px;height:9px;border-radius:5px;margin-right:6px"></i>${sy - 1}/${String(sy).slice(2)}`, one(it.B));
          if (it.B.m !== null) h += row(V.hours, ff(it.B.sh, 0) + " h") + row(V.ddL, ff(it.B.sdd, 0)) + (it.B.r !== null ? row(V.inL, ff(it.B.r, 1) + " °C") : "");
          tip.innerHTML = h; tip.style.display = "block";
          const cx = (B.a0 + i * B.gw + B.gw / 2);
          cur.setAttribute("x1", String(cx)); cur.setAttribute("x2", String(cx)); cur.style.display = "";
          place(cx * sc);
        } else if (kind === "sc" && G.sc) {
          let best = null, bd = 24 * 24;
          G.sc.pts.forEach((p) => { const dd = (p.x - xv) * (p.x - xv) + (p.y - yv) * (p.y - yv); if (dd < bd) { bd = dd; best = p; } });
          if (!best) { hide(); return; }
          const d = best.d, dt = new Date(d.t0);
          let h = `<div class="d">${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}/${dt.getFullYear()}</div>`;
          h += row(V.outL, ff(d.o, 1) + " °C") + row(V.hours, ff(d.h, 1) + " h");
          if (gph > 0) h += row(V.litres, ff(d.v, 1) + " L");
          if (d.r !== null) h += row(V.inL, ff(d.r, 1) + " °C");
          tip.innerHTML = h; tip.style.display = "block";
          dot.setAttribute("transform", `translate(${best.x.toFixed(1)},${best.y.toFixed(1)})`); dot.style.display = "";
          place(best.x * sc);
        }
      };
      hit.addEventListener("pointermove", move); hit.addEventListener("pointerdown", move);
      hit.addEventListener("pointerleave", hide); hit.addEventListener("pointercancel", hide);
    });
  }

  // ---------- v1.2.0: χριστουγεννιάτικο θέμα (προαιρετικό, μόνο 1 Δεκ - 6 Ιαν) ----------
  _xmasApply() {
    const c = this._config || {}, d = new Date();
    const inS = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
    this._xon = c.christmas === true && inS;
    const hc = this.shadowRoot.querySelector("ha-card");
    if (!hc || !this._xon) return;
    if (!this._xo) {
      const o = document.createElement("div");
      o.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5";
      o.innerHTML = '<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div class="xg" style="position:absolute;left:0;top:0;width:100%;height:50px"></div><div style="position:absolute;left:0;right:0;bottom:0;height:16px;background:radial-gradient(36px 14px at 20px 16px,rgba(255,255,255,.95) 97%,transparent) 0 0/44px 16px repeat-x;filter:drop-shadow(0 -2px 5px rgba(255,255,255,.45))"></div>';
      this._xo = o;
      this._xcv = o.querySelector("canvas");
    }
    hc.style.position = "relative";
    hc.appendChild(this._xo);
    this._xresize(hc.clientWidth, hc.clientHeight);
    if ((window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || this._xoff) this._xdraw(0);
    else this._xloop();
  }
  _xresize(W, H) {
    if (!(W > 0 && H > 0) || (W === this._xw && H === this._xh)) return;
    this._xw = W; this._xh = H;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      this._xcv.width = Math.max(1, Math.round(W * dpr)); this._xcv.height = Math.max(1, Math.round(H * dpr));
      this._xdpr = dpr;
      const n = Math.min(90, Math.max(20, Math.round((W * H) / 9000)));
      this._xf = [];
      for (let i = 0; i < n; i++) this._xf.push({ x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2.8, v: 22 + Math.random() * 38, ph: Math.random() * 6.28, a: 0.4 + Math.random() * 0.55 });
      // φωτάκια
      const cols = ["#ff3b3b", "#ffd23b", "#3bd1ff", "#5cff7a", "#ff7ad9"], spans = Math.max(4, Math.round(W / 150)), sw = W / spans;
      let p = "", b = "", k = 0;
      for (let i = 0; i < spans; i++) {
        const x0 = i * sw, x1 = x0 + sw;
        p += (i ? "" : `M${x0},6 `) + `Q${(x0 + x1) / 2},34 ${x1},6 `;
        for (let j = 1; j <= 4; j++) {
          const t = j / 5, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1, y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 34 + t * t * 6, col = cols[k++ % 5];
          b += `<circle cx="${x.toFixed(1)}" cy="${(y + 11).toFixed(1)}" r="9" fill="${col}" opacity=".25"/><circle cx="${x.toFixed(1)}" cy="${(y + 11).toFixed(1)}" r="5" fill="${col}"><animate attributeName="opacity" values=".55;1;.55" dur="${(1.6 + (k % 5) * 0.35).toFixed(2)}s" begin="${((k % 7) * 0.3).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
        }
      }
      this._xo.querySelector(".xg").innerHTML = `<svg width="${W}" height="50" viewBox="0 0 ${W} 50"><path d="${p}" fill="none" stroke="#1f4a2a" stroke-width="3"/>${b}</svg>`;
  }
  _xdraw(dt) {
    const cv = this._xcv; if (!cv) return;
    if (cv.clientWidth > 0 && cv.clientHeight > 0 && (cv.clientWidth !== this._xw || cv.clientHeight !== this._xh)) this._xresize(cv.clientWidth, cv.clientHeight);
    if (!this._xf) return;
    const ctx = cv.getContext("2d"), W = cv.width, H = cv.height, dpr = this._xdpr || 1;
    ctx.clearRect(0, 0, W, H);
    this._xt = (this._xt || 0) + dt;
    this._xf.forEach((f) => {
      f.y += (f.v * dt) / 1000 / (this._xh || 1);
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      const x = (f.x + Math.sin(this._xt / 1500 + f.ph) * 0.006) * W, y = f.y * H;
      ctx.beginPath(); ctx.arc(x, y, f.r * dpr, 0, 6.2832); ctx.fillStyle = "rgba(255,255,255," + f.a + ")"; ctx.fill();
    });
  }
  _xloop() {
    if (this._xl) return;
    let last = performance.now(), cnt = 0, slow = 0;
    const f = (t) => {
      if (!this.isConnected || !this._xon) { this._xl = 0; return; }
      const dt = Math.min(100, t - last); last = t;
      this._xdraw(dt);
      cnt++; if (dt > 45) slow++;
      if (cnt >= 90) { if (slow > 45) { this._xoff = true; this._xl = 0; return; } cnt = 0; slow = 0; }
      this._xl = requestAnimationFrame(f);
    };
    this._xl = requestAnimationFrame(f);
  }

  // ---------- v1.2.0: εφέ καιρού (προαιρετικά, χωριστά από τα Χριστούγεννα) ----------
  _wxMode() {
    const c = this._config || {};
    if (c.weather_effects !== true) return null;
    if (c.weather_effects_test && c.weather_effects_test !== "auto") return c.weather_effects_test;
    const w = this._wx(true);
    return w ? w.key : null;
  }
  _wxParams(k) {
    const P = { dark: 0, rain: 0, snow: 0, fog: 0, flash: false, hail: false };
    switch (k) {
      case "partlycloudy": P.dark = 0.08; break;
      case "cloudy": P.dark = 0.2; break;
      case "rainy": P.dark = 0.2; P.rain = 1; break;
      case "pouring": P.dark = 0.28; P.rain = 2; break;
      case "hail": P.dark = 0.28; P.rain = 2; P.hail = true; break;
      case "lightning": P.dark = 0.3; P.rain = 3; P.flash = true; break; // στα ελληνικά «καταιγίδα» = δυνατή βροχή + κεραυνοί
      case "lightning-rainy": P.dark = 0.3; P.rain = 3; P.flash = true; break;
      case "snowy": P.dark = 0.1; P.snow = 1; break;
      case "snowy-rainy": P.dark = 0.14; P.snow = 1; P.rain = 1; break;
      case "fog": P.fog = 1; P.dark = 0.06; break;
      default: return null;
    }
    return P;
  }
  _wxApply() {
    const hc = this.shadowRoot && this.shadowRoot.querySelector("ha-card");
    const k = this._wxMode();
    const P = k ? this._wxParams(k) : null;
    if (P && P.snow && this._xon) P.snow = 0; // τα Χριστούγεννα ήδη ρίχνουν χιόνι
    if (!hc || !P) {
      if (this._wo && this._wo.parentNode) this._wo.parentNode.removeChild(this._wo);
      this._wkey = ""; this._wP = null; this._wtok = (this._wtok || 0) + 1; clearTimeout(this._wfT); this._wfT = 0;
      return;
    }
    if (!this._wo) {
      const o = document.createElement("div");
      o.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4;border-radius:inherit";
      o.innerHTML = '<style>@keyframes wfog{0%,100%{transform:translateX(0)}50%{transform:translateX(-6%)}}@keyframes wfl{0%,100%{opacity:0}8%{opacity:.2}18%{opacity:.03}28%{opacity:.13}45%{opacity:0}}</style>'
        + '<div class="wd" style="position:absolute;inset:0;background:#0b1422;opacity:0;transition:opacity 2.5s"></div>'
        + '<div class="wg" style="position:absolute;inset:-5% -10%;opacity:0;transition:opacity 2.5s;background:radial-gradient(60% 40% at 25% 30%,rgba(210,220,230,.30),transparent 70%),radial-gradient(55% 45% at 75% 65%,rgba(210,220,230,.26),transparent 70%),radial-gradient(70% 30% at 50% 90%,rgba(220,228,236,.24),transparent 70%);animation:wfog 22s ease-in-out infinite"></div>'
        + '<div class="wf" style="position:absolute;inset:0;background:#dfe9ff;opacity:0"></div>'
        + '<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>';
      this._wo = o; this._wcv = o.querySelector("canvas");
    }
    if (this._wo.parentNode !== hc) { hc.style.position = "relative"; hc.appendChild(this._wo); this._wsz = ""; }
    const key = JSON.stringify(P);
    if (key !== this._wkey) {
      this._wkey = key; this._wP = P; this._wsz = "";
      this._wo.querySelector(".wd").style.opacity = String(P.dark);
      this._wo.querySelector(".wg").style.opacity = P.fog ? "1" : "0";
      const cx = this._wcv.getContext("2d"); cx.clearRect(0, 0, this._wcv.width, this._wcv.height);
      clearTimeout(this._wfT); this._wfT = 0;
    }
    const still = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || this._woff;
    if (P.flash && !still && !this._wfT) this._wFlash();
    if ((P.rain || P.snow) && !still) this._wLoop(); else if (P.rain || P.snow) this._wDraw(0);
  }
  _wFlash() {
    clearTimeout(this._wfT);
    this._wfT = setTimeout(() => {
      if (!this.isConnected || !this._wP || !this._wP.flash) { this._wfT = 0; return; }
      const f = this._wo.querySelector(".wf"); f.style.animation = "none"; void f.offsetWidth; f.style.animation = "wfl .9s ease-out";
      this._wFlash();
    }, 9000 + Math.random() * 14000);
  }
  _wResize(W, H) {
    const P = this._wP, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this._wsz = W + "x" + H; this._ww = W; this._wh = H; this._wdpr = dpr;
    this._wcv.width = Math.max(1, Math.round(W * dpr)); this._wcv.height = Math.max(1, Math.round(H * dpr));
    this._wr = []; this._ws = [];
    if (P.rain) {
      const n = Math.max(30, Math.min(320, Math.round((W * H) / (P.rain === 3 ? 3200 : P.rain === 2 ? 4200 : 9000))));
      for (let i = 0; i < n; i++) this._wr.push({ x: Math.random() * W, y: Math.random() * H, l: 10 + Math.random() * 10, v: (P.rain === 3 ? 1050 : P.rain === 2 ? 900 : 650) + Math.random() * 300 });
    }
    if (P.snow) {
      const n = Math.max(18, Math.min(80, Math.round((W * H) / 12000)));
      for (let i = 0; i < n; i++) this._ws.push({ x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 2.2, v: 20 + Math.random() * 30, ph: Math.random() * 6.28 });
    }
  }
  _wDraw(dt) {
    const cv = this._wcv, P = this._wP; if (!cv || !P) return;
    const W = cv.clientWidth, H = cv.clientHeight; if (!(W > 0 && H > 0)) return;
    if (this._wsz !== W + "x" + H) this._wResize(W, H);
    const ctx = cv.getContext("2d"), dpr = this._wdpr || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    this._wt = (this._wt || 0) + dt;
    if (P.rain) {
      ctx.strokeStyle = P.hail ? "rgba(255,255,255,.55)" : "rgba(180,205,255,.38)"; ctx.lineWidth = P.hail ? 2.2 : 1.1; ctx.lineCap = "round"; ctx.beginPath();
      this._wr.forEach((d) => {
        d.y += (d.v * dt) / 1000; d.x -= (d.v * 0.18 * dt) / 1000;
        if (d.y > H + 20 || d.x < -20) { d.y = -d.l - Math.random() * 40; d.x = Math.random() * (W + 80); }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.18, d.y - d.l);
      });
      ctx.stroke();
    }
    if (P.snow) {
      ctx.fillStyle = "rgba(255,255,255,.75)";
      this._ws.forEach((f) => {
        f.y += (f.v * dt) / 1000;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(f.x + Math.sin(this._wt / 1500 + f.ph) * 6, f.y, f.r, 0, 6.2832); ctx.fill();
      });
    }
  }
  _wLoop() {
    const tok = (this._wtok = (this._wtok || 0) + 1);
    let last = performance.now(), cnt = 0, slow = 0;
    const f = (t) => {
      if (tok !== this._wtok || !this.isConnected || !this._wP) return;
      const dt = Math.min(100, t - last); last = t;
      this._wDraw(dt);
      cnt++; if (dt > 45) slow++;
      if (cnt >= 90) { if (slow > 45) { this._woff = true; return; } cnt = 0; slow = 0; }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  getCardSize() {
    return 12;
  }

  _st(id) {
    if (!id || !this._hass) return undefined;
    const s = this._hass.states[id];
    return s ? s.state : undefined;
  }
  _on(id) {
    return this._st(id) === "on";
  }
  _num(id) {
    const v = parseFloat(this._st(id));
    return isNaN(v) ? null : v;
  }
  // Κουμπιά ΣΩΜΑΤΑ / ΕΝΔΟΔΑΠΕΔΙΑ: με οντότητα -> ακολουθεί την οντότητα, αλλιώς θυμάται την επιλογή στον browser
  // Δουλεύει ένα τη φορά: όταν ανοίγει το ένα, κλείνει το άλλο.
  _loadLs() {
    if (this._ls) return;
    this._ls = {};
    try {
      const raw = window.localStorage.getItem("lfc_sel");
      if (raw) this._ls = JSON.parse(raw) || {};
    } catch (e) {}
  }
  // true = το νερό πάει στα ενδοδάπεδα, false = στα σώματα (πάντα ανοιχτό ΑΚΡΙΒΩΣ ένα κύκλωμα)
  _ufRaw() {
    const c = this._config || {};
    if (!c.has_underfloor) return false;
    if (!c.has_radiators) return true;
    if (c.underfloor_entity) return this._on(c.underfloor_entity);
    this._loadLs();
    return this._ls.uf === true;
  }
  _ufMax() {
    const v = parseFloat((this._config || {}).underfloor_max_temp);
    return isNaN(v) ? 40 : v;
  }
  _notify(msg) {
    this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: msg, duration: 6000 }, bubbles: true, composed: true }));
  }
  _pick(key) {
    const c = this._config;
    const L = LFC_TR[lfcLang(this._hass)];
    const wantUf = key === "uf";
    if (wantUf) {
      if (!c.has_underfloor) return;
      const tSup = this._num(c.supply_temp);
      if (tSup !== null && tSup > this._ufMax()) {
        this._notify(L.ufLimit.replace("{max}", String(this._ufMax())).replace("{now}", tSup.toFixed(1)));
        return;
      }
    } else if (!c.has_radiators) return;
    if (c.underfloor_entity) {
      this._hass.callService(c.underfloor_entity.split(".")[0], wantUf ? "turn_on" : "turn_off", { entity_id: c.underfloor_entity });
    } else {
      this._loadLs();
      this._ls.uf = wantUf;
      try { window.localStorage.setItem("lfc_sel", JSON.stringify(this._ls)); } catch (e) {}
    }
    this._sig = null;
    this._render();
  }
  // Καιρός: το weather_entity της κάρτας, αλλιώς αυτόματα ο καιρός της περιοχής του Home Assistant (weather.home ή η πρώτη weather.*)
  _wxId(force) {
    const c = this._config || {};
    if ((c.show_weather === false && !force) || !this._hass) return null;
    const S = this._hass.states;
    if (c.weather_entity) return S[c.weather_entity] ? c.weather_entity : null;
    if (this._wxAuto && S[this._wxAuto]) return this._wxAuto;
    const now = Date.now();
    if (this._wxScan && now - this._wxScan < 60000) return null;
    this._wxScan = now;
    const ids = Object.keys(S).filter((k) => k.indexOf("weather.") === 0).sort();
    this._wxAuto = ids.indexOf("weather.home") >= 0 ? "weather.home" : ids.find((k) => /home/.test(k)) || ids[0] || null;
    return this._wxAuto;
  }
  _wx(force) {
    const id = this._wxId(force);
    if (!id) return null;
    let st = this._st(id);
    if (!st || !LFC_TR.en.wx[st]) return null;
    const sun = this._hass.states["sun.sun"];
    const night = st === "clear-night" || !!(sun && sun.state === "below_horizon");
    if (st === "sunny" && night) st = "clear-night";
    return { key: st, night: night };
  }
  _fmt(v) {
    return v === null ? "--" : v.toFixed(1) + " °C";
  }

  _render() {
    if (!this._config || !this._hass || !this.shadowRoot) return;
    const c = this._config;
    const lang = lfcLang(this._hass);
    const L = LFC_TR[lang];

    // Heating demand: the demand_entity if set, otherwise worked out from the room thermostat (climate) itself
    let heating = false;
    if (c.demand_entity) heating = this._on(c.demand_entity);
    else if (c.climate_entity && this._hass.states[c.climate_entity]) {
      const cs = this._hass.states[c.climate_entity], ca = cs.attributes || {};
      if (cs.state === "off" || cs.state === "unavailable" || cs.state === "unknown") heating = false;
      else if (ca.hvac_action === "heating") heating = true;
      else if (ca.hvac_action === "idle" || ca.hvac_action === "off") heating = false;
      else heating = ca.current_temperature != null && ca.temperature != null && Number(ca.current_temperature) < Number(ca.temperature);
    }
    const r6 = c.relay6 ? this._on(c.relay6) : false;
    const r7 = c.relay7 ? this._on(c.relay7) : false;
    const turbo = (c.turbo_entity ? this._on(c.turbo_entity) : false) || r7;
    const trioActive = !!(c.has_triodos && c.has_radiators && c.has_boiler);

    const tSupNow = this._num(c.supply_temp);
    // ασφάλεια: αν το νερό ξεπεράσει το όριο, η ενδοδάπεδια δεν μπορεί να είναι ενεργή (όταν υπάρχουν και σώματα)
    const ufBlocked = !!c.has_underfloor && tSupNow !== null && tSupNow > this._ufMax();
    const selUf = !!c.has_underfloor && this._ufRaw() && !(ufBlocked && c.has_radiators);
    const selRad = !!c.has_radiators && !selUf;
    const radFlow = !!c.has_radiators && heating && selRad;
    const ufFlow = !!c.has_underfloor && heating && selUf;
    // Η ζήτηση θέρμανσης έχει προτεραιότητα: όταν τα σώματα (ή η ενδοδάπεδια) ζητούν ζέστη, το νερό πάει ΜΟΝΟ εκεί, ακόμα κι αν το Turbo είναι ακόμα ενεργό
    const boilFlow = !!c.has_boiler && turbo && !(radFlow || ufFlow);
    // «Καίει»: από τις εντολές (ενδεικτικό). Αν υπάρχει προαιρετικός αισθητήρας καύσης/καπνοδόχου, αυτός έχει προτεραιότητα.
    let burnReal = false, burnRealOn = false;
    if (c.burner_entity && this._hass.states[c.burner_entity]) {
      const bs = this._hass.states[c.burner_entity].state;
      if (bs !== "unavailable" && bs !== "unknown") {
        burnReal = true;
        const bn = parseFloat(bs), th = parseFloat(c.burner_on_above);
        burnRealOn = !isNaN(bn) ? bn > (isNaN(th) ? 100 : th) : ["on", "heat", "heating", "true", "burning"].indexOf(String(bs).toLowerCase()) >= 0;
      }
    }
    const burning = burnReal ? burnRealOn : (heating && (c.relay6 ? r6 : true)) || r7;

    const tOut = this._num(c.outdoor_temp);
    const tSup = this._num(c.supply_temp);
    const tRet = this._num(c.return_temp);
    const tBoi = this._num(c.boiler_temp);
    const wx = this._wx();

    const cl = c.climate_entity && this._hass.states[c.climate_entity] ? this._hass.states[c.climate_entity].attributes || {} : null;
    const spRaw = cl ? parseFloat(cl.temperature) : NaN;
    const spNow = isNaN(spRaw) ? null : spRaw;
    const roomRaw = cl ? parseFloat(cl.current_temperature) : NaN;
    const room = isNaN(roomRaw) ? null : roomRaw;
    // κυκλοφορητής (μόνο στο σχέδιο): γυρίζει όταν η εξαγωγή είναι 40°C ή περισσότερο, σταματά κάτω από 40°C. Δείχνεται ανεξάρτητα από τη ζήτηση, γιατί το νερό κυκλοφορεί και με τον καυστήρα σβηστό
    const onTv = parseFloat(c.circulator_on_temp);
    const onT = isNaN(onTv) ? 40 : onTv;
    this._circ = tSup !== null && tSup >= onT;
    const circ = c.circulator_entity ? this._on(c.circulator_entity) : !!this._circ;
    const tTarget = this._num(c.target_temp);
    const sp = this._pending != null ? this._pending : spNow;

    const ufCurve = !!c.has_underfloor && (selUf || !c.has_radiators);
    const cmp = !c.relay6 && !c.relay7 && !c.turbo_entity ? null : this._compVals(ufCurve); // no relay = the card cannot control the boiler, so no compensation panel

    const oil = this._oilVals();
    const V12 = lfcV(this._hass).t;
    const xt = this._xtra(V12);
    const XH = xt.length ? 112 : 0;
    // ---------- προειδοποίηση εκκίνησης: καίει αλλά η εξαγωγή δεν φτάνει τη θερμοκρασία του κυκλοφορητή ----------
    const wmv = parseFloat(c.warn_minutes);
    const wMin = isNaN(wmv) ? 3 : Math.max(0, Math.min(5, wmv));
    clearTimeout(this._warnT);
    let warnStart = false, warnMin = 0;
    if (!burning) this._burnSince = null;
    else if (!this._burnSince) this._burnSince = Date.now();
    if (wMin > 0 && burning && tSup !== null && tSup < onT) {
      // από πότε καίει: από το HA (last_changed) αν υπάρχει, αλλιώς από τη στιγμή που το είδε η κάρτα
      const lc = (id) => { const e = id && this._hass.states[id]; const d = e && e.last_changed ? Date.parse(e.last_changed) : NaN; return isNaN(d) ? null : d; };
      const cand = burnReal ? (isNaN(parseFloat(this._hass.states[c.burner_entity].state)) ? [lc(c.burner_entity)] : []) : r7 ? [lc(c.relay7)] : [lc(c.relay6), lc(c.demand_entity)];
      const known = cand.filter((x) => x !== null);
      const since = known.length ? Math.max.apply(null, known) : this._burnSince;
      const left = since + wMin * 60000 - Date.now();
      if (left <= 0) { warnStart = true; warnMin = Math.max(1, Math.floor((Date.now() - since) / 60000)); }
      else this._warnT = setTimeout(() => { this._sig = null; this._render(); }, left + 400);
    }
    this._chLoad();
    this._cycLoad();
    this._oilDaysLoad(oil);
    const GL = c.theme === "glass";
    const PT = LFC_PT[lang] || LFC_PT.en;
    const roomsL = this._rooms();
    this._burning = burning;
    const alerts = c.show_alerts === false ? [] : this._alerts(PT, L, oil);
    const awayI = this._awayInfo(), awayOn = awayI.exists && awayI.on;
    this._heating = heating;
    const sig = JSON.stringify([GL, roomsL, this._chRange, this._chAt, warnStart, warnMin, oil, this._schVals(), new Date().getMinutes(), cmp, wx ? wx.key + (wx.night ? "n" : "d") : "", ufBlocked, this._st(c.triodos_entity), this._st(c.triodos_uf_entity), selRad, selUf, lang, tTarget, circ, sp, room, c, heating, r6, r7, turbo, radFlow, ufFlow, boilFlow, burning, tOut, tSup, tRet, tBoi, alerts, awayOn, xt, this._od && this._od.hpd, this._odW()]);
    if (sig === this._sig) return;
    this._sig = sig;

    const t = (v) => (v === null ? "--" : v.toFixed(1));

    // ---------- διάταξη ----------
    const rows = [];
    if (c.has_boiler) rows.push({ kind: "boil", flow: boilFlow, label: L.boilerBox });
    // Χωρίς ζήτηση αλλά με ζεστό νερό (εξαγωγή >= 40°C) ο κυκλοφορητής γυρίζει και το νερό πάει στη βάνα που είναι ανοιχτή (υπολειπόμενη ζέστη λέβητα)
    const idleRad = !!c.has_radiators && selRad && !boilFlow && !heating && circ;
    const idleUf = !!c.has_underfloor && selUf && !boilFlow && !heating && circ;
    if (c.has_radiators) rows.push({ kind: "rad", flow: radFlow || idleRad, idle: idleRad, label: L.radiators });
    if (c.has_underfloor) rows.push({ kind: "uf", flow: ufFlow || idleUf, idle: idleUf, label: L.underfloor });
    const RH = 200, GAP = 36, RY0 = 210, RX = 640, RW = 310;
    rows.forEach((r, i) => (r.y = RY0 + i * (RH + GAP)));
    rows.forEach((r) => (r.pf = r.flow && circ));
    const rowsEnd = rows.length ? RY0 + rows.length * (RH + GAP) - GAP : RY0 + 200;
    const cy = Math.max((RY0 + rowsEnd) / 2, 410);
    const bodyBottom = Math.max(rowsEnd, cy + 190);
    const CH = cmp ? (this._hass.states[cmp.ids.off] ? 450 : 360) : 0;
    const yc = bodyBottom + 30;
    const selN = (c.has_radiators ? 1 : 0) + (c.has_underfloor ? 1 : 0);
    // Minimal setup (no relays, no Turbo): only sensors + thermostat -> hide the empty plates and the Turbo hint
    const noCtl = !c.relay6 && !c.relay7 && !c.turbo_entity;
    const showSel = selN > 0 && !(noCtl && selN < 2);
    // Ισορροπία στηλών: το διάγραμμα παίρνει ύψος ώστε η δεξιά στήλη να τελειώνει εκεί που τελειώνει η αριστερή.
    // Αν δεν αρκεί, το πάνελ πετρελαίου μεγαλώνει λίγο (ισομοιρασμένα).
    const KH = (noCtl ? (showSel ? 174 : 84) : (showSel ? 190 : 104) + 92) + 28; // H - yb
    const schE = this._schVals();
    const SHe = schE ? (schE.mode === "5+2" ? 190 : 140) + Math.ceil(schE.n / 2) * 48 + 14 + 64 : 0;
    const chWant = c.show_chart !== false && !!this._chData && !!this._hass.callWS;
    const rightBase = (cmp ? CH - 8 : 0) + SHe;
    const leftBase = (yc - 8) + (KH + 8) + (oil ? 302 : 0) + XH;
    let CHHe = 0, oilEx = 0;
    if (chWant) {
      CHHe = Math.max(340, Math.min(560, leftBase - rightBase));
      oilEx = oil ? Math.max(0, Math.min(260, rightBase + CHHe - leftBase)) : 0;
    }
    const OH = oil ? 310 + oilEx : 0;
    const yb = bodyBottom + 40 + CH + OH;
    const ty = yb + (showSel ? 190 : 104);
    const H = (noCtl ? (showSel ? yb + 174 : yb + 84) : ty + 92) + 28;
    const supY = cy - 100, retY = cy + 100;

    // ---------- σωλήνες ----------
    let pipes = "";
    const pipe = (d, flow, cold) => {
      const mid = flow ? (cold ? "#2aa7e6" : "#ff5a36") : "#59616b";
      let s = `<path d="${d}" class="p-out"/><path d="${d}" class="p-mid" style="stroke:${mid}"/><path d="${d}" class="p-hi"/>`;
      if (flow) s += `<path d="${d}" class="p-flow"/>`;
      return s;
    };
    [false, true].forEach((flowPass) => {
      rows.filter((r) => !!r.pf === flowPass).forEach((r) => {
        pipes += pipe(`M360 ${supY} H500 V${r.y + 60} H${RX}`, r.pf, false);
        pipes += pipe(`M${RX} ${r.y + 140} H540 V${retY} H360`, r.pf, true);
      });
    });
    if (!rows.length) pipes += pipe(`M360 ${supY} H500`, false, false);
    const anyFlow = rows.some((r) => r.pf);
    const waiting = rows.some((r) => r.flow) && !circ;

    // ---------- βοηθητικά σχέδια ----------
    const plate = (x, y, w, h, title, val, unit, hot) => `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" class="plate"/>
      <text x="${x + w / 2}" y="${y + 17}" text-anchor="middle" class="pt">${title}</text>
      <text x="${x + w / 2}" y="${y + h - 10}" text-anchor="middle" class="pv ${hot ? "hot" : ""}">${val}<tspan class="pu"> ${unit}</tspan></text>`;

    const nipple = (x, y, dir) => `
      <rect x="${dir > 0 ? x : x - 22}" y="${y - 11}" width="22" height="22" rx="4" fill="url(#gBrass)" stroke="#3b3320" stroke-width="1.5"/>
      <rect x="${dir > 0 ? x + 6 : x - 16}" y="${y - 11}" width="2.5" height="22" fill="#00000044"/>
      <rect x="${dir > 0 ? x + 12 : x - 10}" y="${y - 11}" width="2.5" height="22" fill="#00000044"/>`;

    // ---------- ΔT (εξαγωγή − εισαγωγή): στο κενό κάτω από τον μπλε σωλήνα ----------
    let dtSvg = "";
    if (tSup !== null && tRet !== null) {
      const dT = tSup - tRet;
      const dw = rows.length >= 3 ? 108 : 150;
      const dx = 372, dy = retY + 16;
      const dcol = dT >= 0 ? "#38d27a" : "#ffb347";
      dtSvg = `
        <rect x="${dx}" y="${dy}" width="${dw}" height="60" rx="10" fill="#0d1013" style="stroke:${dcol}" stroke-width="2.5"/>
        <text x="${dx + dw / 2}" y="${dy + 28}" text-anchor="middle" style="fill:${dcol};font:700 ${dw > 130 ? 22 : 18}px 'Courier New',monospace">ΔT ${dT >= 0 ? "+" : ""}${dT.toFixed(1)}<tspan style="font-size:13px"> °C</tspan></text>
        <text x="${dx + dw / 2}" y="${dy + 47}" text-anchor="middle" style="fill:#9fb0bf;font:500 ${dw > 130 ? 12 : 10}px sans-serif">${L.dtSub}</text>`;
    }

    // ---------- λέβητας ----------
    const bx = 50, by = cy - 190, bw = 310, bh = 380;
    const wcx = bx + bw / 2, wcy = cy - 20;
    const ringCol = burning ? "#ff4a1c" : "#4a5059";
    const flameG = burning
      ? `<g class="fl" style="transform-origin:${wcx}px ${wcy + 48}px">
           <path d="M${wcx} ${wcy + 48} C${wcx - 52} ${wcy + 20} ${wcx - 30} ${wcy - 10} ${wcx - 14} ${wcy - 52} C${wcx - 2} ${wcy - 22} ${wcx + 38} ${wcy - 8} ${wcx + 44} ${wcy + 24} C${wcx + 48} ${wcy + 40} ${wcx + 20} ${wcy + 48} ${wcx} ${wcy + 48} Z" fill="url(#gFlame)"/>
           <path d="M${wcx} ${wcy + 46} C${wcx - 26} ${wcy + 28} ${wcx - 14} ${wcy + 4} ${wcx - 2} ${wcy - 20} C${wcx + 12} ${wcy + 4} ${wcx + 28} ${wcy + 18} ${wcx + 18} ${wcy + 38} C${wcx + 12} ${wcy + 46} ${wcx + 6} ${wcy + 46} ${wcx} ${wcy + 46} Z" fill="#ffd36a" opacity=".92"/>
         </g>`
      : `<path d="M${wcx} ${wcy + 40} C${wcx - 40} ${wcy + 16} ${wcx - 22} ${wcy - 6} ${wcx - 10} ${wcy - 38} C${wcx} ${wcy - 14} ${wcx + 30} ${wcy - 4} ${wcx + 34} ${wcy + 20} C${wcx + 36} ${wcy + 34} ${wcx + 16} ${wcy + 40} ${wcx} ${wcy + 40} Z" fill="#3a4048" opacity=".7"/>`;
    const boilerSvg = `
      ${burning ? `<circle cx="${wcx}" cy="${wcy}" r="118" fill="url(#gGlow)" class="glow"/>` : ""}
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="22" fill="url(#gMetal)" stroke="#0b0d10" stroke-width="3"/>
      <rect x="${bx + 6}" y="${by + 6}" width="${bw - 12}" height="${bh - 12}" rx="17" fill="none" stroke="#ffffff18" stroke-width="2"/>
      <rect x="${bx + 70}" y="${by + 16}" width="${bw - 140}" height="34" rx="9" class="plate"/>
      <text x="${wcx}" y="${by + 40}" text-anchor="middle" class="ttl">${lfcEsc(String(c.name || L.defaultName).toUpperCase())}</text>
      <circle cx="${wcx}" cy="${wcy}" r="88" fill="#15181c" stroke="#05070a" stroke-width="4"/>
      <circle cx="${wcx}" cy="${wcy}" r="80" fill="url(#gWin)" stroke="${ringCol}" stroke-width="5" ${burning ? 'class="ring"' : ""}/>
      ${flameG}
      ${plate(bx + 14, cy + 78, 138, 58, L.supply, t(tSup), "°C", burning)}
      ${plate(bx + bw - 152, cy + 78, 138, 58, L.ret, t(tRet), "°C", false)}
      ${c.target_temp && !noCtl ? `<text x="${wcx}" y="${cy + 158}" text-anchor="middle" class="sub" style="fill:#ff9a6b">${L.requested}: ${tTarget === null || tTarget <= 0 ? L.noRequest : t(tTarget) + " °C"}</text>` : ""}
      ${c.boiler_temp ? `<text x="${wcx}" y="${cy + 178}" text-anchor="middle" class="sub">${L.bodyTemp}: ${t(tBoi)} °C</text>` : ""}
      ${nipple(bx + bw, supY, 1)}${nipple(bx + bw, retY, 1)}
      ${dtSvg}`;

    // ---------- κυκλοφορητής ----------
    const circX = 430;
    const circSvg = `
      <g transform="translate(${circX} ${supY})">
        ${waiting ? `<text x="0" y="52" text-anchor="middle" class="sub" style="fill:#ffb199">${L.waiting40.replace("40", String(onT))}</text>` : ""}
        <circle r="27" fill="url(#gMetal)" stroke="#0b0d10" stroke-width="3"/>
        <circle r="19" fill="#15181c"/>
        <g class="${circ && anyFlow ? "spin" : ""}" style="transform-box:fill-box;transform-origin:center">
          <path d="M0 0 L-4 -17 A17 17 0 0 1 12 -12 Z" fill="${circ && anyFlow ? "#38d27b" : "#6b7280"}"/>
          <path d="M0 0 L-4 -17 A17 17 0 0 1 12 -12 Z" fill="${circ && anyFlow ? "#38d27b" : "#6b7280"}" transform="rotate(120)"/>
          <path d="M0 0 L-4 -17 A17 17 0 0 1 12 -12 Z" fill="${circ && anyFlow ? "#38d27b" : "#6b7280"}" transform="rotate(240)"/>
        </g>
      </g>`;

    // ---------- τρίοδος (μόνο γραφικό: δείχνει πού πάει το νερό) ----------
    let trio = "";
    if (trioActive) {
      let toRad = rows.some((r) => r.kind === "rad" && r.flow);
      let toBoil = rows.some((r) => r.kind === "boil" && r.flow);
      const te = c.triodos_entity ? this._st(c.triodos_entity) : undefined;
      if (te === "on" || te === "off") { toRad = te === "on"; toBoil = te === "off"; }
      const lbl = toRad && toBoil ? L.toBoth : toRad ? L.toRad : toBoil ? L.toBoil : "—";
      const col = (on) => (on ? "#38d27b" : "#59616b");
      const tri = (up, on, dy, sc) => `<path d="M-8 6 L0 -9 L8 6 Z" fill="${col(on)}" transform="translate(0 ${dy}) scale(${sc}) rotate(${up ? 0 : 180})"/>`;
      const arrows = toRad && toBoil ? tri(true, true, -5, 0.75) + tri(false, true, 6, 0.75) : toBoil ? tri(true, true, 0, 1) : toRad ? tri(false, true, 0, 1) : tri(false, false, 0, 1);
      trio = `
        <g transform="translate(500 ${supY})">
          <rect x="-72" y="-70" width="144" height="42" rx="9" class="plate"/>
          <text x="0" y="-53" text-anchor="middle" class="pt">${L.trio}</text>
          <text x="0" y="-36" text-anchor="middle" class="pv" style="font-size:13px;fill:${toRad || toBoil ? "#38d27a" : "#8b949e"}">${lbl}</text>
          <circle r="17" fill="url(#gMetal)" stroke="#0b0d10" stroke-width="3"/>
          ${arrows}
        </g>`;
    }

    // ---------- τρίοδος 2 (ενδοδάπεδια - μόνο γραφικό) ----------
    let trio2 = "";
    const ufRow = rows.find((r) => r.kind === "uf");
    if (c.has_triodos_uf && ufRow) {
      const tue = c.triodos_uf_entity ? this._st(c.triodos_uf_entity) : undefined;
      const on = tue === "on" || tue === "off" ? tue === "on" : !!ufRow.flow;
      trio2 = `
        <g transform="translate(590 ${ufRow.y + 60})">
          <circle r="15" fill="url(#gMetal)" stroke="#0b0d10" stroke-width="3"/>
          <path d="M-7 5 L0 -8 L7 5 Z" fill="${on ? "#38d27b" : "#59616b"}" transform="rotate(90)"/>
          <rect x="-46" y="16" width="92" height="42" rx="8" class="plate"/>
          <text x="0" y="31" text-anchor="middle" class="pt" style="font-size:10px">${L.trio2}</text>
          <text x="0" y="49" text-anchor="middle" class="pv" style="font-size:10px;fill:${on ? "#38d27a" : "#8b949e"}">${on ? L.toUf : "—"}</text>
        </g>`;
    }

    // ---------- καταναλωτές ----------
    const consumer = (r) => {
      const y = r.y, on = r.pf;
      const edge = on ? "#ff5a36" : "#4a5059";
      const head = `<text x="${RX + RW / 2}" y="${y + 24}" text-anchor="middle" class="ttl">${r.label}</text>
        <text x="${RX + RW / 2}" y="${y + RH - 10}" text-anchor="middle" class="sub">${on ? (r.idle ? L.residual : L.running) : r.flow ? L.waitingHeat : L.off}${r.kind === "boil" ? " · " + L.limit : ""}</text>`;
      let art = "";
      if (r.kind === "rad") {
        let fins = "";
        for (let i = 0; i < 8; i++) {
          const fx = RX + 38 + i * 30;
          fins += `<rect x="${fx}" y="${y + 52}" width="20" height="108" rx="10" fill="${on ? "url(#gRadHot)" : "url(#gMetal)"}" stroke="#0b0d10" stroke-width="2"/>`;
        }
        const waves = on
          ? [0, 1, 2, 3].map((i) => `<path class="wave" style="animation-delay:${i * 0.35}s" d="M${RX + 70 + i * 55} ${y + 48} q-8 -10 0 -20 q8 -10 0 -20" fill="none" stroke="#ff8a5c" stroke-width="3" stroke-linecap="round"/>`).join("")
          : "";
        art = `<rect x="${RX + 22}" y="${y + 44}" width="266" height="12" rx="5" fill="url(#gMetal)"/><rect x="${RX + 22}" y="${y + 156}" width="266" height="12" rx="5" fill="url(#gMetal)"/>${fins}${waves}`;
      } else if (r.kind === "boil") {
        art = `
          <rect x="${RX + 90}" y="${y + 34}" width="130" height="136" rx="32" fill="url(#gTank)" stroke="#0b0d10" stroke-width="3"/>
          <path d="M${RX + 122} ${y + 150} V${y + 90} q0 -22 16 -22 t16 22 v60 M${RX + 154} ${y + 150} V${y + 90} q0 -22 16 -22 t16 22 v60" fill="none" stroke="${on ? "#ff5a36" : "#59616b"}" stroke-width="7" stroke-linecap="round" class="${on ? "coil" : ""}"/>
          ${on ? `<circle cx="${RX + 155}" cy="${y + 100}" r="70" fill="url(#gGlow)" class="glow"/>` : ""}
          ${nipple(RX, y + 60, 1)}${nipple(RX, y + 140, 1)}`;
      } else {
        let d = `M${RX + 40} ${y + 56}`;
        for (let i = 0; i < 4; i++) {
          const yy = y + 56 + i * 32;
          d += ` H${RX + 270} q22 0 22 16 t-22 16 H${RX + 40} q-22 0 -22 16 t22 16`;
          if (i === 1) break;
        }
        art = `<rect x="${RX + 14}" y="${y + 40}" width="282" height="134" rx="14" fill="#1a1d21" stroke="#2a2f35" stroke-width="2"/>
          <path d="M${RX + 40} ${y + 62} H${RX + 262} q24 0 24 18 t-24 18 H${RX + 48} q-24 0 -24 18 t24 18 H${RX + 262}" fill="none" stroke="${on ? "#ff7a45" : "#59616b"}" stroke-width="7" stroke-linecap="round" class="${on ? "coil" : ""}"/>`;
      }
      return `<rect x="${RX}" y="${y}" width="${RW}" height="${RH}" rx="18" fill="#171a1f" stroke="${edge}" stroke-width="${on ? 3 : 2}" ${on ? 'class="edge"' : ""}/>${art}${head}`;
    };
    const consumers = rows.map(consumer).join("");

    // ---------- θερμοστάτης (ρύθμιση θερμοκρασίας) ----------
    const thermoC = c.climate_entity
      ? `
      <g id="tmbox" style="cursor:pointer">
      <rect x="700" y="20" width="260" height="118" rx="20" fill="url(#gMetal)" stroke="#0b0d10" stroke-width="3"/>
      <rect x="710" y="30" width="240" height="98" rx="14" fill="#14171b" stroke="#ffffff14"/>
      <text x="830" y="52" text-anchor="middle" class="ttl">${L.thermostat}${awayOn ? " · " + PT.awayB : ""}</text>
      <text x="830" y="92" text-anchor="middle" class="big" style="font-size:40px">${t(sp)}<tspan class="pu">°</tspan></text>
      <text x="830" y="109" text-anchor="middle" class="sub">${L.room}: ${t(room)} °C</text>
      <text x="830" y="123" text-anchor="middle" style="fill:#7a8591;font:600 10px sans-serif;letter-spacing:1.2px">${heating ? "🔥 " : ""}${PT.tap}</text>
      </g>`
      : "";
    const thermoG = c.climate_entity
      ? `
      <g id="tmbox" style="cursor:pointer">
        <rect x="700" y="20" width="260" height="118" rx="20" fill="rgba(255,255,255,.09)" stroke="#ff9d42" stroke-width="2.5" class="tmglow"/>
        <text x="830" y="46" text-anchor="middle" class="ttl">${L.thermostat}${awayOn ? " · " + PT.awayB : ""}</text>
        <text x="830" y="92" text-anchor="middle" class="big" style="font-size:46px;fill:#ffcf9f">${t(sp)}<tspan class="pu">°</tspan></text>
        <text x="830" y="112" text-anchor="middle" class="sub">${L.room}: ${t(room)} °C</text>
        <text x="830" y="130" text-anchor="middle" style="fill:#ff9d42;font:600 11px sans-serif;letter-spacing:1.2px">${heating ? "🔥 " : ""}${PT.tap}</text>
      </g>`
      : "";
    const thermo = GL ? thermoG : thermoC;

    // ---------- πλαίσιο εξωτερικής ----------
    const outdoor = `
      <rect x="40" y="20" width="260" height="118" rx="20" fill="url(#gMetal)" stroke="#0b0d10" stroke-width="3"/>
      <rect x="50" y="30" width="240" height="98" rx="14" fill="#14171b" stroke="#ffffff14"/>
      <text x="170" y="54" text-anchor="middle" class="ttl" style="font-size:14px">${L.outdoor}</text>
      <g transform="translate(86 96)"><rect x="-7" y="-26" width="14" height="38" rx="7" fill="none" stroke="#cfd6de" stroke-width="3"/><circle cy="18" r="11" fill="#ff5a36"/><rect x="-3" y="-8" width="6" height="26" fill="#ff5a36"/></g>
      <text x="190" y="108" text-anchor="middle" class="big">${t(tOut)}<tspan class="pu"> °C</tspan></text>`;

    // ---------- καιρός: ελεύθερο εικονίδιο στη μέση, πάνω από το όνομα ----------
    let wxSvg = "";
    if (wx) {
      const nm = L.wx[wx.key];
      const pw = Math.round(nm.length * 9 + 28);
      wxSvg = `<g transform="translate(445 8) scale(1.75)">${lfcWxIcon(wx.key, wx.night)}</g>
      <rect x="${500 - pw / 2}" y="124" width="${pw}" height="26" rx="12" fill="#11182c" stroke="#30426e" stroke-width="1.5"/>
      <text x="500" y="142" text-anchor="middle" style="fill:#ebf0fa;font:700 13px sans-serif;letter-spacing:.6px">${nm}</text>`;
    }

    // ---------- neon ----------
    const neonTxt = lfcEsc(c.neon_text === undefined || c.neon_text === null ? "By Mouxritsa" : c.neon_text);
    const warnSvg = warnStart ? `
      <g>
        <rect x="250" y="156" width="500" height="52" rx="14" fill="#2a0e0e" stroke="#ff4d4d" stroke-width="2.5"/>
        <text x="500" y="179" text-anchor="middle" style="fill:#ff7a7a;font:700 18px sans-serif;letter-spacing:.5px">⚠ ${L.warnTitle}</text>
        <text x="500" y="199" text-anchor="middle" style="fill:#e6a0a0;font:500 13px sans-serif">${L.warnSub.replace("{min}", String(warnMin)).replace("{now}", t(tSup)).replace("{limit}", String(onT))}</text>
      </g>` : "";
    const altSvg = !warnStart && alerts.length ? `
      <g>
        <rect x="250" y="156" width="500" height="52" rx="14" fill="#2a1e0a" stroke="#ffb347" stroke-width="2.5"/>
        <text x="500" y="179" text-anchor="middle" style="fill:#ffc56b;font:700 17px sans-serif;letter-spacing:.3px">⚠ ${lfcEsc(alerts[0].length > 52 ? alerts[0].slice(0, 51) + "…" : alerts[0])}</text>
        <text x="500" y="199" text-anchor="middle" style="fill:#d9b88a;font:500 13px sans-serif">${alerts.length > 1 ? lfcEsc(alerts.slice(1).join(" · ").slice(0, 70)) + (alerts.slice(1).join(" · ").length > 70 ? "…" : "") : ""}</text>
      </g>` : "";
    const neon = warnStart || alerts.length || c.show_neon_text === false || !neonTxt.trim() ? "" : `
      <g class="neon">
        <text x="500" y="${wx ? 198 : 92}" text-anchor="middle" class="neon-t" filter="url(#fNeon)">${neonTxt}</text>
        <text x="500" y="${wx ? 198 : 92}" text-anchor="middle" class="neon-t core">${neonTxt}</text>
      </g>`;

    // ---------- ρελέ & Turbo ----------
    const relay = (x, w, title, sub, on) => `
      <rect x="${x}" y="${yb}" width="${w}" height="84" rx="14" fill="#171a1f" stroke="${on ? "#38d27a" : "#3a4048"}" stroke-width="2.5"/>
      <circle cx="${x + 30}" cy="${yb + 42}" r="11" fill="${on ? "#38d27a" : "#3a4048"}" ${on ? 'class="led"' : ""}/>
      <text x="${x + 54}" y="${yb + 38}" class="label">${title}</text>
      <text x="${x + 54}" y="${yb + 62}" class="sub">${sub}</text>`;
    const demandSub = (heating ? L.yes : L.no) + (c.target_temp && !noCtl && tTarget !== null && tTarget > 0 ? " · " + L.target + " " + t(tTarget) + " °C" : "");
    const relays = noCtl ? relay(40, 920, L.demand, demandSub, heating) :
      relay(40, 290, L.relayBoiler, c.relay6 ? (r6 ? L.active : L.inactive) : L.notSet, r6) +
      relay(355, 290, L.relayTank, c.relay7 ? (r7 ? L.active : L.inactive) : L.notSet, r7) +
      relay(670, 290, L.demand, (heating ? L.yes : L.no) + (c.target_temp && tTarget !== null && tTarget > 0 ? " · " + L.target + " " + t(tTarget) + " °C" : ""), heating);

    // ---------- αντιστάθμιση ----------
    let compSvg = "";
    if (cmp) {
      const T = L.side;
      const S = this._hass.states;
      this._pv = { tOut: tOut, sp: sp, L: L, uf: cmp.uf };
      const f = (o) => Math.min(cmp.max, Math.max(cmp.min, cmp.base - o * cmp.slope + ((sp != null ? sp : 21) - 21) * cmp.shift));
      const x0 = -10, x1 = Math.max(cmp.cut, x0 + 5);
      const ylo = Math.min(cmp.min, cmp.max) - 6, yhi = Math.max(cmp.min, cmp.max) + 6;
      const cx0 = 90, cx1 = 470, cy0 = yc + 80, cy1 = yc + CH - 92;
      const X = (o) => cx0 + ((o - x0) / (x1 - x0)) * (cx1 - cx0);
      const Y = (w) => cy1 - ((w - ylo) / (yhi - ylo)) * (cy1 - cy0);
      const pts = [];
      for (let o = x0; o <= x1 + 0.001; o += 1) pts.push(X(o).toFixed(1) + "," + Y(f(o)).toFixed(1));
      const ox = tOut !== null ? Math.max(x0, Math.min(x1, tOut)) : null;
      const dot = ox !== null ? `<circle cx="${X(ox).toFixed(1)}" cy="${Y(f(ox)).toFixed(1)}" r="8" fill="#ff7a45" stroke="#fff" stroke-width="2.5"/>` : "";
      const tw = tTarget === null ? "--" : tTarget > 0 ? tTarget.toFixed(1) + " °C" : T.noheat;
      const unit = { base: " °C", slope: "", shift: "", min: " °C", max: " °C", cut: " °C", off: " °C" };
      const keys = ["base", "slope", "shift", "min", "max", "cut"].concat(S[cmp.ids.off] ? ["off"] : []);
      const rowsSvg = keys
        .map((k, i) => {
          const id = cmp.ids[k];
          const a = (S[id] || {}).attributes || {};
          const stp = parseFloat(a.step) || 1;
          const dec = (String(stp).split(".")[1] || "").length;
          const ry = yc + 86 + i * 42;
          const ok = !!S[id];
          const btn = (bx, d) => `<g class="cb" data-id="${id}" data-d="${d}" style="cursor:pointer;opacity:${ok ? 1 : 0.35}"><circle cx="${bx}" cy="${ry}" r="14" fill="#23282e" stroke="#4a5059" stroke-width="2"/><rect x="${bx - 7}" y="${ry - 2}" width="14" height="4" rx="2" fill="#e6edf3"/>${d > 0 ? `<rect x="${bx - 2}" y="${ry - 7}" width="4" height="14" rx="2" fill="#e6edf3"/>` : ""}</g>`;
          return `<g><title>${T["h" + k]}</title><text x="510" y="${ry + 5}" class="label" style="font-size:17px;fill:#9aa4af">${T[k]}</text>
            ${btn(780, -1)}<text x="850" y="${ry + 8}" text-anchor="middle" style="fill:#e6edf3;font:700 21px 'Courier New',monospace">${ok ? cmp[k].toFixed(dec) + unit[k] : "--"}</text>${btn(920, 1)}</g>`;
        })
        .join("");
      let infoSvg = "";
      if (S[cmp.ids.off]) {
        const iy = (i) => yc + 86 + (6 + i) * 42;
        const val = (i, txt, col) => `<text x="934" y="${iy(i) + 7}" text-anchor="end" style="fill:${col};font:700 21px 'Courier New',monospace">${txt}</text>`;
        const lab = (i, txt) => `<text x="510" y="${iy(i) + 5}" class="label" style="font-size:17px;fill:#9aa4af">${txt}</text>`;
        // water target: the real one while heating; with no demand, what the curve WILL give with the current settings
        const tgtShow = tTarget !== null && tTarget > 0 ? tTarget : tOut !== null && tOut < cmp.cut ? f(tOut) : null;
        const stopTxt = tgtShow !== null ? `${+tgtShow.toFixed(1)} − ${+cmp.off.toFixed(1)} = ${+(tgtShow - cmp.off).toFixed(1)} °C` : "--";
        infoSvg = `<line x1="510" y1="${iy(0) + 20}" x2="934" y2="${iy(0) + 20}" stroke="#2c323a" stroke-width="2"/>
          <text x="510" y="${iy(1) + 5}" class="label" style="font-size:17px;font-weight:700;fill:#38d27a">${T.stop}</text>${val(1, stopTxt, "#38d27a")}`;
      }
      compSvg = `
      <rect x="40" y="${yc}" width="920" height="${CH - 20}" rx="18" fill="#0e1114" stroke="#3a4048" stroke-width="2"/>
      <text x="500" y="${yc + 46}" text-anchor="middle" class="ctitle tpop" data-p="comp" style="cursor:pointer">${T.comp} · ${cmp.uf ? T.cu : T.cr}<tspan style="font-size:26px;opacity:.55"> ✎</tspan></text>
      <line x1="${cx0}" y1="${cy1}" x2="${cx1}" y2="${cy1}" stroke="#3a4048" stroke-width="2"/><line x1="${cx0}" y1="${cy0 - 6}" x2="${cx0}" y2="${cy1}" stroke="#3a4048" stroke-width="2"/>
      <line x1="${X(cmp.cut).toFixed(1)}" y1="${cy0 - 6}" x2="${X(cmp.cut).toFixed(1)}" y2="${cy1}" stroke="#4a5059" stroke-width="2" stroke-dasharray="6 6"/>
      <polyline points="${pts.join(" ")}" fill="none" stroke="#ff7a45" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${dot}
      <text x="${cx0}" y="${cy1 + 20}" class="sub">${x0}°</text><text x="${cx1}" y="${cy1 + 20}" text-anchor="end" class="sub">${Math.round(x1)}°</text>
      <text x="${cx0 - 8}" y="${cy0 + 4}" text-anchor="end" class="sub">${Math.round(yhi)}</text><text x="${cx0 - 8}" y="${cy1}" text-anchor="end" class="sub">${Math.round(ylo)}</text>
      <text x="${(cx0 + cx1) / 2}" y="${cy0 - 6}" text-anchor="middle" class="sub" style="fill:#ff7a45">${T.water}: ${tw}</text>
      ${rowsSvg}${infoSvg}`;
    }

    // ---------- πετρέλαιο: κόστος (εκτίμηση) ----------
    let oilSvg = "";
    if (oil) {
      const O = L.oil, S = this._hass.states;
      const py = yc + CH;                       // κορυφή του πάνελ
      const money = (v) => (v === null ? "--" : v.toFixed(2) + " €");
      const lowL = parseFloat(c.oil_low_liters), lowLim = isNaN(lowL) ? 100 : lowL;
      let dLeft = null, dDate = "";
      if (oil.stock !== null && oil.stock > 0) {
        if (this._odW() > 0 && this._od && this._od.hpd >= 0) {
          const pd = this._od.hpd * oil.gph * 3.785;            // λίτρα την ημέρα από τις ώρες του καυστήρα
          if (pd > 0.5) dLeft = Math.round(oil.stock / pd);
        }
        if (dLeft === null && oil.month > 0 && oil.avg > 0) {   // παλιά εκτίμηση από τον μήνα
          const nw = new Date(), el = nw.getDate() - 1 + nw.getHours() / 24 + nw.getMinutes() / 1440;
          const perDay = oil.month / oil.avg / Math.max(el, 1);
          if (perDay > 0.5) dLeft = Math.round(oil.stock / perDay);
        }
      }
      if (dLeft !== null) { const dd = new Date(Date.now() + dLeft * 86400000); dDate = dd.getDate() + "/" + (dd.getMonth() + 1); }
      const stockBad = oil.stock !== null && lowLim > 0 && oil.stock > 0 && oil.stock < lowLim;
      const boxes = [
        { l: O.today, v: money(oil.today) },
        { l: O.month, v: money(oil.month) },
        { l: O.avg, v: oil.avg === null ? "--" : oil.avg.toFixed(2) + " €/L" },
      ].concat(oil.litres ? [{ l: O.stock + (dLeft !== null ? " · " + dLeft + " " + PT.dAbbr : ""), v: oil.stock === null ? "--" : oil.stock.toFixed(1) + " L", bad: stockBad }] : []);
      const bw2 = (880 - 20 * (boxes.length - 1)) / boxes.length;
      const boxSvg = boxes.map((b, i) => {
        const x = 60 + i * (bw2 + 20);
        return `<rect x="${x}" y="${py + 70}" width="${bw2}" height="${78 + oilEx * 0.3}" rx="12" fill="${b.bad ? "#2a0e0e" : "#14181d"}" stroke="${b.bad ? "#ff4d4d" : "#2c323a"}" stroke-width="2"/>
          <text x="${x + bw2 / 2}" y="${py + 96 + oilEx * 0.1}" text-anchor="middle" class="sub">${b.l}</text>
          <text x="${x + bw2 / 2}" y="${py + 133 + oilEx * 0.25}" text-anchor="middle" style="fill:${b.bad ? "#ff7a7a" : "#ffb347"};font:700 28px 'Courier New',monospace">${b.v}</text>`;
      }).join("");
      const stepper = (id, ry, val, unitTxt, dec, bxL, bxR, vx) => {
        const ok = !!S[id];
        const btn = (bx, d) => `<g class="cb" data-id="${id}" data-d="${d}" style="cursor:pointer;opacity:${ok ? 1 : 0.35}"><circle cx="${bx}" cy="${ry}" r="14" fill="#23282e" stroke="#4a5059" stroke-width="2"/><rect x="${bx - 7}" y="${ry - 2}" width="14" height="4" rx="2" fill="#e6edf3"/>${d > 0 ? `<rect x="${bx - 2}" y="${ry - 7}" width="4" height="14" rx="2" fill="#e6edf3"/>` : ""}</g>`;
        return `${btn(bxL, -1)}<text x="${vx}" y="${ry + 7}" text-anchor="middle" style="fill:#e6edf3;font:700 20px 'Courier New',monospace">${ok ? val.toFixed(dec) + unitTxt : "--"}</text>${btn(bxR, 1)}`;
      };
      const lph = oil.gph * 3.785;
      oilSvg = `
      <rect x="40" y="${py}" width="920" height="${OH - 20}" rx="18" fill="#0e1114" stroke="#3a4048" stroke-width="2"/>
      <text x="500" y="${py + 46}" text-anchor="middle" class="ctitle">${O.title}</text>
      ${S["input_text.hestia_oil_history"] ? `<g class="hist-open" style="cursor:pointer"><rect x="800" y="${py + 14}" width="140" height="34" rx="10" fill="#13281d" stroke="#38d27a" stroke-width="2"/><text x="870" y="${py + 37}" text-anchor="middle" style="fill:#7dffb0;font:700 15px sans-serif">${V12.buys}</text></g>` : ""}
      ${boxSvg}
      <text x="60" y="${py + 192 + oilEx * 0.6}" class="label" style="font-size:15px;fill:#9aa4af">${O.nozzle}</text>
      ${stepper(oil.ids.gph, py + 187 + oilEx * 0.6, oil.gph, "", 2, 330, 470, 400)}
      <text x="60" y="${py + 228 + oilEx * 0.6}" class="sub">${O.lph.replace("{x}", lph.toFixed(1))} · ${O.est}${dLeft !== null ? " · " + V12.daysLeft.replace("{d}", dDate) : ""}</text>
      <text x="510" y="${py + 192 + oilEx * 0.6}" class="label" style="font-size:15px;fill:#9aa4af">${O.buyL}</text>
      ${stepper(oil.ids.buyL, py + 187 + oilEx * 0.6, oil.buyL, " L", 0, 780, 920, 850)}
      <text x="510" y="${py + 228 + oilEx * 0.6}" class="label" style="font-size:15px;fill:#9aa4af">${O.buyP}</text>
      ${stepper(oil.ids.buyP, py + 223 + oilEx * 0.6, oil.buyP, " €", 2, 780, 920, 850)}
      <g class="oilbuy" style="cursor:pointer;opacity:${S[oil.ids.script] ? 1 : 0.35}">
        <rect x="510" y="${py + 246 + oilEx * 0.6}" width="430" height="34" rx="10" fill="#13281d" stroke="#38d27a" stroke-width="2.5"/>
        <text x="725" y="${py + 269 + oilEx * 0.6}" text-anchor="middle" style="fill:#7dffb0;font:700 15px sans-serif;letter-spacing:.8px">${O.btn}</text>
      </g>
      <g class="oilreset" style="cursor:pointer">
        <rect x="60" y="${py + 246 + oilEx * 0.6}" width="410" height="34" rx="10" fill="#2a0e0e" stroke="#ff4d3a" stroke-width="2.5"/>
        <text x="265" y="${py + 269 + oilEx * 0.6}" text-anchor="middle" style="fill:#ff8a7a;font:700 15px sans-serif;letter-spacing:.6px">${PT.reset}</text>
      </g>`;
    }

    // ---------- κουμπιά τριόδων (πού πηγαίνει το νερό) ----------
    const selItems = [];
    // While Turbo is ON the valve is turned to the hot-water tank: radiators/underfloor show "closed" and BOILER shows "open".
    // When Turbo ends, the valve goes back to the radiators (or underfloor) the user had selected.
    if (c.has_radiators) selItems.push({ k: "rad", label: L.radiators, on: selRad && !boilFlow });
    if (c.has_underfloor) selItems.push({ k: "uf", label: L.underfloor, on: selUf && !boilFlow, blocked: ufBlocked && !selUf });
    if (c.has_boiler && !noCtl && selItems.length) selItems.push({ k: "boil", label: L.boilerBox, on: boilFlow, display: true });
    const selW = (920 - 20 * (selItems.length - 1)) / Math.max(selItems.length, 1);
    // ---------- πρόγραμμα ωρών ----------
    const sch = this._schVals();
    let schSvg = "", SH = 0;
    this._schInfo = null;
    this._schCur = null;
    if (sch) {
      const G = L.sch;
      const hm = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
      const stp = (id, cx, ry, label, val, small) => {
        const ok = !!this._hass.states[id];
        const b = (bx, d) => `<g class="cb" data-id="${id}" data-d="${d}" style="cursor:pointer;opacity:${ok ? 1 : 0.35}"><circle cx="${bx}" cy="${ry}" r="14" fill="#23282e" stroke="#4a5059" stroke-width="2"/><rect x="${bx - 7}" y="${ry - 2}" width="14" height="4" rx="2" fill="#e6edf3"/>${d > 0 ? `<rect x="${bx - 2}" y="${ry - 7}" width="4" height="14" rx="2" fill="#e6edf3"/>` : ""}</g>`;
        return `${b(cx - 62, -1)}<text x="${cx}" y="${ry + 7}" text-anchor="middle" style="fill:#e6edf3;font:700 ${small ? 19 : 21}px 'Courier New',monospace">${label}</text>${b(cx + 62, 1)}`;
      };
      const pill = (x, y, w, txt, on, cls, attr) => `<g class="${cls}" ${attr} style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="38" rx="12" fill="${on ? "#13281d" : "#14181d"}" stroke="${on ? "#38d27a" : "#3a4048"}" stroke-width="${on ? 2.5 : 2}"/><text x="${x + w / 2}" y="${y + 25}" text-anchor="middle" style="fill:${on ? "#7dffb0" : "#aab4be"};font:700 14px sans-serif;letter-spacing:.6px">${txt}</text></g>`;
      let y = 92;
      let head = `<text x="500" y="46" text-anchor="middle" class="ctitle tpop" data-p="sch" style="cursor:pointer">${G.title}<tspan style="font-size:26px;opacity:.55"> ✎</tspan></text>`;
      head += pill(60, y - 19, 150, sch.on ? G.on : G.off, sch.on, "sch-on", "");
      head += pill(230, y - 19, 150, G.m7, sch.mode === "7", "sch-mode", 'data-o="7"');
      head += pill(392, y - 19, 130, G.m52, sch.mode === "5+2", "sch-mode", 'data-o="5+2"');
      head += `<text x="640" y="${y + 6}" class="label" style="font-size:15px;fill:#9aa4af">${G.zones}</text>` + stp(sch.ids.n, 850, y, String(sch.n), sch.n, true);
      let y0 = 140;
      if (sch.mode === "5+2") {
        head += pill(60, 130, 435, G.wd, sch.tab === "mf", "sch-tab", 'data-k="mf"');
        head += pill(505, 130, 435, G.we, sch.tab === "ss", "sch-tab", 'data-k="ss"');
        y0 = 190;
      }
      const list = sch.prog[sch.tab];
      const half = Math.ceil(list.length / 2);
      let rowsSvg = "";
      list.forEach((sl, idx) => {
        const col = idx < half ? 0 : 1, row = idx < half ? idx : idx - half;
        const x = 60 + col * 460, ry = y0 + row * 48 + 20;
        rowsSvg += `<text x="${x}" y="${ry + 7}" style="fill:#7a8591;font:700 16px sans-serif">${sl.i}</text>` + stp(sl.idT, x + 115, ry, hm(sl.t), sl.t, true) + stp(sl.idP, x + 320, ry, sl.p.toFixed(1) + "°", sl.p, true);
      });
      // τώρα / επόμενο (από το πρόγραμμα της ημέρας)
      const now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
      const progOf = (d) => (sch.mode === "5+2" ? (d === 0 || d === 6 ? sch.prog.ss : sch.prog.mf) : sch.prog.d7).slice().sort((a, b) => a.t - b.t);
      const dow = now.getDay();
      const prog = progOf(dow), yprog = progOf((dow + 6) % 7), tprog = progOf((dow + 1) % 7);
      let cur = null, nxt = null;
      prog.forEach((sl) => { if (sl.t <= nm) cur = sl; });
      if (!cur) cur = yprog.length ? yprog[yprog.length - 1] : prog.length ? prog[prog.length - 1] : null; // before the first zone: the last zone of YESTERDAY is still valid
      nxt = prog.find((sl) => sl.t > nm) || tprog[0] || prog[0];                                           // after the last zone: the first zone of TOMORROW
      const info = cur && nxt ? `${G.now}: ${cur.p.toFixed(1)} °C (${G.from} ${hm(cur.t)})  ·  ${G.next}: ${hm(nxt.t)} → ${nxt.p.toFixed(1)} °C` : "";
      this._schInfo = info || null;
      this._schCur = sch.on && cur ? cur.p : null;
      const yEnd = y0 + half * 48 + 14;
      SH = yEnd + 64;
      schSvg = `
        <rect x="40" y="2" width="920" height="${SH - 8}" rx="18" fill="#0e1114" stroke="#3a4048" stroke-width="2"/>
        ${head}
        ${rowsSvg}
        <text x="500" y="${yEnd + 34}" text-anchor="middle" style="fill:${sch.on ? "#7dffb0" : "#8b949e"};font:600 17px sans-serif">${info}</text>`;
    }

    let chSvg = "", CHH = 0;
    this._chInfo = null;
    const chOn = c.show_chart !== false && !!this._chData && !!this._hass.callWS;
    if (chOn) {
      const G = L.chart;
      const rng = this._chRange || "24h";
      const spanH = rng === "6h" ? 6 : rng === "7d" ? 168 : 24;
      const t1 = Date.now(), t0 = t1 - spanH * 3600000;
      const defs = [["t", "#ff9800", 0, "t"], ["s", "#f44336", 1, "s"], ["r", "#4caf50", 0, "r"], ["o", "#2196f3", 0, "o"]];
      const NB = 240, bw = (t1 - t0) / NB;
      const ser = [];
      defs.forEach((d) => {
        const pts = this._chData[d[0]];
        if (!pts || !pts.length) return;
        const vals = [];
        let p = 0, cur = null;
        for (let b = 0; b < NB; b++) {
          const te = t0 + (b + 1) * bw;
          while (p < pts.length && pts[p][0] <= te) { cur = pts[p][1]; p++; }
          vals.push(cur);
        }
        if (vals.some((v) => v !== null)) ser.push({ k: d[0], col: d[1], area: d[2], name: ({ t: "🎯", s: "🔥", r: "🏠", o: "❄️" }[d[0]]) + " " + G[d[3]], v: vals });
      });
      CHH = CHHe;
      const X0 = 90, X1 = 940, Y0 = 130, Y1 = CHH - 100;
      let body = "";
      if (!ser.length) {
        body = `<text x="500" y="${CHH / 2 + 30}" text-anchor="middle" style="fill:#8b949e;font:600 18px sans-serif">${G.nodata}</text>`;
      } else {
        let lo = Infinity, hi = -Infinity;
        ser.forEach((s2) => s2.v.forEach((v) => { if (v !== null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }));
        const stepY = hi - lo <= 30 ? 5 : 10;
        let mn = Math.floor((lo - 1) / stepY) * stepY, mx = Math.ceil((hi + 1) / stepY) * stepY;
        if (mx - mn < stepY * 2) mx = mn + stepY * 2;
        const xx = (i) => X0 + ((X1 - X0) * (i + 0.5)) / NB;
        const yy = (v) => Y1 - ((Y1 - Y0) * (v - mn)) / (mx - mn);
        for (let v = mn; v <= mx; v += stepY) body += `<line x1="${X0}" x2="${X1}" y1="${yy(v)}" y2="${yy(v)}" stroke="#fff" stroke-opacity=".08"/><text x="${X0 - 12}" y="${yy(v) + 5}" text-anchor="end" style="fill:#7a8591;font:600 15px sans-serif">${v}°</text>`;
        const tick = rng === "6h" ? 3600000 : rng === "24h" ? 4 * 3600000 : 86400000;
        const loc = lang === "de" ? "de-DE" : lang === "en" ? "en-GB" : "el-GR";
        const d0 = new Date(t0); d0.setMinutes(0, 0, 0);
        let tk = d0.getTime();
        if (rng === "7d") { d0.setHours(24, 0, 0, 0); tk = d0.getTime(); }
        else { while (tk < t0 || new Date(tk).getHours() % (tick / 3600000) !== 0) tk += 3600000; }
        for (; tk <= t1; tk += (rng === "7d" ? 86400000 : tick)) {
          const dd = new Date(tk);
          const lbl = rng === "7d" ? dd.toLocaleDateString(loc, { weekday: "short" }) : String(dd.getHours()).padStart(2, "0") + ":00";
          const xt = X0 + ((X1 - X0) * (tk - t0)) / (t1 - t0);
          body += `<text x="${xt}" y="${Y1 + 28}" text-anchor="middle" style="fill:#7a8591;font:600 15px sans-serif">${lbl}</text>`;
        }
        ser.forEach((s2) => {
          let d = "", open = false, first = -1, last = -1;
          s2.v.forEach((v, i) => {
            if (v === null) { open = false; return; }
            d += (open ? "L" : "M") + xx(i).toFixed(1) + " " + yy(v).toFixed(1);
            if (first < 0) first = i;
            last = i;
            open = true;
          });
          if (!d) return;
          if (s2.area && first >= 0) body += `<path d="${d}L${xx(last).toFixed(1)} ${Y1}L${xx(first).toFixed(1)} ${Y1}Z" fill="${s2.col}" fill-opacity=".14"/>`;
          body += `<path d="${d}" fill="none" stroke="${s2.col}" stroke-width="3" stroke-linejoin="round"/>`;
        });
        const lw = 850 / ser.length;
        ser.forEach((s2, i) => {
          const lx = 60 + i * lw;
          body += `<rect x="${lx}" y="${CHH - 50}" width="26" height="6" rx="3" fill="${s2.col}"/><text x="${lx + 36}" y="${CHH - 42}" style="fill:#c9d1d9;font:600 15px sans-serif">${s2.name}</text>`;
        });
        body += `<rect class="chov" x="${X0}" y="${Y0 - 20}" width="${X1 - X0}" height="${Y1 - Y0 + 20}" fill="transparent" style="touch-action:pan-y;cursor:crosshair"/>
          <g class="chcur" style="display:none;pointer-events:none"><line y1="${Y0 - 14}" y2="${Y1}" stroke="#ffe9d6" stroke-opacity=".65" stroke-width="2" stroke-dasharray="5 6"/>${ser.map((s2) => `<circle data-k="${s2.k}" r="8" fill="${s2.col}" stroke="#fff4e6" stroke-width="3"/>`).join("")}</g>`;
        this._chInfo = { ser: ser, X0: X0, X1: X1, NB: NB, t0: t0, bw: bw, xx: xx, yy: yy, loc: loc, G: G };
      }
      const rp = (x0, w, txt, key) => { const on = rng === key; return `<g class="ch-r" data-r="${key}" style="cursor:pointer"><rect x="${x0}" y="68" width="${w}" height="38" rx="12" fill="${on ? "#13281d" : "#14181d"}" stroke="${on ? "#38d27a" : "#3a4048"}" stroke-width="2"/><text x="${x0 + w / 2}" y="93" text-anchor="middle" style="fill:${on ? "#7dffb0" : "#9aa4af"};font:700 16px sans-serif">${txt}</text></g>`; };
      chSvg = `<rect x="40" y="2" width="920" height="${CHH - 8}" rx="18" fill="#0e1114" stroke="#3a4048" stroke-width="2"/>
        <text x="500" y="46" text-anchor="middle" class="ctitle">${G.title}</text>
        ${rp(60, 130, G.h6, "6h")}${rp(202, 140, G.h24, "24h")}${rp(354, 150, G.d7, "7d")}
        <g class="mo-open" style="cursor:pointer"><rect x="770" y="68" width="170" height="38" rx="12" fill="#13281d" stroke="#38d27a" stroke-width="2"/><text x="855" y="93" text-anchor="middle" style="fill:#7dffb0;font:700 16px sans-serif">${V12.month}</text></g>
        <g class="cmp-open" style="cursor:pointer"><rect x="520" y="68" width="240" height="38" rx="12" fill="#13281d" stroke="#38d27a" stroke-width="2"/><text x="640" y="93" text-anchor="middle" style="fill:#7dffb0;font:700 16px sans-serif">${V12.cmp}</text></g>
        ${body}`;
    }

    const selBtns = (!showSel ? [] : selItems)
      .map((it, i) => {
        const x = 40 + i * (selW + 20);
        return `<g class="${it.display ? "seld" : "sel"}" data-k="${it.k}" style="${it.display ? "" : "cursor:pointer"}">
          <rect x="${x}" y="${yb + 100}" width="${selW}" height="74" rx="14" fill="${it.on ? "#13281d" : "#171a1f"}" stroke="${it.on ? "#38d27a" : it.blocked ? "#ff8a5c" : "#3a4048"}" stroke-width="2.5"/>
          <circle cx="${x + 32}" cy="${yb + 137}" r="12" fill="${it.on ? "#38d27a" : "#3a4048"}" ${it.on ? 'class="led"' : ""}/>
          <path d="M${x + 27} ${yb + 143} L${x + 32} ${yb + 131} L${x + 37} ${yb + 143} Z" fill="${it.on ? "#0d1013" : "#59616b"}" transform="rotate(${it.k === "rad" ? 180 : it.k === "boil" ? 0 : 90} ${x + 32} ${yb + 137})"/>
          <text x="${x + 58}" y="${yb + 132}" class="label">${it.label}</text>
          <text x="${x + 58}" y="${yb + 156}" class="sub" style="fill:${it.on ? "#38d27a" : it.blocked ? "#ff8a5c" : "#8b949e"}">${it.on ? L.open : it.blocked ? L.ufBlocked : L.closed}</text>
        </g>`;
      })
      .join("");

    const turboBtn = noCtl ? "" : c.turbo_entity
      ? `<g id="turbo" style="cursor:pointer">
           <rect x="40" y="${ty}" width="920" height="92" rx="20" fill="${turbo ? "url(#gTurbo)" : "url(#gMetal)"}" stroke="${turbo ? "#ffb199" : "#0b0d10"}" stroke-width="3" ${turbo ? 'class="edge"' : ""}/>
           <text x="500" y="${ty + 36}" text-anchor="middle" class="tb">${L.turbo}</text>
           <text x="500" y="${ty + 68}" text-anchor="middle" class="sub" style="fill:#ffffffcc">${turbo ? L.turboOn : L.turboOff}</text>
         </g>`
      : `<text x="500" y="${ty + 56}" text-anchor="middle" class="sub">${L.noTurbo}</text>`;

    let xtSvg = "";
    if (xt.length) {
      const xw = (880 - 20 * (xt.length - 1)) / xt.length;
      xtSvg = `<rect x="40" y="2" width="920" height="${XH - 8}" rx="18" fill="#0e1114" stroke="#3a4048" stroke-width="2"/>` + xt.map((b, i) => {
        const x = 60 + i * (xw + 20);
        return `<rect x="${x}" y="16" width="${xw}" height="${XH - 36}" rx="12" fill="#14181d" stroke="#2c323a" stroke-width="2"/>
          <text x="${x + xw / 2}" y="46" text-anchor="middle" class="sub">${b.l}</text>
          <text x="${x + xw / 2}" y="${XH - 38}" text-anchor="middle" style="fill:${b.col};font:700 34px 'Courier New',monospace">${b.v === null ? "--" : b.v.toFixed(1) + "°"}</text>`;
      }).join("");
    }

    const leftH0 = (yc - 8) + (H - yb + 8) + (oil ? OH - 8 : 0) + XH;
    const rightH0 = (cmp ? CH - 8 : 0) + (sch ? SH : 0) + (chOn ? CHH : 0);
    const leftH = Math.max(leftH0, rightH0);
    const asp = c.fit_height === false ? 100 : (2000 / leftH) * (roomsL.length ? 1.15 : 1);
    const bg = (y0, h) => (GL ? "" : `<rect x="0" y="${y0}" width="1000" height="${h}" fill="#0d1013"/><rect x="0" y="${y0}" width="1000" height="${h}" fill="url(#grid)"/>`);

    let htmlOut = `
      <style>
        :host { display:block; }
        ha-card { display:block; background:#0d1013; overflow:hidden; border-radius:var(--ha-card-border-radius,14px); container-type:inline-size; }
        .grid { display:flex; flex-direction:column; gap:8px; }
        .col { display:contents; }
        .b-main { order:1; } .rooms-wrap { order:2; } .b-comp { order:3; } .b-sched { order:4; } .b-chart { order:5; } .b-oil { order:6; } .b-ctl { order:7; }
        .mid { display:contents; }
        @container (min-width:1100px) {
          .grid { flex-direction:row; align-items:flex-start; gap:12px; max-width:calc((100vh - 84px) * var(--asp)); margin:0 auto; }
          .col { display:flex; flex-direction:column; flex:1 1 0; min-width:0; gap:12px; }
          .b-main { order:1; } .b-ctl { order:2; } .b-oil { order:3; } .b-comp { order:1; } .b-sched { order:2; } .b-chart { order:3; }
        }
        .ctitle { font:italic 700 38px "DejaVu Serif","Georgia","Times New Roman",serif; fill:#e1ffe9; stroke:#3cff78; stroke-width:.8px; paint-order:stroke; letter-spacing:1px; filter:drop-shadow(0 0 8px #3cff78); }
        svg { width:100%; height:auto; display:block; margin:0 auto; }
        .plate { fill:#0e1114; stroke:#3a4048; stroke-width:1.5; }
        .pt { fill:#8b949e; font:600 12px sans-serif; letter-spacing:.8px; }
        .pv { fill:#e6edf3; font:700 24px 'Courier New',monospace; }
        .pv.hot { fill:#ff7a45; }
        .pu { font-size:14px; fill:#8b949e; }
        .big { fill:#e6edf3; font:700 46px 'Courier New',monospace; }
        .ttl { fill:#e6edf3; font:700 15px sans-serif; letter-spacing:1.4px; }
        .label { fill:#e6edf3; font:600 17px sans-serif; }
        .sub { fill:#8b949e; font:600 13px sans-serif; letter-spacing:.6px; }
        .tb { fill:#fff; font:800 26px sans-serif; letter-spacing:1px; }
        .p-out { fill:none; stroke:#07090b; stroke-width:20; stroke-linecap:round; stroke-linejoin:round; }
        .p-mid { fill:none; stroke-width:13; stroke-linecap:round; stroke-linejoin:round; }
        .p-hi { fill:none; stroke:#ffffff; stroke-opacity:.22; stroke-width:3; stroke-linecap:round; stroke-linejoin:round; transform:translate(0,-3px); }
        .p-flow { fill:none; stroke:#fff; stroke-opacity:.75; stroke-width:4; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:3 24; animation:flow 1s linear infinite; }
        @keyframes flow { to { stroke-dashoffset:-54; } }
        .fl { animation:flick .7s ease-in-out infinite alternate; }
        @keyframes flick { from { transform:scale(1,.94); } to { transform:scale(1.05,1.06); } }
        .glow { animation:glow 1.6s ease-in-out infinite alternate; }
        @keyframes glow { from { opacity:.55; } to { opacity:1; } }
        .ring { animation:glow 1.2s ease-in-out infinite alternate; }
        .spin { animation:spin 1.4s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .wave { animation:rise 1.6s ease-in infinite; }
        @keyframes rise { from { opacity:0; transform:translateY(10px); } 40% { opacity:1; } to { opacity:0; transform:translateY(-14px); } }
        .coil { animation:glow 1.3s ease-in-out infinite alternate; }
        .edge { animation:glow 1.8s ease-in-out infinite alternate; }
        .neon-t { font:italic 700 44px "Brush Script MT","Segoe Script","Lucida Handwriting",cursive; fill:#ff3fd8; stroke:#ff3fd8; stroke-width:1.2px; letter-spacing:1px; }
        .neon-t.core { fill:#ffe3fb; stroke:#fff; stroke-width:.4px; filter:none; }
        .neon { animation:neonf 4s linear infinite; }
        @keyframes neonf { 0%,18%,22%,62%,64%,100% { opacity:1; } 20%,63% { opacity:.55; } }
        .led { animation:glow 1.1s ease-in-out infinite alternate; }
        .wx-spin { animation:wxspin 8s linear infinite; transform-box:fill-box; transform-origin:center; }
        @keyframes wxspin { to { transform:rotate(360deg); } }
        .wx-drift { animation:wxdrift 3s ease-in-out infinite alternate; }
        .wx-drift.r { animation-direction:alternate-reverse; }
        @keyframes wxdrift { from { transform:translateX(-9px); } to { transform:translateX(9px); } }
        .wx-bob { animation:wxbob 3s ease-in-out infinite alternate; }
        @keyframes wxbob { from { transform:translateY(-3.5px); } to { transform:translateY(3.5px); } }
        .wx-drop { animation:wxdrop .9s linear infinite; }
        .wx-drop.fast { animation-duration:.55s; }
        @keyframes wxdrop { 0% { transform:translateY(0); opacity:0; } 20% { opacity:1; } 100% { transform:translateY(20px); opacity:0; } }
        .wx-snow { animation:wxsnow 2.6s linear infinite; }
        @keyframes wxsnow { 0% { transform:translate(0,0); opacity:0; } 15% { opacity:1; } 50% { transform:translate(3px,10px); } 100% { transform:translate(-2px,22px); opacity:0; } }
        .wx-tw { animation:wxtw 1.1s ease-in-out infinite alternate; }
        @keyframes wxtw { from { opacity:.08; } to { opacity:1; } }
        .wx-flash { animation:wxflash 3s linear infinite; }
        @keyframes wxflash { 0%,100% { opacity:.15; } 6%,10% { opacity:1; } 14% { opacity:.3; } 18% { opacity:1; } 24% { opacity:.15; } }
        .wx-shoot { animation:wxshoot 5s linear infinite; opacity:0; }
        @keyframes wxshoot { 0%,100% { opacity:0; transform:translate(0,0); } 4% { opacity:1; } 14% { opacity:0; transform:translate(-26px,15px); } }
        .wx-fog { animation:wxfog 4s ease-in-out infinite alternate; }
        @keyframes wxfog { from { transform:translateX(-4px); } to { transform:translateX(4px); } }
        .wx-wind { stroke-dasharray:40 12; animation:wxwind 1.6s linear infinite; }
        @keyframes wxwind { to { stroke-dashoffset:-52; } }
        .chwrap { position:relative; }
        .ctip { position:absolute; display:none; z-index:5; pointer-events:none; min-width:230px; padding:10px 14px; border-radius:14px; background:rgba(20,10,6,.9); border:1px solid rgba(255,170,100,.55); box-shadow:0 0 22px rgba(255,122,26,.3),0 12px 30px rgba(0,0,0,.55); color:#ffe9d6; font:600 13px sans-serif; white-space:nowrap; }
        .ctip .d { color:#b9917a; font-size:12px; margin-bottom:6px; padding-bottom:5px; border-bottom:1px solid rgba(255,200,150,.18); }
        .ctip .r { display:flex; align-items:center; gap:8px; padding:2px 0; }
        .ctip .r i { width:10px; height:10px; border-radius:50%; flex:none; }
        .ctip .r b { margin-left:auto; padding-left:14px; font-family:'Courier New',monospace; color:#ffd2a6; }
        .rooms-wrap { padding:2px 0; }
        .rooms-h { text-align:center; font:700 12px sans-serif; letter-spacing:3px; color:#8b949e; margin:2px 0 8px; }
        .rooms { display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:8px; }
        .rm { border-radius:14px; padding:10px 8px; text-align:center; background:#171a1f; border:1.5px solid color-mix(in srgb,var(--rc) 55%,transparent); box-shadow:0 0 14px color-mix(in srgb,var(--rc) 25%,transparent); }
        .rm .rn { font:600 14px sans-serif; color:#c9d1d9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .rm .rt { font:700 34px 'Courier New',monospace; color:var(--rc); text-shadow:0 0 12px color-mix(in srgb,var(--rc) 55%,transparent); }
        .rm .rx { display:flex; justify-content:center; gap:10px; font:600 12px sans-serif; color:#8b949e; min-height:16px; }
        .rm .rx .low { color:#ff4d3a; }
        .rm.tv { cursor:pointer; }
        .rm .rv { margin-top:4px; font:700 13px 'Courier New',monospace; color:#ffb347; letter-spacing:.5px; }
        .rm .rv.on { color:#ff7a45; text-shadow:0 0 8px rgba(255,122,69,.6); }
        .rm .rv.off { color:#8b949e; }
        @container (min-width:1100px) {
          .mid { display:flex; flex-direction:column; flex:0 0 clamp(120px,13%,200px); align-self:stretch; }
          .rooms-wrap { display:flex; flex-direction:column; flex:1; }
          .rooms { display:flex; flex-direction:column; flex:1; gap:8px; }
          .rm { flex:1; display:flex; flex-direction:column; justify-content:center; }
        }
        ${GL ? `
        ha-card { background:radial-gradient(900px 600px at 15% 8%,rgba(255,122,26,.30),transparent 60%),radial-gradient(900px 700px at 90% 95%,rgba(194,56,10,.32),transparent 60%),#07040a; }
        .ctitle { font:600 36px "Segoe UI",sans-serif; fill:#ffd2a6; stroke:none; filter:none; letter-spacing:1px; }
        .plate { fill:rgba(0,0,0,.30); stroke:rgba(255,200,150,.30); }
        .pv { fill:#ffe9d6; } .pv.hot { fill:#ff9d42; } .pu { fill:#b9917a; } .big { fill:#ffcf9f; } .ttl { fill:#ffe9d6; } .label { fill:#ffe9d6; } .sub { fill:#b9917a; } .pt { fill:#b9917a; }
        .neon-t { fill:#ff7a1a; stroke:#ff7a1a; } .neon-t.core { fill:#fff1e0; stroke:#fff; }
        .tmglow { filter:drop-shadow(0 0 10px rgba(255,122,26,.6)); }
        .rooms-wrap { background:linear-gradient(135deg,rgba(255,255,255,.10),rgba(255,255,255,.03)); border:1px solid rgba(255,200,150,.28); border-radius:20px; padding:12px; box-shadow:0 12px 36px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.2); }
        .rooms-h { color:#b9917a; }
        .rm { background:rgba(0,0,0,.28); } .rm .rn { color:#e8c8ae; } .rm .rx { color:#b9917a; }
        ` : ""}
      </style>
      <ha-card>
        <div class="grid" style="--asp:${asp.toFixed(3)}">
          <div class="col">
            <svg class="blk b-main" viewBox="0 0 1000 ${yc - 8}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet">
          <defs>
            ${GL ? '<linearGradient id="gMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".18"/><stop offset="1" stop-color="#ffffff" stop-opacity=".05"/></linearGradient>' : '<linearGradient id="gMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#555d67"/><stop offset=".5" stop-color="#2d3238"/><stop offset="1" stop-color="#1d2126"/></linearGradient>'}
            <linearGradient id="gBrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2c97a"/><stop offset=".5" stop-color="#a98a3c"/><stop offset="1" stop-color="#6d5622"/></linearGradient>
            <linearGradient id="gTank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3037"/><stop offset=".35" stop-color="#5b646f"/><stop offset="1" stop-color="#20252b"/></linearGradient>
            <linearGradient id="gRadHot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9166"/><stop offset="1" stop-color="#c73a17"/></linearGradient>
            <linearGradient id="gTurbo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a45"/><stop offset="1" stop-color="#d8431a"/></linearGradient>
            <radialGradient id="gWin" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#2b1a14"/><stop offset="1" stop-color="#0a0b0d"/></radialGradient>
            <radialGradient id="gGlow"><stop offset="0" stop-color="#ff5a36" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a36" stop-opacity="0"/></radialGradient>
            <linearGradient id="gFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff9a1f"/><stop offset="1" stop-color="#ff3d00"/></linearGradient>
            <radialGradient id="gSun" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#ffa81f"/></radialGradient>
            <radialGradient id="gGlowM"><stop offset="0" stop-color="#f1e7b6" stop-opacity=".45"/><stop offset="1" stop-color="#f1e7b6" stop-opacity="0"/></radialGradient>
            <radialGradient id="gGlowY"><stop offset="0" stop-color="#ffc233" stop-opacity=".5"/><stop offset="1" stop-color="#ffc233" stop-opacity="0"/></radialGradient>
            <filter id="fNeon" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity=".035"/></pattern>
          </defs>
              ${bg(0, yc - 8)}
              ${outdoor}
              ${wxSvg}
              ${thermo}
              ${neon}
              ${warnSvg}${altSvg}
              ${pipes}
              ${boilerSvg}
              ${circSvg}
              ${trio}
              ${trio2}
              ${consumers}
            </svg>
            ${xt.length ? `<svg class="blk b-xtra" viewBox="0 0 1000 ${XH}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet">${bg(0, XH)}${xtSvg}</svg>` : ""}
            <svg class="blk b-ctl" viewBox="0 ${yb - 8} 1000 ${H - yb + 8}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet">
              ${bg(yb - 8, H - yb + 8)}
              ${relays}
              ${selBtns}
              ${turboBtn}
            </svg>
            ${oil ? `<svg class="blk b-oil" viewBox="0 ${yc + CH - 6} 1000 ${OH - 8}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet">${bg(yc + CH - 6, OH - 8)}${oilSvg}</svg>` : ""}
          </div>
          ${roomsL.length ? `<div class="mid"><div class="rooms-wrap"><div class="rooms-h">${PT.rooms}</div><div class="rooms">${roomsL.map((r) => this._roomTile(r)).join("")}</div></div></div>` : ""}
          <div class="col">
            ${cmp ? `<svg class="blk b-comp" viewBox="0 ${yc - 6} 1000 ${CH - 8}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet">${bg(yc - 6, CH - 8)}${compSvg}</svg>` : ""}
            ${sch ? `<svg class="blk b-sched" viewBox="0 0 1000 ${SH}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet">${bg(0, SH)}${schSvg}</svg>` : ""}
            ${chOn ? `<div class="chwrap b-chart"><svg class="blk" viewBox="0 0 1000 ${CHH}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet">${bg(0, CHH)}${chSvg}</svg><div class="ctip"></div></div>` : ""}
          </div>
        </div>
      </ha-card>`;
    if (GL) htmlOut = lfcTone(lfcGlass(htmlOut), c.accent);
    // Κρατάμε τη θέση κύλισης: η κάρτα ξαναζωγραφίζεται (κάθε λεπτό / όταν αλλάζουν τιμές) και στο κινητό ο browser μπορούσε να σε πάει πάνω-πάνω
    const scr = [];
    let hn = this, hh = 0;
    while (hn && hh++ < 40) {
      if (hn.nodeType === 1) { const cs = getComputedStyle(hn); if (/(auto|scroll)/.test(cs.overflowY) && hn.scrollHeight > hn.clientHeight) scr.push([hn, hn.scrollTop]); }
      hn = hn.parentNode || hn.host || null;
    }
    const wy = window.scrollY, hOld = this.offsetHeight;
    if (hOld > 0) this.style.minHeight = hOld + "px";
    this.shadowRoot.innerHTML = htmlOut;
    this._xmasApply();
    this._wxApply();
    const back = () => { scr.forEach((x) => { if (Math.abs(x[0].scrollTop - x[1]) > 1) x[0].scrollTop = x[1]; }); if (Math.abs(window.scrollY - wy) > 1) window.scrollTo(window.scrollX, wy); };
    back();
    requestAnimationFrame(() => { back(); this.style.minHeight = ""; });

    const step = (d) => {
      const base = this._pending != null ? this._pending : spNow != null ? spNow : 21;
      const lo = cl && cl.min_temp != null ? parseFloat(cl.min_temp) : 5;
      const hi = cl && cl.max_temp != null ? parseFloat(cl.max_temp) : 30;
      const v = Math.min(hi, Math.max(lo, Math.round((base + d) * 2) / 2));
      this._pending = v;
      this._sig = null;
      this._render();
      this._hass.callService("climate", "set_temperature", { entity_id: c.climate_entity, temperature: v });
      clearTimeout(this._pt);
      this._pt = setTimeout(() => { this._pending = null; this._sig = null; this._render(); }, 4000);
    };
    const tmB = this.shadowRoot.getElementById("tm");
    const tpB = this.shadowRoot.getElementById("tp");
    if (tmB) tmB.addEventListener("click", () => step(-0.5));
    if (tpB) tpB.addEventListener("click", () => step(0.5));
    const tmBox = this.shadowRoot.getElementById("tmbox");
    if (tmBox) tmBox.addEventListener("click", () => this._popOpen());
    const tmNum = this.shadowRoot.getElementById("tmnum");
    if (tmNum) tmNum.addEventListener("click", () => this._popOpen());

    // διάγραμμα: ένδειξη τιμών με ποντίκι / δάχτυλο
    const ov = this.shadowRoot.querySelector(".chov");
    if (ov && this._chInfo) {
      const I = this._chInfo, svg = ov.ownerSVGElement, wrap = svg.parentNode, tip = wrap.querySelector(".ctip"), cur = svg.querySelector(".chcur");
      const col = (k) => (I.ser.find((x) => x.k === k) || {}).col;
      const move = (ev) => {
        const r = svg.getBoundingClientRect();
        if (!r.width) return;
        const xs = ((ev.clientX - r.left) / r.width) * 1000;
        let i = Math.floor((xs - I.X0) / ((I.X1 - I.X0) / I.NB));
        i = Math.max(0, Math.min(I.NB - 1, i));
        const xv = I.xx(i);
        cur.style.display = "";
        const ln = cur.querySelector("line");
        ln.setAttribute("x1", xv); ln.setAttribute("x2", xv);
        let rows = "", dem = null;
        I.ser.forEach((s2) => {
          const v = s2.v[i], cc = cur.querySelector('circle[data-k="' + s2.k + '"]');
          if (cc) { if (v === null) cc.style.display = "none"; else { cc.style.display = ""; cc.setAttribute("cx", xv); cc.setAttribute("cy", I.yy(v)); } }
          if (s2.k === "t") dem = v !== null && v > 0;
          rows += `<div class="r"><i style="background:${s2.col};box-shadow:0 0 8px ${s2.col}"></i>${s2.name}<b>${v === null ? (s2.k === "t" ? "0 °C" : "--") : v.toFixed(1) + " °C"}</b></div>`;
        });
        if (dem !== null) rows += `<div class="r" style="margin-top:4px;padding-top:6px;border-top:1px solid rgba(255,200,150,.18);color:#b9917a">⚙️ ${L.demand}<b>${dem ? L.yes : L.no}</b></div>`;
        const ts = I.t0 + (i + 0.5) * I.bw;
        const ds = new Date(ts).toLocaleString(I.loc, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
        tip.innerHTML = `<div class="d">${ds}</div>${rows}`;
        tip.style.display = "block";
        const sc = r.width / 1000;
        let left = xv * sc + 16;
        if (left + tip.offsetWidth > r.width) left = xv * sc - 16 - tip.offsetWidth;
        tip.style.left = Math.max(0, left) + "px";
        tip.style.top = Math.max(0, 118 * sc) + "px";
      };
      const hide = () => { cur.style.display = "none"; tip.style.display = "none"; };
      ov.addEventListener("pointermove", move);
      ov.addEventListener("pointerdown", move);
      ov.addEventListener("pointerleave", hide);
      ov.addEventListener("pointercancel", hide);
    }

    this.shadowRoot.querySelectorAll(".sel").forEach((g) => {
      g.addEventListener("click", () => {
        const k = g.getAttribute("data-k");
        this._pick(k);
      });
    });

    this.shadowRoot.querySelectorAll(".cb").forEach((b) => {
      b.addEventListener("click", () => this._compStep(b.getAttribute("data-id"), parseInt(b.getAttribute("data-d"), 10)));
    });

    this.shadowRoot.querySelectorAll(".ch-r").forEach((g) => {
      g.addEventListener("click", () => { this._chRange = g.getAttribute("data-r"); this._sig = null; this._chLoad(true); this._render(); });
    });

    const schOn = this.shadowRoot.querySelector(".sch-on");
    if (schOn) schOn.addEventListener("click", () => this._hass.callService("input_boolean", "toggle", { entity_id: "input_boolean.hestia_sch_on" }));
    this.shadowRoot.querySelectorAll(".sch-mode").forEach((g) => {
      g.addEventListener("click", () => this._hass.callService("input_select", "select_option", { entity_id: "input_select.hestia_sch_mode", option: g.getAttribute("data-o") }));
    });
    this.shadowRoot.querySelectorAll(".sch-tab").forEach((g) => {
      g.addEventListener("click", () => { this._schTab = g.getAttribute("data-k"); this._sig = null; this._render(); });
    });

    this.shadowRoot.querySelectorAll(".tpop").forEach((el) => el.addEventListener("click", () => this._fpOpen(el.getAttribute("data-p"))));
    const orst = this.shadowRoot.querySelector(".oilreset");
    if (orst) {
      orst.addEventListener("click", () => {
        const o = this._oilVals();
        if (!o) return;
        const P = LFC_PT[lfcLang(this._hass)] || LFC_PT.en;
        if (!window.confirm(P.resetAsk)) return;
        this._cpend = this._cpend || {};
        ["today", "month", "avg", "stock"].forEach((k) => {
          const id = o.ids[k];
          if (!this._hass.states[id]) return;
          this._cpend[id] = 0;
          this._hass.callService("input_number", "set_value", { entity_id: id, value: 0 });
        });
        this._sig = null; this._render();
        clearTimeout(this._cpt);
        this._cpt = setTimeout(() => { this._cpend = {}; this._sig = null; this._render(); }, 4000);
      });
    }
    const ob = this.shadowRoot.querySelector(".oilbuy");
    if (ob) {
      ob.addEventListener("click", () => {
        const o = this._oilVals();
        if (!o || !this._hass.states[o.ids.script]) return;
        if (!(o.buyL > 0) || !(o.buyP > 0)) return;
        if (!window.confirm(L.oil.ask.replace("{l}", String(Math.round(o.buyL))).replace("{p}", o.buyP.toFixed(2)))) return;
        this._hass.callService("script", "turn_on", { entity_id: o.ids.script });
      });
    }

    this.shadowRoot.querySelectorAll(".mo-open").forEach((g) => g.addEventListener("click", () => this._winOpen("month")));
    this.shadowRoot.querySelectorAll(".cmp-open").forEach((g) => g.addEventListener("click", () => this._winOpen("cmp")));
    this.shadowRoot.querySelectorAll(".hist-open").forEach((g) => g.addEventListener("click", () => this._winOpen("buy")));
    this.shadowRoot.querySelectorAll(".rm[data-trv]").forEach((el) => el.addEventListener("click", () => this._winOpen("trv", parseInt(el.getAttribute("data-trv"), 10))));

    const btn = this.shadowRoot.getElementById("turbo");
    if (btn) {
      btn.addEventListener("click", () => {
        const turbo_on = this._on(c.turbo_entity);
        const msg = turbo_on ? L.askOff : L.askOn;
        if (c.confirm_turbo !== false && !window.confirm(msg)) return;
        const domain = c.turbo_entity.split(".")[0];
        this._hass.callService(domain, "toggle", { entity_id: c.turbo_entity });
      });
    }
  }
}


// ---------- v1.2.0: επεξεργαστής με οδηγό «Τι έχεις στο σπίτι σου;» ----------
const LFC_WZ = {
  el: {
    title: "🧭 Τι έχεις στο σπίτι σου;", sub: "Διάλεξε. Από κάτω βλέπεις τι θα εμφανιστεί. Μετά διάλεξε τα ονόματα των αισθητήρων σου.",
    auto: "Αυτά τα βλέπει μόνη της η κάρτα από όσα βάλεις παρακάτω:",
    sOut: "Αισθητήρα εξωτερικής θερμοκρασίας", sCl: "Θερμοστάτη χώρου (climate)", sSup: "Αισθητήρες εξαγωγής / εισαγωγής", sRel: "Ρελέ για λέβητα / Turbo",
    swRad: "Σώματα", swBoi: "Μπόιλερ ζεστού νερού", swOil: "Ντεπόζιτο πετρελαίου και κόστος", swUf: "Ενδοδάπεδα θέρμανση (θέλει τρίοδη βάνα ανάμιξης)", swSch: "Πρόγραμμα ωρών", swChart: "Γράφημα και «Μήνας»", swComp: "Αντιστάθμιση (καμπύλη νερού)",
    yes: "ΘΑ ΕΜΦΑΝΙΣΤΕΙ", no: "ΔΕΝ ΘΑ ΕΜΦΑΝΙΣΤΕΙ",
    pBase: "Σχέδιο λέβητα με θερμοκρασίες", pCl: "Θερμοστάτης (πάτας και ρυθμίζεις)", pRad: "Σώματα", pBoi: "Μπόιλερ", pTurbo: "Κουμπί Turbo", pUf: "Ενδοδάπεδα", pComp: "Αντιστάθμιση και κουμπιά ρελέ", pOil: "Πάνελ πετρελαίου και κόστους (θέλει τους βοηθούς)", pSch: "Πρόγραμμα ωρών (θέλει τους βοηθούς)", pChart: "Γράφημα και κουμπί «Μήνας»", pBox: "Επιπλέον κουτιά θερμοκρασίας: {n}",
    nCl: "Θερμοστάτης: βάλε climate", nSup: "Θερμοκρασίες νερού: βάλε εξαγωγή / εισαγωγή", nComp: "Αντιστάθμιση: χρειάζεται ρελέ 6", nTurbo: "Turbo: χρειάζεται ρελέ 7 ή διακόπτη Turbo",
    form: "Αισθητήρες και ρυθμίσεις",
  },
  en: {
    title: "🧭 What do you have at home?", sub: "Choose. Below you see what will appear. Then pick the names of your sensors.",
    auto: "The card sees these by itself from what you fill in below:",
    sOut: "Outdoor temperature sensor", sCl: "Room thermostat (climate)", sSup: "Supply / return sensors", sRel: "Relays for boiler / Turbo",
    swRad: "Radiators", swBoi: "Hot-water tank", swOil: "Oil tank and cost", swUf: "Underfloor heating (needs a 3-way mixing valve)", swSch: "Time schedule", swChart: "Chart and \"Month\"", swComp: "Compensation (water curve)",
    yes: "WILL APPEAR", no: "WILL NOT APPEAR",
    pBase: "Boiler drawing with temperatures", pCl: "Thermostat (tap and adjust)", pRad: "Radiators", pBoi: "Hot-water tank", pTurbo: "Turbo button", pUf: "Underfloor", pComp: "Compensation and relay buttons", pOil: "Oil cost panel (needs the helpers)", pSch: "Time schedule (needs the helpers)", pChart: "Chart and \"Month\" button", pBox: "Extra temperature boxes: {n}",
    nCl: "Thermostat: set a climate", nSup: "Water temperatures: set supply / return", nComp: "Compensation: needs relay 6", nTurbo: "Turbo: needs relay 7 or a Turbo switch",
    form: "Sensors and settings",
  },
  de: {
    title: "🧭 Was haben Sie zu Hause?", sub: "Wählen. Unten sehen Sie, was erscheint. Danach die Sensor-Namen wählen.",
    auto: "Das erkennt die Karte selbst aus Ihren Angaben unten:",
    sOut: "Außentemperatur-Sensor", sCl: "Raumthermostat (climate)", sSup: "Vor- / Rücklaufsensoren", sRel: "Relais für Kessel / Turbo",
    swRad: "Heizkörper", swBoi: "Warmwasserspeicher", swOil: "Öltank und Kosten", swUf: "Fußbodenheizung (braucht ein 3-Wege-Mischventil)", swSch: "Zeitplan", swChart: "Diagramm und \"Monat\"", swComp: "Kompensation (Wasserkurve)",
    yes: "WIRD ANGEZEIGT", no: "WIRD NICHT ANGEZEIGT",
    pBase: "Kesselbild mit Temperaturen", pCl: "Thermostat (antippen und einstellen)", pRad: "Heizkörper", pBoi: "Warmwasserspeicher", pTurbo: "Turbo-Knopf", pUf: "Fußboden", pComp: "Kompensation und Relais-Knöpfe", pOil: "Ölkosten-Panel (braucht die Helfer)", pSch: "Zeitplan (braucht die Helfer)", pChart: "Diagramm und Knopf \"Monat\"", pBox: "Zusätzliche Temperaturfelder: {n}",
    nCl: "Thermostat: climate eintragen", nSup: "Wassertemperaturen: Vor- / Rücklauf eintragen", nComp: "Kompensation: braucht Relais 6", nTurbo: "Turbo: braucht Relais 7 oder Turbo-Schalter",
    form: "Sensoren und Einstellungen",
  },
};
const LFC_WZCSS = `
  :host{display:block}
  .wz{border-radius:18px;padding:16px;margin-bottom:16px;background:linear-gradient(135deg,#2a1710,#140b07);border:1px solid #7a4a2a;color:#ffe9d6;font-family:'Segoe UI',Roboto,sans-serif}
  .wz h3{margin:0;text-align:center;font-size:20px;color:#fff3e4}
  .wz .sb{margin:4px 0 12px;text-align:center;font-size:13px;color:#d9b79c}
  .cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media (max-width:560px){.cols{grid-template-columns:1fr}}
  .row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin-bottom:7px;border-radius:12px;border:1px solid #6a4128;background:rgba(0,0,0,.25);font-size:14px;cursor:pointer;user-select:none}
  .row.off{color:#a58a78}
  .row.st{cursor:default;opacity:.95}
  .tg{flex:none;width:42px;height:24px;border-radius:12px;background:#4a3a31;position:relative;transition:.15s}
  .tg::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:.15s}
  .on .tg{background:#ff7a1a}.on .tg::after{left:21px}
  .au{font-size:12px;color:#d9b79c;margin:6px 2px 8px}
  .sum{border-radius:14px;padding:12px 14px;background:#0f1d14;border:1px solid #2f6b45;font-size:14px}
  .sum h4{margin:8px 0 6px;font-size:11px;letter-spacing:2px;color:#7dd6a0}.sum h4:first-child{margin-top:0}
  .sum .ok{color:#e9fff0;margin:3px 0}.sum .no{color:#9aa79f;margin:3px 0}
  .fh{margin:6px 2px 8px;font-size:14px;font-weight:600;color:var(--primary-text-color,#e6edf3)}
`;
class HestiaFlowCardEditor extends HTMLElement {
  constructor() { super(); this._config = {}; this.attachShadow({ mode: "open" }); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; }
  setConfig(c) {
    this._config = Object.assign({}, c || {});
    if (!this._built) this._build();
    else this._refresh();
  }
  _W() { return LFC_WZ[lfcLang(this._hass)] || LFC_WZ.en; }
  _emit(cfg) {
    this._config = cfg;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
    this._refresh();
  }
  _build() {
    this._built = true;
    const sr = this.shadowRoot;
    sr.innerHTML = `<style>${LFC_WZCSS}</style><div class="wz"></div><div class="fh"></div><div class="ff"></div>`;
    const f = document.createElement("ha-form");
    f.hass = this._hass;
    const schema = HestiaFlowCard.getConfigForm();
    f.schema = schema.schema.filter((g) => g.name !== "lfc_level0");
    f.computeLabel = schema.computeLabel;
    f.computeHelper = schema.computeHelper;
    f.addEventListener("value-changed", (e) => { e.stopPropagation(); this._emit(Object.assign({}, e.detail.value)); });
    sr.querySelector(".ff").appendChild(f);
    this._form = f;
    this._refresh();
  }
  _state() {
    const c = this._config || {};
    const set = (k) => !!c[k];
    const boxes = ["box_boiler", "box_radiators", "box_floor", "flue_entity"].filter(set).length;
    const rel = set("relay6") || set("relay7") || set("turbo_entity");
    return {
      st: { out: set("outdoor_temp"), cl: set("climate_entity"), sup: set("supply_temp") && set("return_temp"), rel: rel },
      sw: { rad: c.has_radiators !== false, boi: c.has_boiler !== false, oil: c.show_oil !== false, uf: c.has_underfloor === true, sch: c.show_schedule !== false, chart: c.show_chart !== false, comp: c.show_compensation !== false },
      rel: rel, turbo: set("relay7") || set("turbo_entity"), boxes: boxes,
    };
  }
  _refresh() {
    const sr = this.shadowRoot, W = this._W(), S = this._state();
    if (this._form) this._form.data = this._config;
    const wz = sr.querySelector(".wz");
    if (!wz) return;
    const stRow = (k, lbl) => `<div class="row st ${S.st[k] ? "on" : "off"}"><span>${lbl}</span><span class="tg"></span></div>`;
    const swRow = (k, lbl) => `<div class="row ${S.sw[k] ? "on" : "off"}" data-k="${k}"><span>${lbl}</span><span class="tg"></span></div>`;
    const yes = [W.pBase], no = [];
    if (S.st.cl) yes.push(W.pCl); else no.push(W.nCl);
    if (!S.st.sup) no.push(W.nSup);
    if (S.sw.rad) yes.push(W.pRad);
    if (S.sw.boi) { yes.push(W.pBoi); if (S.turbo) yes.push(W.pTurbo); else no.push(W.nTurbo); }
    if (S.sw.uf) yes.push(W.pUf);
    if (S.sw.comp && S.rel) yes.push(W.pComp); else if (S.sw.comp) no.push(W.nComp);
    if (S.sw.oil) yes.push(W.pOil);
    if (S.sw.sch) yes.push(W.pSch);
    if (S.sw.chart) yes.push(W.pChart);
    if (S.boxes) yes.push(W.pBox.replace("{n}", String(S.boxes)));
    const offs = [["rad", W.swRad], ["boi", W.swBoi], ["oil", W.pOil.replace(/ \(.*\)/, "")], ["uf", W.pUf], ["sch", W.pSch.replace(/ \(.*\)/, "")], ["chart", W.pChart], ["comp", W.pComp]];
    offs.forEach((o) => { if (!S.sw[o[0]]) no.push(o[1]); });
    wz.innerHTML = `<h3>${W.title}</h3><div class="sb">${W.sub}</div><div class="cols"><div>
      ${["rad", "boi", "oil", "uf", "sch", "chart", "comp"].map((k) => swRow(k, W["sw" + k.charAt(0).toUpperCase() + k.slice(1)])).join("")}
      <div class="au">${W.auto}</div>${stRow("out", W.sOut)}${stRow("cl", W.sCl)}${stRow("sup", W.sSup)}${stRow("rel", W.sRel)}
      </div><div class="sum"><h4>${W.yes}</h4>${yes.map((x) => `<div class="ok">✔ ${x}</div>`).join("")}${no.length ? `<h4>${W.no}</h4>${no.map((x) => `<div class="no">✖ ${x}</div>`).join("")}` : ""}</div></div>`;
    sr.querySelector(".fh").textContent = W.form;
    wz.querySelectorAll("[data-k]").forEach((el) => el.addEventListener("click", () => {
      const k = el.getAttribute("data-k"), c = Object.assign({}, this._config);
      const map = { rad: "has_radiators", boi: "has_boiler", oil: "show_oil", uf: "has_underfloor", sch: "show_schedule", chart: "show_chart", comp: "show_compensation" };
      c[map[k]] = !S.sw[k];
      this._emit(c);
    }));
  }
}
if (!customElements.get("hestia-flow-card-editor")) customElements.define("hestia-flow-card-editor", HestiaFlowCardEditor);

if (!customElements.get("hestia-flow-card")) {
  customElements.define("hestia-flow-card", HestiaFlowCard);
}
window.customCards = window.customCards || [];
if (!window.customCards.some((x) => x.type === "hestia-flow-card")) window.customCards.push({
  type: "hestia-flow-card",
  name: "Hestia Flow Card",
  description: "Heating boiler, hot-water tank, radiators, underfloor, 3-way valves and Turbo - el / en / de",
  preview: false,
});
console.info("%c HESTIA-FLOW-CARD %c v1.2.0 · by Mouxritsa and Claude ", "background:#ff3fd8;color:#000;font-weight:700", "background:#222;color:#fff");
