// Smart chess board, step 9: check Bluetooth before the phone app exists.
// Library: NimBLE-Arduino, version 2.
// The board shows up as "Smart chess board". Connect with a BLE scanner app,
// turn on notifications, and a count arrives every second.
// Text you write to the second characteristic appears in the Serial Monitor (115200).

#include <NimBLEDevice.h>

#define SERVICE_ID "7d1a0001-5c3e-4b8e-9a54-0c5f6b2e1a10"
#define EVENTS_ID  "7d1a0002-5c3e-4b8e-9a54-0c5f6b2e1a10"
#define COMMAND_ID "7d1a0003-5c3e-4b8e-9a54-0c5f6b2e1a10"

NimBLECharacteristic *events;

class CommandReader : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *c, NimBLEConnInfo &info) override {
    Serial.printf("Phone sent: %s\n", c->getValue().c_str());
  }
};

class Connection : public NimBLEServerCallbacks {
  void onConnect(NimBLEServer *server, NimBLEConnInfo &info) override {
    Serial.println("Phone connected");
  }
  void onDisconnect(NimBLEServer *server, NimBLEConnInfo &info, int reason) override {
    Serial.println("Phone gone, waiting for it again");
    NimBLEDevice::startAdvertising();
  }
};

void setup() {
  Serial.begin(115200);
  NimBLEDevice::init("Smart chess board");
  NimBLEServer *server = NimBLEDevice::createServer();
  server->setCallbacks(new Connection());
  NimBLEService *service = server->createService(SERVICE_ID);
  events = service->createCharacteristic(EVENTS_ID, NIMBLE_PROPERTY::NOTIFY);
  NimBLECharacteristic *command = service->createCharacteristic(COMMAND_ID, NIMBLE_PROPERTY::WRITE);
  command->setCallbacks(new CommandReader());
  server->start();
  NimBLEAdvertising *adv = NimBLEDevice::getAdvertising();
  adv->setName("Smart chess board");
  adv->start();
  Serial.println("Look for \"Smart chess board\" on the phone.");
}

void loop() {
  static int n = 0;
  if (NimBLEDevice::getServer()->getConnectedCount() > 0) {
    char text[24];
    snprintf(text, sizeof(text), "hello %d", ++n);
    events->setValue(text);
    events->notify();
  }
  delay(1000);
}
