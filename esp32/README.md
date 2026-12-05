# ESP32 boiler controller (optional)

This is the controller the author uses in his own boiler room. It gives Home Assistant the **relays** and the **temperature sensors** that the Hestia Flow Card shows. You can use any other hardware that gives you the same entities - the card does not need this code.

- 8 relay outputs, controlled by MQTT
- 2 lines of DS18B20 temperature sensors (up to 7-8 sensors)
- **Failsafe:** if the ESP32 cannot reach MQTT for **2 minutes**, relay 6 (boiler enable) and relay 7 (Turbo) switch **OFF**
- Over-the-air (OTA) updates

> ⚠️ **Use at your own risk.** Wiring relays to a boiler must be done by a qualified person, and the boiler must keep its own safety thermostat. See the Safety section of the main README.

## What you need

- ESP32 board and an 8-channel relay board (this sketch switches a relay ON with `HIGH`; if your board is active-LOW, swap `HIGH` and `LOW`)
- DS18B20 sensors with a 4.7 kΩ pull-up resistor on each line
- An MQTT broker (for example the Mosquitto add-on of Home Assistant) and the MQTT integration

## Install

1. In the Arduino IDE install the ESP32 board package and the libraries **PubSubClient**, **OneWire** and **DallasTemperature**.
2. Open `hestia-esp32/hestia-esp32.ino` and fill in the placeholders at the top: Wi-Fi name and password, MQTT broker IP, user and password, OTA name and password.
3. Upload it once with a cable. After that you can use OTA.

## Pins

| Function | GPIO |
|---|---|
| Relay 1 ... 8 | 13, 12, 14, 27, 26, 25, 33, 32 |
| Relay 6 = boiler enable, Relay 7 = Turbo | 25, 33 |
| Temperature line A / B | 18 / 19 |

## MQTT topics

| Topic | Meaning |
|---|---|
| `boiler/relayN/set` | send `ON` or `OFF` to relay N (1-8) |
| `boiler/relayN/state` | the state of relay N (retained) |
| `boiler/temp0`, `boiler/temp1`, ... | temperatures in °C every 10 seconds (line A first, then line B) |
| `boiler/status` | `online` / `offline` |

## Home Assistant (configuration.yaml)

```yaml
mqtt:
  sensor:
    - name: "Boiler supply"          # use it as supply_temp in the card
      unique_id: hestia_boiler_supply
      state_topic: "boiler/temp0"
      unit_of_measurement: "°C"
      device_class: temperature
      state_class: measurement
    - name: "Boiler return"          # use it as return_temp in the card
      unique_id: hestia_boiler_return
      state_topic: "boiler/temp1"
      unit_of_measurement: "°C"
      device_class: temperature
      state_class: measurement
  switch:
    - name: "Boiler enable (relay 6)"   # relay6 in the card
      unique_id: hestia_boiler_relay_6
      state_topic: "boiler/relay6/state"
      command_topic: "boiler/relay6/set"
      payload_on: "ON"
      payload_off: "OFF"
      retain: true
    - name: "Turbo (relay 7)"           # relay7 in the card
      unique_id: hestia_boiler_relay_7
      state_topic: "boiler/relay7/state"
      command_topic: "boiler/relay7/set"
      payload_on: "ON"
      payload_off: "OFF"
      retain: true
```

Add the same kind of block for more sensors (`boiler/temp2` ...) or relays (`boiler/relay1/...`).

## Good to know

- **Sensor numbers follow the order of the sensors on the line.** `temp0` is the first sensor found on line A. If a sensor is disconnected, the numbers after it move. Check in Home Assistant which number is which sensor after wiring, and if one fails the readings can swap.
- Readings outside -55...125 °C and disconnected sensors are not sent.
- After a restart all relays start **OFF**. Home Assistant is told the real state of relays 6 and 7 when MQTT reconnects.
