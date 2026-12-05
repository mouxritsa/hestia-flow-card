// ======================================================================
//  Hestia Flow Card - ESP32 boiler controller (8 relays + DS18B20 sensors, MQTT)
//  Made by Mouxritsa together with Claude. Use at your own risk, see README.md
//  Libraries: PubSubClient, OneWire, DallasTemperature (ArduinoOTA comes with the ESP32 board package)
// ======================================================================
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoOTA.h>
#include <OneWire.h>
#include <DallasTemperature.h>
 
// ── YOUR OWN DETAILS: replace the placeholders below with yours ──
const char* ssid         = "YOUR_WIFI_NAME";
const char* password     = "YOUR_WIFI_PASSWORD";
const char* mqtt_server  = "IP_OF_YOUR_MQTT_BROKER";
const char* mqtt_user    = "YOUR_MQTT_USER";
const char* mqtt_pass    = "YOUR_MQTT_PASSWORD";
const char* ota_hostname = "hestia-boiler";
const char* ota_password = "YOUR_OTA_PASSWORD";
// ─────────────────────────────────────────────────────────────────────────
 
// ── TEMPERATURE SENSOR PINS (DS18B20, two 1-Wire lines) ──────────
#define ONE_WIRE_BUS_A 18
#define ONE_WIRE_BUS_B 19
 
OneWire oneWireA(ONE_WIRE_BUS_A);
OneWire oneWireB(ONE_WIRE_BUS_B);
DallasTemperature sensorsA(&oneWireA);
DallasTemperature sensorsB(&oneWireB);
 
// ── RELAY PINS ────────────────────────────────────────────────────
const int relay_1 = 13;
const int relay_2 = 12;
const int relay_3 = 14;
const int relay_4 = 27;
const int relay_5 = 26;
const int relay_6 = 25; // Boiler burner enable ("relay 6")
const int relay_7 = 33; // Turbo for the hot-water tank ("relay 7")
const int relay_8 = 32;
 
// ── SAFETY ────────────────────────────────────────────────────────
const unsigned long FAILSAFE_MS = 120000;   // 2 minutes without MQTT -> relays 6 and 7 switch OFF
unsigned long lastMqttOk = 0;
unsigned long lastReconnect = 0;
 
void failsafe_off() {
  digitalWrite(relay_6, LOW);
  digitalWrite(relay_7, LOW);
}
 
// ── OBJECTS ───────────────────────────────────────────────────────
WiFiClient espClient;
PubSubClient client(espClient);
unsigned long lastMsg = 0;
 
// ── WIFI (only at start-up) ───────────────────────────────────────
void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to ");
  Serial.println(ssid);
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected! IP: ");
  Serial.println(WiFi.localIP());
}
 
// ── MQTT CALLBACK ─────────────────────────────────────────────────
void callback(char* topic, byte* message, unsigned int length) {
  String msg;
  for (unsigned int i = 0; i < length; i++) {
    msg += (char)message[i];
  }
 
  if (String(topic) == "boiler/relay1/set") {
    digitalWrite(relay_1, (msg == "ON") ? HIGH : LOW);
    client.publish("boiler/relay1/state", (msg == "ON") ? "ON" : "OFF", true);
  }
  else if (String(topic) == "boiler/relay2/set") {
    digitalWrite(relay_2, (msg == "ON") ? HIGH : LOW);
    client.publish("boiler/relay2/state", (msg == "ON") ? "ON" : "OFF", true);
  }
  else if (String(topic) == "boiler/relay3/set") {
    digitalWrite(relay_3, (msg == "ON") ? HIGH : LOW);
    client.publish("boiler/relay3/state", (msg == "ON") ? "ON" : "OFF", true);
  }
  else if (String(topic) == "boiler/relay4/set") {
    digitalWrite(relay_4, (msg == "ON") ? HIGH : LOW);
    client.publish("boiler/relay4/state", (msg == "ON") ? "ON" : "OFF", true);
  }
  else if (String(topic) == "boiler/relay5/set") {
    digitalWrite(relay_5, (msg == "ON") ? HIGH : LOW);
    client.publish("boiler/relay5/state", (msg == "ON") ? "ON" : "OFF", true);
  }
  else if (String(topic) == "boiler/relay6/set") {
    digitalWrite(relay_6, (msg == "ON") ? HIGH : LOW);
    client.publish("boiler/relay6/state", (msg == "ON") ? "ON" : "OFF", true);
  }
  else if (String(topic) == "boiler/relay7/set") {
    digitalWrite(relay_7, (msg == "ON") ? HIGH : LOW);
    client.publish("boiler/relay7/state", (msg == "ON") ? "ON" : "OFF", true);
  }
  else if (String(topic) == "boiler/relay8/set") {
    digitalWrite(relay_8, (msg == "ON") ? HIGH : LOW);
    client.publish("boiler/relay8/state", (msg == "ON") ? "ON" : "OFF", true);
  }
}
 
