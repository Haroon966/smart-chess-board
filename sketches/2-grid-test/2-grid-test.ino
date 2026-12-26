// Smart chess board, steps 2 to 7: read the switches and light the squares.
// Library: FastLED.
// Step 2 (one row): ROWS_USED 1, LED_COUNT 8, LED_LIMIT_MA 200.
// Step 3 (all switches, no LEDs yet): ROWS_USED 8.
// Steps 5 to 7 (whole board): ROWS_USED 8, LED_COUNT 64, LED_LIMIT_MA 1500.
// Open the Serial Monitor at 115200.

#include <FastLED.h>

#define ROWS_USED 1
#define LED_COUNT 8
#define LED_LIMIT_MA 200

const int ROW_PINS[8] = {4, 13, 14, 16, 17, 18, 19, 23};    // ranks 1 to 8
const int COL_PINS[8] = {25, 26, 27, 32, 33, 34, 35, 39};   // files a to h, 10k pull-ups to 3.3 V
const int LED_PIN = 5;
const unsigned long SETTLE_MS = 50;

CRGB leds[LED_COUNT];
bool raw[64], piece[64];
unsigned long changedAt[64];

// The LEDs run in a snake: a1 to h1, then h2 back to a2.
int ledFor(int r, int f) {
  return r * 8 + (r % 2 == 0 ? f : 7 - f);
}

void scan() {
  for (int r = 0; r < ROWS_USED; r++) {
    digitalWrite(ROW_PINS[r], LOW);
    delayMicroseconds(50);
    for (int f = 0; f < 8; f++) {
      int s = r * 8 + f;
      bool now = digitalRead(COL_PINS[f]) == LOW;
      if (now != raw[s]) {
        raw[s] = now;
        changedAt[s] = millis();
      }
    }
    digitalWrite(ROW_PINS[r], HIGH);
    delayMicroseconds(50);
  }
}

void printBoard() {
  int count = 0;
  for (int r = ROWS_USED - 1; r >= 0; r--) {
    Serial.printf("%d  ", r + 1);
    for (int f = 0; f < 8; f++) {
      bool p = piece[r * 8 + f];
      if (p) count++;
      Serial.print(p ? "X " : ". ");
    }
    Serial.println();
  }
  Serial.println("   a b c d e f g h");
  Serial.printf("%d squares have a piece\n", count);
  if (ROWS_USED == 8 && count == 32) {
    bool start = true;
    for (int s = 0; s < 64; s++) {
      bool shouldBe = s < 16 || s >= 48;
      if (piece[s] != shouldBe) start = false;
    }
    if (start) Serial.println("Start position, all 32 found");
  }
  Serial.println();
}

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < 8; i++) {
    pinMode(ROW_PINS[i], OUTPUT);
    digitalWrite(ROW_PINS[i], HIGH);
    pinMode(COL_PINS[i], INPUT);
  }
  FastLED.addLeds<WS2812B, LED_PIN, GRB>(leds, LED_COUNT);
  FastLED.setMaxPowerInVoltsAndMilliamps(5, LED_LIMIT_MA);
  FastLED.clear(true);
  printBoard();
}

void loop() {
  scan();
  bool changed = false;
  for (int s = 0; s < ROWS_USED * 8; s++) {
    if (raw[s] != piece[s] && millis() - changedAt[s] > SETTLE_MS) {
      piece[s] = raw[s];
      changed = true;
      int led = ledFor(s / 8, s % 8);
      if (led < LED_COUNT) leds[led] = piece[s] ? CRGB(0, 0, 80) : CRGB::Black;
    }
  }
  if (changed) {
    FastLED.show();
    printBoard();
  }
  delay(2);
}
