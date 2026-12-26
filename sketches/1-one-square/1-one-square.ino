// Smart chess board, step 1: test one reed switch.
// Wiring: reed switch between pin 25 and GND. Nothing else.
// The small light on pin 2 (on most DevKit v1 boards) turns on when the switch closes.
// Open the Serial Monitor at 115200.

const int REED_PIN = 25;   // column a on the finished board
const int LIGHT_PIN = 2;   // the ESP32 board's own light; the buzzer goes here later

bool closedNow = false;
bool lastRaw = false;
unsigned long changedAt = 0;
int closes = 0;

void setup() {
  Serial.begin(115200);
  pinMode(REED_PIN, INPUT_PULLUP);
  pinMode(LIGHT_PIN, OUTPUT);
  Serial.println("Slide a magnet over the switch.");
}

void loop() {
  bool raw = digitalRead(REED_PIN) == LOW;   // LOW means the switch is closed
  if (raw != lastRaw) {
    lastRaw = raw;
    changedAt = millis();
  }
  // only believe a change that has lasted 30 ms
  if (raw != closedNow && millis() - changedAt > 30) {
    closedNow = raw;
    digitalWrite(LIGHT_PIN, closedNow ? HIGH : LOW);
    if (closedNow) {
      closes++;
      Serial.printf("Closed, count %d\n", closes);
    } else {
      Serial.println("Open");
    }
  }
}