// ── MQTT RECONNECT (does not block) ───────────────────────────────
void reconnect() {
  if (millis() - lastReconnect < 5000) return;   // try every 5 seconds
  lastReconnect = millis();
 
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.reconnect();
    return;
  }
 
  if (client.connect("ESP32_Boiler_Controller", mqtt_user, mqtt_pass,
                     "boiler/status", 0, true, "offline")) {
    Serial.println("MQTT connected");
    client.publish("boiler/status", "online", true);
    client.subscribe("boiler/relay1/set");
    client.subscribe("boiler/relay2/set");
    client.subscribe("boiler/relay3/set");
    client.subscribe("boiler/relay4/set");
    client.subscribe("boiler/relay5/set");
    client.subscribe("boiler/relay6/set");
    client.subscribe("boiler/relay7/set");
    client.subscribe("boiler/relay8/set");
    // tell Home Assistant the real state of relays 6 and 7
    client.publish("boiler/relay6/state", digitalRead(relay_6) ? "ON" : "OFF", true);
    client.publish("boiler/relay7/state", digitalRead(relay_7) ? "ON" : "OFF", true);
  } else {
    Serial.print("MQTT failed, rc=");
    Serial.println(client.state());
  }
}
 
void setup() {
  Serial.begin(115200);
 
  // Relay set-up
  pinMode(relay_1, OUTPUT); pinMode(relay_2, OUTPUT);
  pinMode(relay_3, OUTPUT); pinMode(relay_4, OUTPUT);
  pinMode(relay_5, OUTPUT); pinMode(relay_6, OUTPUT);
  pinMode(relay_7, OUTPUT); pinMode(relay_8, OUTPUT);
 
  // All relays OFF at start-up
  digitalWrite(relay_1, LOW); digitalWrite(relay_2, LOW);
  digitalWrite(relay_3, LOW); digitalWrite(relay_4, LOW);
  digitalWrite(relay_5, LOW); digitalWrite(relay_6, LOW);
  digitalWrite(relay_7, LOW); digitalWrite(relay_8, LOW);
 
  // WiFi
  setup_wifi();
  lastMqttOk = millis();
 
  // OTA
  ArduinoOTA.setHostname(ota_hostname);
  ArduinoOTA.setPassword(ota_password);
  ArduinoOTA.onStart([]() {
    Serial.println("OTA: upload started...");
  });
  ArduinoOTA.onEnd([]() {
    Serial.println("\nOTA: finished!");
  });
  ArduinoOTA.onProgress([](unsigned int progress, unsigned int total) {
    Serial.printf("OTA Progress: %u%%\n", (progress / (total / 100)));
  });
  ArduinoOTA.onError([](ota_error_t error) {
    Serial.printf("OTA Error [%u]\n", error);
  });
  ArduinoOTA.begin();
  Serial.println("OTA Ready! Hostname: " + String(ota_hostname));
 
  // MQTT
  client.setServer(mqtt_server, 1883);
  client.setCallback(callback);
 
  // Temperature sensors
  sensorsA.begin();
  sensorsB.begin();
}
 
void loop() {
  ArduinoOTA.handle(); // <- ALWAYS first!
 
  if (!client.connected()) {
    reconnect();
    if (millis() - lastMqttOk > FAILSAFE_MS) {
      failsafe_off();            // communication lost -> burner and Turbo switch off
    }
  } else {
    lastMqttOk = millis();
    client.loop();
  }
 
  // Measure and send every 10 seconds (only while MQTT is connected)
  unsigned long now = millis();
  if (client.connected() && now - lastMsg > 10000) {
    lastMsg = now;
 
    sensorsA.requestTemperatures();
    sensorsB.requestTemperatures();
 
    int mqtt_index = 0;
 
    // Line A (GPIO 18)
    int devicesA = sensorsA.getDeviceCount();
    for (int i = 0; i < devicesA; i++) {
      float tempC = sensorsA.getTempCByIndex(i);
      if (tempC != DEVICE_DISCONNECTED_C && tempC > -55.0 && tempC < 125.0) {
        String topic   = "boiler/temp" + String(mqtt_index);
        String payload = String(tempC, 1);
        client.publish(topic.c_str(), payload.c_str(), false);   // not retained
        mqtt_index++;
      }
    }
 
    // Line B (GPIO 19)
    int devicesB = sensorsB.getDeviceCount();
    for (int i = 0; i < devicesB; i++) {
      float tempC = sensorsB.getTempCByIndex(i);
      if (tempC != DEVICE_DISCONNECTED_C && tempC > -55.0 && tempC < 125.0) {
        String topic   = "boiler/temp" + String(mqtt_index);
        String payload = String(tempC, 1);
        client.publish(topic.c_str(), payload.c_str(), false);   // not retained
        mqtt_index++;
      }
    }
  }
}