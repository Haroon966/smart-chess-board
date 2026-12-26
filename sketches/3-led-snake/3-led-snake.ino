// Smart chess board, step 4: walk one light along the LED snake.
// Library: FastLED. LED data on pin 5.
// The light should go a1 to h1, then h2 back to a2, and end at a8.
// Open the Serial Monitor at 115200 to see which square should be lit.

#include <FastLED.h>

const int LED_PIN = 5;
const int LED_COUNT = 64;
CRGB leds[LED_COUNT];

void setup() {
  Serial.begin(115200);
  FastLED.addLeds<WS2812B, LED_PIN, GRB>(leds, LED_COUNT);
  FastLED.setMaxPowerInVoltsAndMilliamps(5, 200);   // one dim LED at a time, safe on USB power
  FastLED.clear(true);
}

void loop() {
  for (int i = 0; i < LED_COUNT; i++) {
    int r = i / 8;
    int f = r % 2 == 0 ? i % 8 : 7 - i % 8;
    FastLED.clear();
    leds[i] = CRGB(0, 0, 80);
    FastLED.show();
    Serial.printf("LED %d should be under %c%d\n", i + 1, 'a' + f, r + 1);
    delay(300);
  }
}
